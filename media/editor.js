// The quickhack editor's page: sends each change to the host, which edits the document, and shows what
// the host sends back. VS Code's undo works on the document, so the inputs follow the document.
(() => {
  const vscode = acquireVsCodeApi();
  const q = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  let selected = Number(q("main")?.dataset.start ?? 0);
  // The icon an Upload is for (H3b): its look, size and whether black becomes see-through.
  let uploading = null;

  /**
   * A picture (a file, or an image element) fitted to the look's size, centred, on nothing; as PNG data.
   * `u.fit` "cover" fills the size and cuts what is over at the edges; otherwise it fits inside it.
   * `u.color` paints what is lit in that one flat colour, and `u.frame` (a generated Item glyph) draws
   * the picture on the game's emptied item card instead (`framed`).
   */
  async function fitted(source, u) {
    if (u.frame) return framed(source, u);
    const bitmap = await createImageBitmap(source);
    const c = document.createElement("canvas");
    c.width = u.width;
    c.height = u.height;
    const g = c.getContext("2d");
    g.imageSmoothingQuality = "high";
    const scale = (u.fit === "cover" ? Math.max : Math.min)(u.width / bitmap.width, u.height / bitmap.height);
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    g.drawImage(bitmap, Math.floor((u.width - w) / 2), Math.floor((u.height - h) / 2), w, h);
    if (u.black && u.color) flat(g, u.width, u.height, u.color);
    else if (u.black) {
      // White on black: the brightness becomes the opacity, and the colour is what is left at full strength.
      const d = g.getImageData(0, 0, u.width, u.height);
      const p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        const m = Math.max(p[i], p[i + 1], p[i + 2]);
        const a = Math.round((m * p[i + 3]) / 255);
        if (m > 0) {
          p[i] = Math.round((p[i] * 255) / m);
          p[i + 1] = Math.round((p[i + 1] * 255) / m);
          p[i + 2] = Math.round((p[i + 2] * 255) / m);
        }
        p[i + 3] = a;
      }
      g.putImageData(d, 0, 0);
    }
    return c.toDataURL("image/png");
  }

  /**
   * One flat colour on nothing, from a glyph on black: each pixel's brightness, against the brightest in
   * the picture, becomes its opacity, and its colour is `color` whatever shade came back. So the glyph has
   * no lighting or shading of its own, and its soft edges stay soft.
   */
  function flat(g, width, height, color) {
    const d = g.getImageData(0, 0, width, height);
    const p = d.data;
    const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
    let peak = 0;
    for (let i = 0; i < p.length; i += 4) peak = Math.max(peak, (Math.max(p[i], p[i + 1], p[i + 2]) * p[i + 3]) / 255);
    for (let i = 0; i < p.length; i += 4) {
      const m = (Math.max(p[i], p[i + 1], p[i + 2]) * p[i + 3]) / 255;
      p[i] = rgb[0];
      p[i + 1] = rgb[1];
      p[i + 2] = rgb[2];
      p[i + 3] = peak > 0 ? Math.round(Math.min(1, m / peak) * 255) : 0;
    }
    g.putImageData(d, 0, 0);
  }

  /**
   * A glyph on the game's own item card: the card of the quickhack this one comes from, read from the
   * player's game (`data-frame` on Generate's panel), emptied of its glyph by `edgehackCard.emptyCard`
   * (media/card.js). The glyph, flat in its colour, is fitted into the card's screen and clipped to it, so
   * it never covers the border; as PNG data.
   */
  async function framed(source, u) {
    const load = async (src) => {
      const i = new Image();
      i.src = src;
      await i.decode();
      return i;
    };
    const canvas = () => {
      const c = document.createElement("canvas");
      c.width = u.width;
      c.height = u.height;
      return [c, c.getContext("2d")];
    };
    const frameSrc = q("[data-generate]")?.dataset.frame;
    if (!frameSrc) throw new Error("the game's item card for this quickhack could not be read, so there is no frame to draw the glyph on");
    const [c, g] = canvas();
    g.drawImage(await load(frameSrc), 0, 0, u.width, u.height);
    const card = window.edgehackCard.emptyCard(g.getImageData(0, 0, u.width, u.height).data, u.width, u.height);
    if (!card) throw new Error("the game's item card has no screen EDGEhack can find");
    g.putImageData(new ImageData(card.data, u.width, u.height), 0, 0);
    const b = card.box;
    const mark = await load(await fitted(source, { width: b.width, height: b.height, fit: "contain", black: true, color: u.color }));
    const [gc, gg] = canvas();
    gg.drawImage(mark, b.x, b.y);
    const d = gg.getImageData(0, 0, u.width, u.height);
    for (let i = 0; i < card.screen.length; i++) if (!card.screen[i]) d.data[i * 4 + 3] = 0;
    gg.putImageData(d, 0, 0);
    g.drawImage(gc, 0, 0);
    return c.toDataURL("image/png");
  }

  q("[data-icon-file]")?.addEventListener("change", async (ev) => {
    const file = ev.target.files?.[0];
    const u = uploading;
    uploading = null;
    if (!file || !u) return;
    try {
      vscode.postMessage({ uploadIcon: { which: u.which, png: await fitted(file, u) } });
    } catch (e) {
      vscode.postMessage({ uploadFailed: String(e?.message ?? e) });
    }
  });

  // Generate (H3b.3): the panel's looks (prompts, sizes, fits) from the page, the run's mode ("all" or
  // one look), and the fitted results waiting for Keep, by look.
  const generateBox = q("[data-generate]");
  const looks = generateBox ? JSON.parse(generateBox.dataset.looks) : {};
  let generateMode = null;
  const results = {};

  function promptsFor(mode, words) {
    const w = words.replace(/\s+/g, " ").trim().slice(0, 300) || "…";
    const fill = (t) => t.split(looks.item.words).join(w);
    if (mode !== "all") return fill(looks[mode].alone);
    return ["item", "wheel", "status"].map((k) => `${looks[k].label}:\n${fill(k === "item" ? looks[k].alone : looks[k].fromItem)}`).join("\n\n");
  }

  function showPrompt() {
    if (generateMode) q("[data-generate-prompt]").textContent = promptsFor(generateMode, q("[data-generate-words]").value);
  }

  function openGenerate(mode) {
    generateMode = mode;
    for (const k of Object.keys(results)) delete results[k];
    q("[data-generate-results]").innerHTML = "";
    q("[data-generate-keep-all-row]").hidden = true;
    q("[data-generate-title]").textContent = mode === "all" ? "Generate All: the Item, then the Wheel and Status drawn from it, with the same glyph" : `Generate the ${looks[mode].label} icon`;
    q("[data-generate-cost]").textContent =
      mode === "all"
        ? "Three paid images on your OpenAI account. Nothing goes into the mod until you Keep one and save."
        : "One paid image on your OpenAI account. Nothing goes into the mod until you Keep it and save.";
    generateBox.hidden = false;
    generateError("");
    showPrompt();
    q("[data-generate-words]").focus();
  }

  function busy(on) {
    q("[data-generate-go]").disabled = on;
    q("[data-generate-cancel]").hidden = !on;
    for (const b of all("[data-generate-again]")) b.disabled = on;
  }

  /** Generate's error, under the words and above its button; empty hides it. */
  function generateError(text) {
    const e = q("[data-generate-error]");
    if (!e) return;
    e.textContent = text || "";
    e.hidden = !text;
  }

  function startGenerate(which, fromItem) {
    generateError("");
    const words = q("[data-generate-words]").value;
    if (!words.trim()) {
      q("[data-generate-words]").focus();
      vscode.postMessage({ generate: { which, words } });
      return;
    }
    busy(true);
    vscode.postMessage({ generate: { which, words, fromItem } });
  }

  /** A generated picture: fitted to its look, shown at its real size beside the icon shown now, with Keep and Try Again. */
  async function showResult(m) {
    const look = looks[m.which];
    const img = new Image();
    img.src = m.image;
    await img.decode();
    const png = await fitted(img, { width: look.width, height: look.height, fit: look.fit, black: look.black, color: look.color, frame: look.frame });
    results[m.which] = png;
    const box = q("[data-generate-results]");
    box.querySelector(`[data-result="${m.which}"]`)?.remove();
    const now = q(`[data-icon-figure="${m.which}"] img`)?.src;
    const fig = document.createElement("figure");
    fig.className = "result";
    fig.dataset.result = m.which;
    const pair = document.createElement("div");
    pair.className = "pair";
    for (const [src, label] of [[now, "Shown now"], [png, "Generated"]]) {
      const cell = document.createElement("div");
      const pic = document.createElement(src ? "img" : "span");
      if (src) pic.src = src;
      pic.className = `real ${m.which}`;
      pic.style.width = `${look.width}px`;
      pic.style.height = `${look.height}px`;
      const cap = document.createElement("small");
      cap.textContent = label;
      cell.append(pic, cap);
      pair.appendChild(cell);
    }
    const cap = document.createElement("figcaption");
    cap.textContent = `${look.label} ${look.width} x ${look.height} `;
    const keep = document.createElement("button");
    keep.textContent = "Keep";
    keep.className = "primary main";
    keep.dataset.generateKeep = m.which;
    const again = document.createElement("button");
    again.textContent = "Try Again";
    again.dataset.generateAgain = m.which;
    again.title = generateMode === "all" && m.which !== "item" ? "One more paid image, drawn from the same Item picture" : "One more paid image";
    cap.append(keep, " ", again);
    const sent = document.createElement("details");
    sent.innerHTML = "<summary>The prompt sent</summary>";
    const pre = document.createElement("pre");
    pre.className = "prompt";
    pre.textContent = `${m.prompt}\n\n(${m.model})`;
    sent.appendChild(pre);
    fig.append(pair, cap, sent);
    const order = ["item", "wheel", "status"];
    const after = [...box.children].find((c) => order.indexOf(c.dataset.result) > order.indexOf(m.which));
    box.insertBefore(fig, after ?? null);
    q("[data-generate-keep-all-row]").hidden = Object.keys(results).length < 2;
  }

  function keep(which) {
    if (!results[which]) return;
    vscode.postMessage({ uploadIcon: { which, png: results[which], generated: true } });
    const fig = q(`[data-result="${which}"]`);
    fig?.classList.add("kept");
    const b = fig?.querySelector("[data-generate-keep]");
    if (b) {
      b.textContent = "Kept";
      b.disabled = true;
    }
  }

  q("[data-generate-words]")?.addEventListener("input", showPrompt);
  q("[data-generate-words]")?.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" && !q("[data-generate-go]").disabled) startGenerate(generateMode, false);
  });

  function pick(i) {
    selected = i;
    for (const el of all("[data-tier]")) el.classList.toggle("on", el.dataset.tier === String(i));
    vscode.postMessage({ tier: i });
  }

  function mark(input) {
    input.classList.toggle("changed", input.value !== "" && input.value !== input.dataset.game);
  }

  function selectedKey() {
    return q(`button[data-pick="${selected}"]`)?.dataset.key;
  }

  // The picker's status effects: kept here and filtered as the modder types.
  let pool = [];
  // Set by Make New's Chance to apply: the next status effect picked becomes a chance's.
  let chanceMode = false;
  const KINDS = { enemy: "Works on enemies", v: "V's own", boss: "Boss fights", other: "The rest" };
  const SHOWN = 300;

  function setChanceMode(on) {
    chanceMode = on;
    q("[data-chance-banner]").hidden = !on;
  }

  function showTab(tab) {
    for (const b of all("[data-effect-tab]")) b.classList.toggle("on", b.dataset.effectTab === tab);
    for (const p of all("[data-effect-pane]")) p.hidden = p.dataset.effectPane !== tab;
  }

  function row(title, sub, data, src) {
    const b = document.createElement("button");
    b.className = "effect-row";
    Object.assign(b.dataset, data);
    if (src) {
      const img = document.createElement("img");
      img.src = src;
      img.alt = "";
      b.appendChild(img);
    }
    const name = document.createElement("b");
    name.textContent = title;
    b.appendChild(name);
    const small = document.createElement("small");
    small.textContent = sub;
    b.appendChild(small);
    return b;
  }

  function drawPool() {
    const box = q("[data-effect-list]");
    box.innerHTML = "";
    const words = q("[data-effect-search]").value.toLowerCase().split(/\s+/).filter(Boolean);
    const type = q("[data-effect-type]").value;
    const showAll = q("[data-effect-all]").checked;
    const found = pool.filter((p) => {
      if (!showAll && p.kind !== "enemy") return false;
      if (type && p.type !== type) return false;
      const text = `${p.name} ${p.uiName ?? ""} ${p.type ?? ""} ${p.tags.join(" ")} ${p.path}`.toLowerCase();
      return words.every((w) => text.includes(w));
    });
    let kind;
    for (const p of found.slice(0, SHOWN)) {
      if (p.kind !== kind) {
        kind = p.kind;
        const h = document.createElement("h3");
        h.textContent = KINDS[kind];
        box.appendChild(h);
      }
      // The game often names an effect after its type, or the record after both.
      const names = [...new Set([p.uiName, p.type])].filter((n) => n && n !== p.name);
      const facts = [...names, p.used ? "used by the game's quickhacks or grenades" : undefined, p.path].filter(Boolean);
      box.appendChild(row(p.name, facts.join(" \u00b7 "), { addStatus: p.path, on: p.kind === "v" ? "V" : "target" }));
    }
    if (found.length > SHOWN) {
      const more = document.createElement("p");
      more.className = "foot";
      more.textContent = `${found.length - SHOWN} more. Filter to narrow them.`;
      box.appendChild(more);
    } else if (!found.length) {
      const none = document.createElement("p");
      none.className = "none";
      none.textContent = "Nothing matches.";
      box.appendChild(none);
    }
  }

  document.addEventListener("change", (ev) => {
    const el = ev.target;
    if (el.dataset.set) {
      const text = el.type !== "number";
      vscode.postMessage({ set: { field: el.dataset.set, value: el.value === "" ? undefined : text ? el.value : Number(el.value), game: text ? el.dataset.game : Number(el.dataset.game) } });
    } else if (el.dataset.field) {
      vscode.postMessage({ setTier: { tier: el.dataset.tierKey, field: el.dataset.field, value: el.value === "" ? undefined : Number(el.value), game: Number(el.dataset.game) } });
    } else if (el.matches("[data-line-text]")) {
      vscode.postMessage({ lineText: { i: Number(el.dataset.lineText), text: el.value } });
    } else if (el.matches("[data-line-from]")) {
      vscode.postMessage({ lineFrom: { i: Number(el.dataset.lineFrom), from: el.value } });
    } else if (el.matches("[data-script-text]")) {
      vscode.postMessage({ scriptText: el.value });
    } else if (el.matches("[data-visual-effect]")) {
      vscode.postMessage({ visualEffect: el.value });
    } else if (el.matches("[data-visual-where], [data-visual-length], [data-visual-death], [data-visual-seconds], [data-visual-from]")) {
      const field = ["where", "length", "death", "seconds", "from"].find((f) => el.hasAttribute(`data-visual-${f}`));
      vscode.postMessage({ visualSet: { field, value: field === "seconds" ? Number(el.value) : el.value } });
    } else if (el.matches("[data-getit-sell]")) {
      vscode.postMessage({ getIt: { tier: el.dataset.tierKey, field: "sell", value: el.checked } });
    } else if (el.matches("[data-getit-components]")) {
      vscode.postMessage({ getIt: { tier: el.dataset.tierKey, field: "components", value: el.value === "" ? undefined : Number(el.value), game: Number(el.dataset.game) } });
    } else if (el.dataset.addedOn) {
      vscode.postMessage({ addedOn: { id: el.dataset.addedOn, tier: el.dataset.addedTier, on: el.checked } });
    } else if (el.dataset.addedWho) {
      vscode.postMessage({ addedWho: { id: el.dataset.addedWho, on: el.value } });
    } else if (el.dataset.addedBuild) {
      vscode.postMessage({ addedBuild: { id: el.dataset.addedBuild, field: el.dataset.buildField, value: el.type === "checkbox" ? el.checked : el.value } });
    } else if (el.dataset.added) {
      vscode.postMessage({ addedValue: { id: el.dataset.added, tier: el.dataset.addedTier, field: el.dataset.addedField, value: el.value === "" ? undefined : Number(el.value), game: Number(el.dataset.game) } });
    }
    if (el.matches("[data-effect-type], [data-effect-all]")) drawPool();
    mark(el);
  });

  document.addEventListener("input", (ev) => {
    if (ev.target.matches("[data-effect-search]")) drawPool();
  });

  document.addEventListener("click", (ev) => {
    if (ev.target.closest("[data-add-effect]")) vscode.postMessage({ addEffect: true });
    if (ev.target.closest("[data-effect-close]")) q("[data-effect-picker]").hidden = true;
    const tab = ev.target.closest("[data-effect-tab]");
    if (tab) {
      setChanceMode(false);
      showTab(tab.dataset.effectTab);
    }
    const built = ev.target.closest("[data-add-built]");
    if (built) {
      vscode.postMessage({ addBuilt: { kind: built.dataset.addBuilt } });
      q("[data-effect-picker]").hidden = true;
    }
    if (ev.target.closest("[data-chance-mode]")) {
      showTab("status");
      setChanceMode(true);
    }
    if (ev.target.closest("[data-chance-cancel]")) setChanceMode(false);
    const fam = ev.target.closest("[data-effect-pick-family]");
    if (fam) {
      for (const b of all("[data-effect-pick-family]")) b.classList.toggle("on", b === fam);
      vscode.postMessage({ pickFamily: fam.dataset.effectPickFamily });
    }
    const from = ev.target.closest("[data-add-from]");
    if (from) {
      vscode.postMessage({ addFrom: { from: from.dataset.addFrom, effect: from.dataset.effect } });
      q("[data-effect-picker]").hidden = true;
    }
    const st = ev.target.closest("[data-add-status]");
    if (st) {
      vscode.postMessage(chanceMode ? { addBuilt: { kind: "chance", applies: st.dataset.addStatus } } : { addStatus: { status: st.dataset.addStatus, on: st.dataset.on } });
      setChanceMode(false);
      q("[data-effect-picker]").hidden = true;
    }
    const gone = ev.target.closest("[data-added-remove]");
    if (gone) vscode.postMessage({ removeAdded: gone.dataset.addedRemove });
    const allTiers = ev.target.closest("[data-added-all]");
    if (allTiers) vscode.postMessage({ addedAll: { id: allTiers.dataset.addedAll, tier: selectedKey(), field: allTiers.dataset.addedField } });
    const t = ev.target.closest("[data-pick]");
    if (t) pick(Number(t.dataset.pick));
    const r = ev.target.closest("[data-record]");
    if (r) {
      ev.preventDefault();
      vscode.postMessage({ open: r.dataset.record });
    }
    const a = ev.target.closest("[data-apply-all]");
    if (a) vscode.postMessage({ applyAll: { field: a.dataset.applyAll, tier: selectedKey() } });
    const i = ev.target.closest("[data-icon]");
    if (i) vscode.postMessage({ chooseIcon: i.dataset.icon });
    const up = ev.target.closest("[data-icon-upload]");
    if (up) {
      const which = up.dataset.iconUpload;
      uploading = { which, width: Number(up.dataset.width), height: Number(up.dataset.height), black: !!q(`[data-icon-black="${which}"]`)?.checked };
      const input = q("[data-icon-file]");
      input.value = "";
      input.click();
    }
    const gen = ev.target.closest("[data-icon-generate]");
    if (gen) openGenerate(gen.dataset.iconGenerate);
    if (ev.target.closest("[data-generate-go]")) startGenerate(generateMode, false);
    if (ev.target.closest("[data-generate-cancel]")) vscode.postMessage({ generateCancel: true });
    if (ev.target.closest("[data-generate-close]")) {
      if (!q("[data-generate-cancel]").hidden) vscode.postMessage({ generateCancel: true });
      generateBox.hidden = true;
    }
    const again = ev.target.closest("[data-generate-again]");
    if (again) startGenerate(again.dataset.generateAgain, generateMode === "all");
    const kp = ev.target.closest("[data-generate-keep]");
    if (kp) keep(kp.dataset.generateKeep);
    if (ev.target.closest("[data-generate-keep-all]")) for (const k of Object.keys(results)) keep(k);
    const ir = ev.target.closest("[data-icon-reset]");
    if (ir) vscode.postMessage({ setIcon: { which: ir.dataset.iconReset } });
    const c = ev.target.closest("[data-choice]");
    if (c) {
      vscode.postMessage({ setIcon: { which: q("[data-picker]").dataset.which, value: c.dataset.choice } });
      q("[data-picker]").hidden = true;
    }
    if (ev.target.closest("[data-picker-close]")) q("[data-picker]").hidden = true;
    const scriptAdd = ev.target.closest("[data-script-add]");
    if (scriptAdd) vscode.postMessage({ scriptAdd: scriptAdd.dataset.scriptAdd });
    const scriptOpen = ev.target.closest("[data-script-open]");
    if (scriptOpen) vscode.postMessage({ scriptOpen: scriptOpen.dataset.scriptOpen });
    if (ev.target.closest("[data-script-remove]")) vscode.postMessage({ scriptRemove: true });
    if (ev.target.closest("[data-visual-open]")) vscode.postMessage({ visualOpen: true });
    if (ev.target.closest("[data-visual-play]")) vscode.postMessage({ visualPlay: true });
    if (ev.target.closest("[data-visual-stop]")) vscode.postMessage({ visualStop: true });
    if (ev.target.closest("[data-line-add]")) vscode.postMessage({ lineAdd: true });
    const lineRemove = ev.target.closest("[data-line-remove]");
    if (lineRemove) vscode.postMessage({ lineRemove: Number(lineRemove.dataset.lineRemove) });
    if (ev.target.closest("[data-try-live]")) vscode.postMessage({ tryLive: { tier: q(`[data-pick="${selected}"]`)?.dataset.key } });
    if (ev.target.closest("[data-try-stop]")) vscode.postMessage({ tryStop: true });
    if (ev.target.closest("[data-pack]")) vscode.postMessage({ pack: true });
    if (ev.target.closest("[data-add-to-project]")) vscode.postMessage({ addToProject: true });
  });

  window.addEventListener("message", ({ data: m }) => {
    if (m.doc) {
      for (const el of all("[data-set]")) {
        if (el === document.activeElement) continue;
        const v = m.doc[el.dataset.set];
        el.value = v === undefined || v === null ? "" : String(v);
        mark(el);
      }
      for (const el of all("[data-field]")) {
        if (el === document.activeElement) continue;
        const v = m.doc.tiers?.[el.dataset.tierKey]?.[el.dataset.field];
        el.value = v === undefined || v === null ? "" : String(v);
        mark(el);
      }
      if (q("[data-title]")) q("[data-title]").textContent = m.doc.name || m.familyName;
    }
    if (typeof m.getItHtml === "string" && !document.activeElement?.closest?.("[data-getit]")) {
      q("[data-getit]").innerHTML = m.getItHtml;
      for (const el of all("[data-getit-components]")) mark(el);
      pick(selected);
    }
    // Not while the disabled text is being typed; a button keeps the focus after its click, so not that.
    // Try Live (H4.3): sending, on (Try Again and Stop) or off.
    if (typeof m.live === "string") {
      const go = q("[data-try-live]");
      const stop = q("[data-try-stop]");
      if (go) {
        go.disabled = m.live === "sending";
        go.textContent = m.live === "off" ? "Try Live" : "Try Again";
      }
      if (stop) {
        stop.hidden = m.live === "off";
        stop.disabled = m.live === "sending";
      }
    }
    // Not while a line is being typed; a new line's box takes the focus.
    if (typeof m.linesHtml === "string" && !document.activeElement?.matches?.("[data-line-text]")) {
      const box = q("[data-lines]");
      const added = m.linesAdded && box;
      box.innerHTML = m.linesHtml;
      if (added) [...box.querySelectorAll("[data-line-text]")].pop()?.focus();
    }
    if (typeof m.scriptsHtml === "string" && !document.activeElement?.matches?.("[data-script-text]")) {
      q("[data-scripts]").innerHTML = m.scriptsHtml;
    }
    // Visuals (H7): not while the seconds are being typed; a dropdown keeps the keyboard's place across the redraw.
    if (typeof m.visualsHtml === "string" && q("[data-visuals]") && !document.activeElement?.matches?.("[data-visual-seconds]")) {
      const focused = document.activeElement?.closest?.("[data-visuals]") ? document.activeElement : undefined;
      const which = focused && [...focused.attributes].map((a) => a.name).find((n) => n.startsWith("data-visual-"));
      q("[data-visuals]").innerHTML = m.visualsHtml;
      if (which) q(`[data-visuals] [${which}]`)?.focus();
    }
    if (typeof m.effectsHtml === "string") {
      // The card's input keeps the keyboard's place across the redraw.
      const focused = document.activeElement?.closest?.("[data-effects]") ? document.activeElement : undefined;
      const place = focused && ["added", "addedOn", "addedAll", "addedRemove", "addedWho", "addedBuild"].map((k) => focused.dataset[k] && `[data-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}="${focused.dataset[k]}"]`).find(Boolean);
      const more = focused?.dataset.addedTier ? `[data-added-tier="${focused.dataset.addedTier}"]` : "";
      const field = focused?.dataset.addedField ? `[data-added-field="${focused.dataset.addedField}"]` : "";
      q("[data-effects]").innerHTML = m.effectsHtml;
      for (const el of all("[data-added]")) mark(el);
      pick(selected);
      if (place) document.querySelector(`[data-effects] ${place}${more}${field}`)?.focus();
    }
    if (m.effectPicker) {
      pool = m.effectPicker.pool;
      const box = q("[data-effect-families]");
      box.innerHTML = "";
      for (const f of m.effectPicker.families) {
        const b = document.createElement("button");
        b.dataset.effectPickFamily = f.key;
        b.title = f.name;
        if (f.src) {
          const img = document.createElement("img");
          img.src = f.src;
          img.alt = "";
          b.appendChild(img);
        }
        const name = document.createElement("span");
        name.textContent = f.name;
        b.appendChild(name);
        box.appendChild(b);
      }
      const types = [...new Set(pool.map((p) => p.type).filter(Boolean))].sort();
      const select = q("[data-effect-type]");
      select.innerHTML = '<option value="">Every type</option>';
      for (const t of types) {
        const o = document.createElement("option");
        o.value = t;
        o.textContent = t;
        select.appendChild(o);
      }
      q("[data-effect-family]").innerHTML = "";
      q("[data-effect-family-title]").textContent = "Pick a quickhack to see its effects. An effect you add follows that quickhack's tiers.";
      q("[data-effect-picker]").hidden = false;
      setChanceMode(false);
      showTab("hack");
      drawPool();
    }
    if (m.effectFamily) {
      q("[data-effect-family-title]").textContent = `${m.effectFamily.name}'s effects. Shown at its highest tier; each of your tiers takes the same tier of ${m.effectFamily.name}, or the nearest below.`;
      const box = q("[data-effect-family]");
      box.innerHTML = "";
      for (const e of m.effectFamily.effects) box.appendChild(row(e.name, e.summary, { addFrom: m.effectFamily.key, effect: e.key }, e.src));
      if (!m.effectFamily.effects.length) box.textContent = "It has no effects of its own to add.";
    }
    if (m.iconShown) {
      const figure = q(`[data-icon-figure="${m.iconShown.which}"]`);
      const img = figure?.querySelector("img");
      if (img && m.iconShown.src) img.src = m.iconShown.src;
      const big = q(".icon.big");
      if (m.iconShown.which === "item" && big && m.iconShown.src) big.src = m.iconShown.src;
      figure?.classList.toggle("changed", !!m.iconShown.changed);
      const reset = figure?.querySelector("[data-icon-reset]");
      if (reset) reset.hidden = !m.iconShown.changed;
    }
    if (m.generated) {
      showResult(m.generated).catch((e) => {
        const s = q("[data-status]");
        s.textContent = `The generated picture could not be read: ${e?.message ?? e}`;
        s.classList.add("bad");
      });
    }
    if (m.generateDone) {
      busy(false);
      if (m.generateDone.error) {
        const s = q("[data-status]");
        if (generateBox && !generateBox.hidden) {
          // In the Generate box, where the modder is looking; the top line's "Generating…" goes.
          generateError(m.generateDone.error);
          s.textContent = "";
          s.classList.remove("bad");
        } else {
          s.textContent = m.generateDone.error;
          s.classList.add("bad");
        }
      }
    }
    if (typeof m.status === "string") {
      const s = q("[data-status]");
      s.textContent = m.status;
      s.classList.toggle("bad", !!m.bad);
    }
    for (const [field, list] of [["warnings", "[data-warnings]"], ["notes", "[data-notes]"]]) {
      if (!m[field]) continue;
      q(list).innerHTML = "";
      for (const w of m[field]) {
        const li = document.createElement("li");
        li.textContent = w;
        q(list).appendChild(li);
      }
    }
    if (m.picker) {
      const p = q("[data-picker]");
      p.dataset.which = m.picker.which;
      p.hidden = false;
      q("[data-picker-title]").textContent = m.picker.title;
      const grid = q("[data-picker-grid]");
      grid.innerHTML = "";
      for (const c of m.picker.choices) {
        const b = document.createElement("button");
        b.dataset.choice = c.value;
        b.title = c.value;
        const img = document.createElement("img");
        img.src = c.src;
        img.alt = c.label;
        b.appendChild(img);
        grid.appendChild(b);
      }
    }
  });

  for (const el of all("[data-set], [data-field], [data-added]")) mark(el);
  pick(selected);
})();

// Each click shows on its button for 0.1 s, a script's too (EDGEfx's buttons.css). Some clicks draw their part of
// the page anew within that time (Add a line, a few milliseconds later): the flash then goes on to the button that
// takes the clicked one's place, the first with the same data attributes and words, for the rest of the 0.1 s.
(() => {
  let last = null; // { key, until } of the button clicked last
  const keyOf = (b) => [...b.attributes].filter((a) => a.name.startsWith('data-')).map((a) => `${a.name}=${a.value}`).sort().join('&') + '|' + b.textContent.trim();
  const flash = (b, ms) => {
    b.classList.add('hit');
    setTimeout(() => b.classList.remove('hit'), ms);
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    flash(b, 100);
    last = { key: keyOf(b), until: Date.now() + 100, button: b };
  }, true);
  new MutationObserver(() => {
    if (!last) return;
    const left = last.until - Date.now();
    if (left <= 0 || last.button.isConnected) {
      if (left <= 0) last = null;
      return;
    }
    const again = [...document.querySelectorAll('button')].find((b) => !b.disabled && keyOf(b) === last.key);
    if (!again) return;
    flash(again, left);
    last = null;
  }).observe(document.body, { childList: true, subtree: true });
})();
