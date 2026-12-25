(() => {
  const tiers = {
    deepseek: { simple: "deepseek-flash", complex: "deepseek-v4-pro" },
    qwen: { simple: "qwen-flash", complex: "qwen-max" },
    glm: { simple: "glm-5.1", complex: "glm-5.3" },
    claude: { simple: "claude-haiku-5-5", complex: "claude-opus-5-5" },
    openai: { simple: "gpt-5.6-luna", complex: "gpt-5.5" }
  };
  const style = document.createElement("style");
  style.textContent = `
    .model-modes{display:flex;align-items:center;gap:7px;padding:4px 10px;border-bottom:1px solid var(--line);color:var(--muted);font-size:12px}
    .model-modes select{flex:1;min-width:0;max-width:420px;background:var(--panel2);color:var(--text);border:1px solid var(--line);border-radius:8px;padding:4px 8px;font-size:12px}
    .edit-banner,.analysis-status{padding:7px 9px;margin:0 0 7px;border:1px solid #3a5271;border-radius:8px;font-size:12px}
    .edit-banner{display:flex;align-items:center;justify-content:space-between;background:#1a2433;color:#cbdaf0}
    .analysis-status{background:#172335;color:#a9caff}
    .analysis-status[hidden],.edit-banner[hidden]{display:none}
    .auto-text-file{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:7px 9px;margin:0 0 7px;border:1px solid #3a5271;border-radius:8px;background:#172335;color:#cbdaf0;font-size:12px}
    .auto-text-file[hidden]{display:none}
    .auto-text-file a{color:#a9caff}
    .auto-text-file button{padding:3px 8px;font-size:11px}
    .dropbox-link{width:100%;text-align:left}
    .dropbox-disconnect{width:100%;text-align:left}
    .dropbox-state{font-size:11px;color:var(--muted)}
    .zip-info{font-size:11px;color:#a9caff;padding:3px 9px}
    .cad-edit{display:block;margin:7px 0 0 auto;padding:3px 8px;font-size:11px}
    .stop-button{margin-left:5px;background:#572f35;border-color:#84434c}
    .lsp-mode-overlay{position:fixed;inset:0;background:#000a;z-index:300;display:flex;align-items:center;justify-content:center;padding:14px}
    .lsp-mode-box{background:#171d27;border:1px solid #344b69;border-radius:12px;max-width:520px;width:100%;max-height:92vh;overflow:auto;padding:16px;box-shadow:0 12px 40px #000a}
    .lsp-mode-box h3{margin:0 0 6px;font-size:15px}
    .lsp-mode-box p{margin:0 0 10px;color:var(--muted);font-size:12px}
    .lsp-mode-box button.opt{display:block;width:100%;text-align:left;margin:0 0 9px;padding:10px 12px;line-height:1.45}
    .lsp-mode-box button.opt b{display:block;font-size:13px}
    .lsp-mode-box button.opt small{display:block;color:var(--muted);font-size:11px;margin-top:2px}
    .lsp-mode-box button.opt:disabled{opacity:.5;cursor:not-allowed}
    .lsp-mode-box button.opt.rec{border-color:#3979c1;background:#1c2c44}
    .pinned-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:7px 9px;margin:0 0 7px;border:1px solid #3a5271;border-radius:8px;background:#172335;color:#cbdaf0;font-size:12px}
    .pinned-bar[hidden]{display:none}
    .pinned-bar label{display:flex;align-items:center;gap:6px;flex:1;min-width:200px;cursor:pointer}
    .pinned-bar button{padding:3px 8px;font-size:11px}
    .reply-fab{position:fixed;z-index:250;padding:8px 16px;font-size:14px;touch-action:manipulation;-webkit-user-select:none;user-select:none;background:#285e9e;border-color:#3979c1;border-radius:20px;box-shadow:0 4px 16px #0009}
    .reply-fab[hidden]{display:none}
    .reply-bar{display:flex;align-items:flex-start;gap:8px;padding:7px 9px;margin:0 0 7px;border:1px solid #3a5271;border-left:3px solid #6b8fc7;border-radius:8px;background:#172335;color:#cbdaf0;font-size:12px}
    .reply-bar[hidden]{display:none}
    .reply-bar span{flex:1;white-space:pre-wrap;overflow-wrap:anywhere;max-height:4.6em;overflow:auto}
    .reply-bar button{padding:3px 8px;font-size:11px}
    .bg-note{display:none;margin:0 0 6px;font-size:11px;color:#8da2bc;animation:cadpulse 1.6s ease-in-out infinite}
    .bg-note.on{display:block}
    .lb-overlay{position:fixed;inset:0;background:#000d;z-index:400;display:flex;align-items:center;justify-content:center;padding:12px;cursor:zoom-out}
    .lb-overlay img{max-width:100%;max-height:100%;object-fit:contain;border-radius:8px;box-shadow:0 8px 40px #000}
    .lb-overlay .lb-x{position:absolute;top:10px;right:12px;padding:6px 12px;font-size:15px}
    .lb-overlay .lb-cap{position:absolute;bottom:10px;left:0;right:0;text-align:center;color:#cbd6e6;font-size:12px}
    .result-modal{position:fixed;inset:0;background:#000a;z-index:300;display:flex;align-items:center;justify-content:center;padding:14px}
    .result-modal .rm-box{background:#171d27;border:1px solid #344b69;border-radius:12px;max-width:760px;width:100%;max-height:90vh;overflow:auto;padding:14px}
    .result-modal pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#111822;border-radius:8px;padding:10px;max-height:55vh;overflow:auto}
    @media(max-width:600px){.model-modes{padding:4px 8px;gap:6px}.model-modes select{font-size:16px;max-width:none}}
  `;
  document.head.append(style);

  const header = document.querySelector(".top");
  // v3.5.0: hàng chế độ nằm ngay dưới ô chọn model: [Chế độ model ▾] [💬 Giải thích] [🛠 Viết code]
  const modeStyle = document.createElement("style");
  modeStyle.textContent = `
    .selcol{display:flex;flex-direction:column;gap:4px;min-width:0}
    .model-modes{display:flex;align-items:center;gap:4px;flex-wrap:wrap}
    .model-modes select,.model-modes button{font-size:12px;padding:3px 8px;border-radius:7px;line-height:1.3}
    .model-modes select{flex:0 1 auto;min-width:90px;max-width:200px;background:var(--panel2);color:var(--text);border:1px solid var(--line)}
    .model-modes .seg{display:inline-flex;flex:none;border:1px solid var(--line);border-radius:7px;overflow:hidden}
    .model-modes .seg button{border:0;border-radius:0;background:var(--panel2);color:var(--muted)}
    .model-modes .seg button+button{border-left:1px solid var(--line)}
    .model-modes .seg button.on{background:#1f4f8f;color:#fff}
    .composer .selrow select,.composer .selrow button{font-size:12px;padding:4px 8px}
    #attach,#send,.stop-button{font-size:0;width:40px;height:40px;padding:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;line-height:1}
    #attach::before,#send::before,.stop-button::before{font-size:18px;line-height:1}
    #attach::before{content:"📎"}#send::before{content:"➤"}.stop-button::before{content:"■"}
    #send:disabled{opacity:.5}.stop-button[hidden]{display:none}
    .composer .row .selcol{flex:0 1 auto}
    .composer .row .selcol .selrow{order:0;flex:none}
    @media(max-width:600px){.composer .row .selcol{flex:1 1 100%;order:3}.model-modes select{font-size:16px;max-width:none;flex:1 1 auto}.model-modes .seg button{font-size:13px}}
  `;
  document.head.append(modeStyle);
  // v3.9.1: thanh dưới khung chat luôn 1 hàng: [📎] ...... [nhà cung cấp · model · ↻] ...... [➤]; ô nhập tự nở theo nội dung
  const barStyle = document.createElement("style");
  barStyle.textContent = `
    .composer .row{display:flex!important;flex-wrap:nowrap!important;align-items:center;justify-content:space-between;gap:8px}
    .composer .row>div:last-child{display:contents}
    .composer .row #attach{order:1;flex:none}
    .composer .row .selcol{order:2;flex:1 1 auto!important;min-width:0;max-width:none;display:flex;flex-direction:column;align-items:center;gap:2px}
    .composer .row .selcol .selrow{order:0;flex:none;display:flex;align-items:center;justify-content:center;gap:4px;max-width:100%;min-width:0}
    .composer .row .selcol .selrow select{min-width:0;max-width:34vw;text-overflow:ellipsis}
    .composer .row .selcol .model-modes{justify-content:center}
    .composer .row #send,.composer .row .stop-button{order:3;flex:none}
    .composer .row .privacy{display:none}
    .composer textarea#prompt{resize:none;overflow-y:auto;min-height:56px;max-height:40vh;transition:height .12s ease}
    @media(max-width:600px){
      .composer .row{flex-wrap:nowrap!important}
      .composer .row .selcol{flex:1 1 auto!important;order:2!important}
      .composer .row .selcol .selrow{flex:none!important;order:0!important}
      .composer .row .selcol .selrow select{font-size:13px!important;max-width:30vw}
      .composer .row .selcol .selrow #refresh{display:none}
      .composer .row #attach,.composer .row #send,.composer .row .stop-button{width:38px;height:38px}
      .composer textarea#prompt{font-size:16px;min-height:52px}
    }
  `;
  document.head.append(barStyle);
  // tự nở ô nhập: cao dần theo số dòng, tối đa 40% màn hình rồi mới cuộn
  (() => {
    const ta = document.getElementById("prompt"); if (!ta) return;
    const fit = () => { ta.style.height = "auto"; const cap = Math.round(window.innerHeight * 0.4); ta.style.height = Math.min(ta.scrollHeight + 2, cap) + "px"; };
    ta.addEventListener("input", fit);
    new MutationObserver(fit).observe(ta, { attributes: true, attributeFilter: ["value"] });
    const proto = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value");
    try { Object.defineProperty(ta, "value", { get() { return proto.get.call(this); }, set(v) { proto.set.call(this, v); requestAnimationFrame(fit); }, configurable: true }); } catch (e) {}
    window.addEventListener("resize", fit); fit();
  })();

  const modeBar = document.createElement("div");
  modeBar.className = "model-modes";
  modeBar.setAttribute("aria-label", "Chọn model phù hợp và kiểu trả lời");
  const modeSel = document.createElement("select");
  modeSel.title = "Chọn nhanh model theo độ khó";
  const optHead = document.createElement("option");
  optHead.value = "";
  optHead.textContent = "⚙ Chế độ";
  modeSel.append(optHead);
  const optTier = {};
  for (const tier of ["simple", "complex"]) {
    const option = document.createElement("option");
    option.value = tier;
    modeSel.append(option);
    optTier[tier] = option;
  }
  modeSel.onchange = () => {
    const tier = modeSel.value;
    modeSel.value = "";
    if (!tier) return;
    const model = tiers[$("provider").value]?.[tier];
    if (!model || ![...$("model").options].some(option2 => option2.value === model)) {
      toast("Model gợi ý không có trong danh sách hiện tại của nhà cung cấp.");
      return;
    }
    $("model").value = model;
    $("model").dispatchEvent(new Event("change"));
    toast("Đã chuyển sang model " + model);
  };
  const seg = document.createElement("div");
  seg.className = "seg";
  const modeBtns = {};
  for (const [key, label, tip] of [
    ["explain", "💬 Giải thích", "Trả lời ngắn, dễ hiểu, hạn chế code (rẻ nhất, không suy nghĩ)"],
    ["code", "🛠 Viết code", "Viết code đầy đủ"]
  ]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.title = tip;
    button.onclick = () => {
      window.CAD_MODE = key;
      try { localStorage.setItem("answerMode", key); } catch {}
      paintModeSel();
      toast(key === "explain" ? "Chế độ Giải thích: AI trả lời ngắn gọn, dễ hiểu, hạn chế code." : "Chế độ Viết code: AI viết code đầy đủ.");
    };
    seg.append(button);
    modeBtns[key] = button;
  }
  const paintModeSel = () => { for (const [key, button] of Object.entries(modeBtns)) button.classList.toggle("on", window.CAD_MODE === key); };
  modeBar.append(seg);
  const selRow = document.querySelector(".composer .selrow");
  if (selRow) {
    const col = document.createElement("div");
    col.className = "selcol " + selRow.className.replace(/\bselrow\b/, "").trim();
    selRow.before(col);
    col.append(modeBar, selRow);
  } else header.after(modeBar);

  // ---- Kiểu trả lời: Giải thích (ngắn, tiết kiệm token) / Viết code ----
  const readMode = () => { try { return localStorage.getItem("answerMode") === "code" ? "code" : "explain"; } catch { return "explain"; } };
  window.CAD_MODE = readMode();
  paintModeSel();

  // ---- v3.7: TỰ ĐỘNG chọn kiểu trả lời + có gửi code Editor hay không (bỏ các nút Giải thích/Viết code, Lưu lịch sử, Gửi code Editor) ----
  const noMark = x => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
  const isRealCode = c => !!String(c || "").trim() && !/^;; Vùng code AutoLISP/.test(String(c).trim());
  const defNames = code => { const out = new Set(); const re = /\(\s*defun\s+([^\s()]+)/gi; let m; while ((m = re.exec(code || ""))) out.add(m[1].toLowerCase()); return out; };
  const RX = {
    write: /\b(word|excel|xlsx|docx|bang tinh|bao cao|van ban|doan van|thuyet minh|cong van|email|thu gui|de xuat|bien ban|lap bang|ke bang|tao bang|bang (khoi luong|thong ke|tong hop|so sanh)|khoi luong|du toan|slide|trinh bay)\b/,
    code: /\b(viet|sua|chinh|them|bo sung|tao (lenh|ham|lisp|tool|code)|fix|toi uu|cap nhat|gop|tach|doi ten|lam (lenh|lisp|tool|code|cho toi)|khong chay|bi loi|bao loi|error|bug|cho toi file|xuat file lsp|cai tien|nang cap|chuyen sang|ap dung|thay (doan|ham|code)|can bang)\b/,
    codeNoun: /\b(code|lisp|defun|ham|lenh|loi|nil)\b/,
    explain: /\b(la gi|tai sao|vi sao|giai thich|nghia la|the nao|nhu nao|ra sao|co nen|khac gi|khac nhau|so sanh|huong dan|cach dung|su dung|co duoc khong|co the .* khong|bao nhieu|o dau|khi nao|nen dung|tu van|y nghia|hieu sao|tom tat|danh gia|lam gi|dung de|hoat dong|co tac dung|chuc nang gi|cam on)\b/,
    follow: /^(?:\s*(?:ok|oke|okay|duoc|dc|tiep|di|lam|luon|nhe|nha|ban|oi|dong y|co|yes|uh|u|vang|chuan|tot|ngon|chay roi|van|loi|chua|khong|ko|duoc roi|thu lai|lai)\b[\s.!?,]*)+$/
  };
  window.CAD_LAST_MODE = window.CAD_LAST_MODE || "explain";
  function decideAuto(text, editorCode, files) {
    const t = noMark(text), hasEd = isRealCode(editorCode);
    const names = hasEd ? defNames(editorCode) : new Set();
    const mentionsFn = [...names].some(n => n.length > 2 && t.includes(noMark(n)));
    const lspFile = (files || []).some(f => /\.(lsp|mnl|dcl|scr)$/i.test(f && f.name || ""));
    const pastedCode = /\(\s*(defun|setq|command|entget|vl-|vla-)/i.test(text || "");
    let mode, why;
    if (RX.follow.test(t) && t.length < 40) { mode = window.CAD_LAST_MODE; why = "tiếp tục như lượt trước"; }
    else {
      let c = 0, e = 0;
      if (RX.code.test(t)) c += 2;
      if (RX.codeNoun.test(t)) c += 1;
      if (pastedCode) c += 2;
      if (mentionsFn) c += 1;
      if (lspFile) c += 1;
      if (RX.explain.test(t)) e += 2;
      if (/\?\s*$/.test(String(text || "").trim())) e += 1;
      if (/\b(giai thich|la gi|tai sao|vi sao|nghia la)\b/.test(t)) e += 2;
      if (RX.write.test(t) && !/\b(lisp|defun|ham|code)\b/.test(t)) { mode = "write"; why = "viết văn bản/bảng"; }
      else if (c > e) { mode = "code"; why = "có yêu cầu viết/sửa code"; }
      else if (e > c) { mode = "explain"; why = "câu hỏi cần giải thích"; }
      else { mode = (hasEd && (mentionsFn || lspFile)) ? "code" : "explain"; why = mode === "code" ? "nhắc tới code đang mở" : "câu hỏi chung"; }
    }
    const sendEditor = hasEd && (mode === "code" || mentionsFn || /\b(code|ham|lenh|dong|loi|lisp|doan (code|nay|tren|do)|file lsp|bien|editor|ban nay|o tren|phia tren)\b/.test(t));
    return { mode, why, sendEditor, lines: hasEd ? String(editorCode).split("\n").length : 0 };
  }
  window.CAD_DECIDE = decideAuto;
  // ẩn các nút/tick cũ; luôn lưu lịch sử
  try {
    seg.style.display = "none";
    const ps = $("persist"); if (ps) { ps.checked = true; ps.closest("label").style.display = "none"; }
    const et = $("edToggle"); if (et) { et.checked = true; et.closest("label").style.display = "none"; }
  } catch {}
  const autoInfo = document.createElement("div");
  autoInfo.id = "autoInfo";
  autoInfo.className = "hint";
  autoInfo.style.cssText = "font-size:11px;opacity:.85";
  const fi = $("fileInfo"); if (fi) fi.before(autoInfo); else document.querySelector(".composer")?.append(autoInfo);
  const MODE_LABEL = { code: "🛠 Viết/sửa code", explain: "💬 Giải thích ngắn", write: "📝 Viết văn bản/bảng" };
  function paintAuto() {
    const txt = $("prompt").value;
    if (!txt.trim()) { autoInfo.textContent = "🤖 AI tự chọn cách trả lời và tự quyết có gửi code trong Editor hay không."; return; }
    const d = decideAuto(txt, $("code").value, []);
    const nImg = document.querySelectorAll("#atts img").length;
    const pv = $("provider").value, mv = ($("model").value || "");
    const blind = nImg && (pv === "deepseek" || (pv === "glm" && !/\dv\b|vision|-v\b/i.test(mv)));
    autoInfo.textContent = "🤖 Tự chọn: " + MODE_LABEL[d.mode] + (d.sendEditor ? " · kèm code Editor (" + d.lines.toLocaleString("vi-VN") + " dòng)" : " · không gửi code Editor") + " — " + d.why +
      (blind ? " · 🖼 có ảnh: lượt này tự chuyển sang " + (pv === "glm" ? "glm-5v-turbo" : "Claude/ChatGPT") + " vì " + (mv || pv) + " không xem được ảnh" : "");
  }
  try { new MutationObserver(paintAuto).observe($("atts"), { childList: true, subtree: true }); } catch {}
  $("provider").addEventListener("change", paintAuto);
  $("model").addEventListener("change", paintAuto);
  let paintT = 0;
  const paintLater = () => { clearTimeout(paintT); paintT = setTimeout(paintAuto, 350); };
  $("prompt").addEventListener("input", paintLater);
  $("code").addEventListener("input", () => { clearTimeout(paintT); paintT = setTimeout(paintAuto, 1500); });
  setTimeout(paintAuto, 0);

  function updateModes() {
    const provider = $("provider").value;
    for (const [tier, entry] of Object.entries(optTier)) {
      const model = tiers[provider]?.[tier] || "";
      const available = !!model && [...$("model").options].some(option2 => option2.value === model);
      entry.textContent = (tier === "simple" ? "⚡ Đơn giản (rẻ, nghĩ nhanh) — " : "🧠 Phức tạp (nghĩ kỹ) — ") + (model || "chưa có model");
      entry.disabled = !available;
    }
  }
  new MutationObserver(updateModes).observe($("model"), { childList: true });
  $("provider").addEventListener("change", updateModes);
  $("model").addEventListener("change", updateModes);
  updateModes();

  // ---- v3.5.0: ô chọn model dạng sổ xuống (bảng chọn có tên, mô tả, dấu ✓) giống app chính hãng ----
  const pickStyle = document.createElement("style");
  pickStyle.textContent = `
    #model{display:none!important}
    .mp-btn{display:inline-flex;align-items:center;justify-content:space-between;gap:6px;flex:1 1 auto;min-width:0;max-width:200px;text-align:left;background:var(--panel2);color:var(--text);border:1px solid var(--line);border-radius:8px;padding:4px 8px;font-size:12px}
    .mp-btn span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .mp-btn i{font-style:normal;color:var(--muted);flex:none}
    .mp-ov{position:fixed;inset:0;z-index:400;background:transparent}
    .mp-sheet{position:fixed;z-index:401;background:var(--panel);color:var(--text);border:1px solid var(--line);box-shadow:0 12px 40px #000a;display:flex;flex-direction:column;overflow:hidden}
    .mp-head{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid var(--line);font-weight:650;font-size:14px}
    .mp-x{padding:2px 9px;border-radius:999px;line-height:1.4}
    .mp-list{overflow:auto;padding:6px}
    .mp-item{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:left;background:transparent;border:0;border-radius:9px;padding:10px 12px}
    .mp-item+.mp-item{border-top:1px solid var(--line);border-radius:0}
    .mp-item:hover,.mp-item:focus-visible{background:var(--panel2);outline:none}
    .mp-name{font-size:14px;font-weight:600}
    .mp-desc{font-size:12px;color:var(--muted);margin-top:1px}
    .mp-badge{font-size:10px;font-weight:600;color:#a9caff;background:#1c2c44;border:1px solid #3a5271;border-radius:999px;padding:1px 7px;margin-left:6px;vertical-align:1px}
    .mp-check{color:var(--blue);font-size:18px;flex:none}
    .mp-foot{padding:8px 14px 12px;color:var(--muted);font-size:11px}
    @media(min-width:601px){.mp-sheet{width:360px;max-height:60vh;border-radius:12px}}
    @media(max-width:600px){.mp-ov{background:#0009}.mp-sheet{left:0;right:0;bottom:0;max-height:78vh;border-radius:18px 18px 0 0;padding-bottom:env(safe-area-inset-bottom)}.mp-item{padding:14px 12px}.mp-name{font-size:16px}.mp-desc{font-size:13px}}
  `;
  document.head.append(pickStyle);
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  const niceModel = id => {
    const m = /^claude-(opus|sonnet|haiku|fable)-(\d+)-(\d+)/i.exec(id);
    return m ? cap(m[1].toLowerCase()) + " " + m[2] + "." + m[3] : id;
  };
  const modelDesc = id => {
    for (const [re, text] of [
      [/claude-opus/i, "Mạnh nhất, nghĩ kỹ · việc khó, logic phức tạp"],
      [/claude-sonnet/i, "Cân bằng giá và chất lượng · việc hằng ngày"],
      [/claude-haiku/i, "Nhanh và rẻ nhất · hỏi nhanh, sửa nhỏ, xem ảnh"],
      [/claude-fable/i, "Dành cho thử thách khó nhất"],
      [/deepseek.*pro/i, "Suy luận sâu · viết, sửa LISP khó (không xem ảnh)"],
      [/deepseek/i, "Rẻ và nhanh · việc thường (không xem ảnh)"],
      [/qwen.*(max|plus)/i, "Mạnh, cân bằng giá · việc phức tạp"],
      [/qwen/i, "Nhanh, rẻ · việc đơn giản"],
      [/glm/i, "Model của Z.ai · tiếng Việt và code khá tốt"],
      [/gpt.*luna/i, "Rẻ và nhanh nhất của ChatGPT"],
      [/gpt.*(sol|terra)/i, "Mạnh hơn, giá cao hơn"],
      [/gpt/i, "Model của ChatGPT"]
    ]) if (re.test(id)) return text;
    return "";
  };
  const tierOf = id => { const t = tiers[$("provider").value] || {}; return t.simple === id ? "⚡ Đơn giản" : t.complex === id ? "🧠 Phức tạp" : ""; };
  const modelBtn = document.createElement("button");
  modelBtn.type = "button";
  modelBtn.className = "mp-btn";
  modelBtn.title = "Chọn model";
  const modelLabel = document.createElement("span");
  const modelCaret = document.createElement("i");
  modelCaret.textContent = "▾";
  modelBtn.append(modelLabel, modelCaret);
  $("model").before(modelBtn);
  const paintModelBtn = () => { modelLabel.textContent = niceModel($("model").value || "") || "Chọn model"; modelBtn.title = $("model").value || "Chọn model"; };
  new MutationObserver(paintModelBtn).observe($("model"), { childList: true });
  $("model").addEventListener("change", paintModelBtn);
  $("provider").addEventListener("change", () => setTimeout(paintModelBtn, 0));
  paintModelBtn();

  let pickerOpen = null;
  const closePicker = () => { if (pickerOpen) { document.removeEventListener("keydown", pickerOpen.onKey, true); pickerOpen.ov.remove(); pickerOpen.sheet.remove(); pickerOpen = null; } };
  const openPicker = () => {
    if (pickerOpen) return closePicker();
    const ov = document.createElement("div");
    ov.className = "mp-ov";
    const sheet = document.createElement("div");
    sheet.className = "mp-sheet";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-label", "Chọn mô hình");
    const head = document.createElement("div");
    head.className = "mp-head";
    const x = document.createElement("button");
    x.type = "button"; x.className = "mp-x"; x.textContent = "✕"; x.title = "Đóng";
    x.onclick = closePicker;
    const ttl = document.createElement("span");
    ttl.textContent = "Chọn mô hình";
    head.append(x, ttl);
    const list = document.createElement("div");
    list.className = "mp-list";
    const current = $("model").value;
    for (const opt of [...$("model").options]) {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "mp-item";
      const txt = document.createElement("div");
      const name = document.createElement("div");
      name.className = "mp-name";
      name.textContent = niceModel(opt.value);
      const tier = tierOf(opt.value);
      if (tier) { const badge = document.createElement("span"); badge.className = "mp-badge"; badge.textContent = tier; name.append(badge); }
      txt.append(name);
      const desc = modelDesc(opt.value);
      if (desc || niceModel(opt.value) !== opt.value) {
        const d = document.createElement("div");
        d.className = "mp-desc";
        d.textContent = (niceModel(opt.value) !== opt.value ? opt.value + (desc ? " · " : "") : "") + desc;
        txt.append(d);
      }
      item.append(txt);
      if (opt.value === current) { const ck = document.createElement("span"); ck.className = "mp-check"; ck.textContent = "✓"; item.append(ck); }
      item.onclick = () => {
        closePicker();
        if (opt.value !== $("model").value) { $("model").value = opt.value; $("model").dispatchEvent(new Event("change")); }
      };
      list.append(item);
    }
    const foot = document.createElement("div");
    foot.className = "mp-foot";
    foot.textContent = "Chi phí thật xem ở mục Hạn mức & mức sử dụng. ⚡ rẻ, nghĩ nhanh · 🧠 mạnh, nghĩ kỹ.";
    sheet.append(head, list, foot);
    document.body.append(ov, sheet);
    if (window.matchMedia("(min-width:601px)").matches) {
      const r = modelBtn.getBoundingClientRect();
      sheet.style.left = Math.max(8, Math.min(r.left, innerWidth - 368)) + "px";
      sheet.style.bottom = Math.max(8, innerHeight - r.top + 6) + "px";
    }
    const onKey = e => { if (e.key === "Escape") { e.stopPropagation(); closePicker(); } };
    document.addEventListener("keydown", onKey, true);
    ov.onclick = closePicker;
    pickerOpen = { ov, sheet, onKey };
    (list.querySelector(".mp-check")?.parentElement || list.firstChild)?.focus?.();
  };
  modelBtn.onclick = openPicker;


  const stopButton = document.createElement("button");
  stopButton.type = "button";
  stopButton.className = "stop-button";
  stopButton.textContent = "Dừng ■";
  stopButton.hidden = true;
  stopButton.title = "Dừng";
  stopButton.setAttribute("aria-label", "Dừng");
  $("send").before(stopButton);

  const editBanner = document.createElement("div");
  editBanner.className = "edit-banner";
  editBanner.hidden = true;
  const editLabel = document.createElement("span");
  const cancelEdit = document.createElement("button");
  cancelEdit.type = "button";
  cancelEdit.textContent = "Hủy sửa";
  editBanner.append(editLabel, cancelEdit);
  $("prompt").before(editBanner);

  const analysisStatus = document.createElement("div");
  analysisStatus.className = "analysis-status";
  analysisStatus.hidden = true;
  analysisStatus.setAttribute("role", "status");
  analysisStatus.setAttribute("aria-live", "polite");
  $("prompt").before(analysisStatus);
  const autoTextFileBanner = document.createElement("div");
  autoTextFileBanner.className = "auto-text-file";
  autoTextFileBanner.hidden = true;
  $("prompt").before(autoTextFileBanner);

  // ---- Tệp được giữ kèm cho các câu hỏi tiếp theo ----
  const pinnedBar = document.createElement("div");
  pinnedBar.className = "pinned-bar";
  pinnedBar.hidden = true;
  $("prompt").before(pinnedBar);
  let pinned = null; // { cid, files:[{name,text}], on }
  const PIN_MAX_CHARS = 450000;
  function renderPinned() {
    pinnedBar.replaceChildren();
    if (!pinned) { pinnedBar.hidden = true; return; }
    const chars = pinned.files.reduce((n, f) => n + f.text.length, 0);
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = pinned.on;
    box.onchange = () => { pinned.on = box.checked; renderPinned(); };
    const names = pinned.files.map(f => f.name).join(", ");
    label.append(box, document.createTextNode(" 📌 Kèm lại tệp " + names + " (" + chars.toLocaleString("vi-VN") +
      " ký tự ≈ " + Math.ceil(chars / 3.5).toLocaleString("vi-VN") + " tokens) ở mỗi tin nhắn tiếp theo" +
      (pinned.on ? "" : " — đang tắt")));
    label.title = "AI chỉ nhìn thấy tệp ở lượt nó được gửi kèm. Bật mục này để AI luôn thấy tệp khi bạn hỏi tiếp (tốn token mỗi lượt).";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Gỡ";
    remove.onclick = () => { pinned = null; renderPinned(); };
    pinnedBar.append(label, remove);
    pinnedBar.hidden = false;
  }
  setInterval(() => {
    if (pinned && pinned.cid !== currentId) { pinned = null; renderPinned(); }
  }, 600);
  function updatePinnedAfterSend(body) {
    // v3.6: máy chủ tự gửi lại mọi tệp đã gửi trong hội thoại (qua cache) nên không cần ghim tệp ở trình duyệt nữa.
    if (pinned) { pinned = null; renderPinned(); }
    return;
    const files = (Array.isArray(body.textFiles) ? body.textFiles : [])
      .filter(f => typeof f?.text === "string" && !(autoTextFile && f.name === autoTextFile.name))
      .map(f => ({ name: f.name, text: f.text }));
    if (!files.length) return;
    const chars = files.reduce((n, f) => n + f.text.length, 0);
    if (chars > PIN_MAX_CHARS) {
      pinned = null;
      renderPinned();
      toast("Tệp quá lớn để tự kèm lại cho các câu hỏi sau (" + chars.toLocaleString("vi-VN") +
        " ký tự). AI chỉ thấy tệp ở lượt này; muốn hỏi tiếp về tệp, hãy đính kèm lại.");
      return;
    }
    pinned = { cid: body.conversationId, files, on: pinned && pinned.cid === body.conversationId ? pinned.on : true };
    renderPinned();
  }

  let visibleMessages = [];
  let visibleIndex = 0;
  let activeEdit = null;
  let activeController = null;
  let stopRequested = false;
  let chunkTaskActive = false;
  let lastChatResponse = null;
  let autoTextFile = null;
  const autoTextThreshold = 20000;
  const autoTextMaxChars = 3000000;
  let dropboxConnected = false;
  let saveFilesForCurrentSend = [];
  let zipTextFilesForCurrentSend = [];

  const sideFooter = document.querySelector(".sidefoot");
  const dropboxButton = document.createElement("button");
  dropboxButton.type = "button";
  dropboxButton.className = "dropbox-link";
  dropboxButton.textContent = "Kết nối Dropbox";
  const dropboxDisconnectButton = document.createElement("button");
  dropboxDisconnectButton.type = "button";
  dropboxDisconnectButton.className = "dropbox-disconnect";
  dropboxDisconnectButton.textContent = "Ngắt kết nối Dropbox";
  dropboxDisconnectButton.hidden = true;
  const dropboxState = document.createElement("div");
  dropboxState.className = "dropbox-state";
  dropboxState.textContent = "Đăng nhập Dropbox để đồng bộ lịch sử trên các thiết bị.";
  (document.querySelector('#usageModal .setbody') || sideFooter).append(dropboxState, dropboxDisconnectButton, dropboxButton);

  function updateDropboxState(connected, message) {
    dropboxConnected = connected;
    dropboxButton.textContent = connected ? "Đồng bộ Dropbox" : "Kết nối Dropbox";
    dropboxDisconnectButton.hidden = !connected;
    dropboxState.textContent = message;
  }

  async function syncAllDropboxHistory() {
    updateDropboxState(true, "Đang nhập lịch sử từ Dropbox…");
    const imported = await api("/api/dropbox/import", { method: "POST", body: "{}" });
    await loadHistory();
    const history = await api("/api/history");
    let saved = 0;
    for (const conversation of history.conversations || []) {
      updateDropboxState(true, "Đang đồng bộ lịch sử (" + (saved + 1) + "/" +
        history.conversations.length + ")…");
      await syncConversationToDropbox(conversation.id);
      saved++;
    }
    await loadHistory();
    updateDropboxState(true, "Dropbox đã đồng bộ · " + imported.imported + " bản chat đã nhập/cập nhật.");
    toast("Đã đồng bộ Dropbox (" + imported.imported + " cuộc trò chuyện được nhập)." +
      (imported.errors?.length ? " Có " + imported.errors.length + " mục cần kiểm tra." : ""));
    if (imported.errors?.length) toast("Dropbox: " + imported.errors.slice(0, 3).join(" · "));
  }

  function randomOAuthValue(byteCount) {
    const bytes = crypto.getRandomValues(new Uint8Array(byteCount));
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  async function startDropboxOAuth() {
    const state = randomOAuthValue(32);
    const verifier = randomOAuthValue(32);
    const result = await api("/api/dropbox/connect", {
      method: "POST",
      body: JSON.stringify({ state, verifier })
    });
    sessionStorage.setItem("cadDropboxOAuth", JSON.stringify({ state, verifier }));
    location.assign(result.authorization_url);
  }

  dropboxButton.onclick = async () => {
    try {
      if (!dropboxConnected) {
        await startDropboxOAuth();
        return;
      }
      await syncAllDropboxHistory();
    } catch (error) {
      toast(error?.message || "Không kết nối được Dropbox.");
    }
  };
  dropboxDisconnectButton.onclick = async () => {
    try {
      const result = await api("/api/dropbox/disconnect", { method: "POST", body: "{}" });
      updateDropboxState(false, "Dropbox đã ngắt kết nối khỏi ứng dụng.");
      toast(result.revoked
        ? "Đã ngắt kết nối và thu hồi quyền Dropbox."
        : "Đã xóa kết nối cục bộ. Hãy thu hồi CAD AI trong Dropbox Connected Apps nếu cần.");
    } catch (error) {
      toast(error?.message || "Không ngắt được kết nối Dropbox.");
    }
  };

  async function initDropbox() {
    const params = new URLSearchParams(location.search);
    const callbackResult = params.get("dropbox");
    const callbackReason = params.get("reason");
    if (callbackResult) {
      history.replaceState(null, "", location.pathname + location.hash);
      if (callbackResult === "error") {
        const reasons = {
          authorization_denied: "Dropbox chưa cấp quyền cho ứng dụng.",
          callback_parameters_missing: "Dropbox callback thiếu thông tin; hãy thử kết nối lại.",
          oauth_state_not_found: "Phiên kết nối đã mất. Hãy thử lại từ cùng trình duyệt.",
          oauth_state_expired: "Phiên kết nối đã hết hạn. Hãy bấm kết nối lại.",
          worker_secrets_missing: "Worker chưa nhận đủ ba Dropbox secrets.",
          token_exchange_invalid_grant: "Mã OAuth không hợp lệ/hết hạn hoặc redirect URI, PKCE verifier không khớp. Hãy thử lại; nếu lặp lại, kiểm tra redirect URI và App Secret.",
          token_exchange_invalid_client: "App Key hoặc App Secret không khớp với Dropbox App.",
          token_exchange_unauthorized_client: "Dropbox App chưa cho phép luồng OAuth này; kiểm tra App Console và loại quyền App Folder.",
          refresh_token_missing: "Dropbox không trả refresh token. Hãy thu hồi app trong Dropbox Connected Apps rồi kết nối lại."
        };
        toast(reasons[callbackReason] || ("Dropbox callback lỗi (" +
          (callbackReason || "không rõ nguyên nhân") + "). Hãy gửi mã này để kiểm tra."));
      }
    }
    try {
      const status = await api("/api/dropbox/status");
      if (!status.configured) {
        updateDropboxState(false, "Dropbox OAuth chưa được cấu hình trên máy chủ.");
        return;
      }
      if (!status.connected) {
        updateDropboxState(false, "Chưa kết nối Dropbox.");
        return;
      }
      updateDropboxState(true, status.account_email
        ? "Đã kết nối Dropbox: " + status.account_email
        : "Đã kết nối Dropbox.");
      if (callbackResult === "connected") await syncAllDropboxHistory();
    } catch (error) {
      updateDropboxState(false, "Không kiểm tra được Dropbox: " + (error?.message || "lỗi không xác định"));
    } finally {
      sessionStorage.removeItem("cadDropboxOAuth");
    }
  }

  const safeFileName = value => String(value || "tep").replace(/[<>:"/\\|?*\x00-\x1f]/g, "_").replace(/[. ]+$/g, "").slice(0, 100) || "tep";

  function splitLispSource(source, maxChunkChars = 18000) {
    const lines = source.match(/[^\n]*\n|[^\n]+$/g) || [];
    const units = [];
    let current = "", depth = 0, inString = false, hasForm = false;
    for (const line of lines) {
      current += line;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (inString) {
          if (char === "\\") i++;
          else if (char === '"') inString = false;
        } else if (char === ";") {
          break;
        } else if (char === '"') {
          inString = true;
        } else if (char === "(") {
          depth++;
          hasForm = true;
        } else if (char === ")") {
          depth--;
          if (depth < 0) throw new Error("Không thể chia an toàn file AutoLISP: có dấu ngoặc đóng thừa.");
        }
      }
      if (depth === 0 && !inString && hasForm) {
        units.push(current);
        current = "";
        hasForm = false;
      }
    }
    if (depth !== 0 || inString)
      throw new Error("Không thể chia file an toàn vì ngoặc hoặc chuỗi trong .lsp chưa khép kín. Hãy kiểm tra file trước.");
    if (current.trim()) units.push(current);
    if (!units.length) throw new Error("Không tìm thấy các biểu thức AutoLISP có thể chia trong file.");

    const chunks = [];
    let chunk = "";
    for (const unit of units) {
      if (unit.length > 60000)
        throw new Error("Có một hàm/biểu thức dài hơn 60.000 ký tự nên không thể chia an toàn; hãy chọn riêng hàm đó.");
      if (chunk && chunk.length + unit.length > maxChunkChars) {
        chunks.push(chunk);
        chunk = "";
      }
      chunk += unit;
    }
    if (chunk) chunks.push(chunk);
    if (chunks.length > 120)
      throw new Error("File cần hơn 120 phần để xử lý tự động. Hãy chọn các hàm cần sửa để hạn chế token.");
    return chunks;
  }

  function lispCodeFromReply(reply, partNumber) {
    const blocks = [...reply.matchAll(/```(?:autolisp|lisp)?[ \t]*\r?\n([\s\S]*?)```/gi)];
    let code = blocks.sort((a, b) => b[1].length - a[1].length)[0]?.[1]?.trim();
    if (!code && /^\s*(?:\(|;)/.test(reply)) code = reply.trim();
    if (!code) throw new Error("AI không trả lại khối code cho phần " + partNumber + "; đã dừng để tránh ghép thiếu file.");
    if (typeof window.checkParens === "function") {
      const check = window.checkParens(code);
      if (check.unclosedString || check.extraClose || check.depth !== 0)
        throw new Error("Code phần " + partNumber + " bị lệch ngoặc sau khi AI sửa; đã dừng, chưa ghép file.");
    }
    return code.replace(/\s+$/, "") + "\n";
  }

  function chooseLargeLispMode(info) {
    return new Promise(resolve => {
      const overlay = document.createElement("div");
      overlay.className = "lsp-mode-overlay";
      const box = document.createElement("div");
      box.className = "lsp-mode-box";
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-modal", "true");
      const title = document.createElement("h3");
      title.textContent = "File lớn: " + info.fileName;
      const intro = document.createElement("p");
      intro.textContent = info.chars.toLocaleString("vi-VN") + " ký tự (≈ " + info.tokens.toLocaleString("vi-VN") +
        " tokens). Chọn cách gửi cho AI:";
      const onKey = event => { if (event.key === "Escape") { event.stopPropagation(); finish(null); } };
      const finish = value => { document.removeEventListener("keydown", onKey, true); overlay.remove(); resolve(value); };
      const mk = (cls, head, sub, enabled, reason, value) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "opt " + cls;
        const b = document.createElement("b");
        b.textContent = head;
        const small = document.createElement("small");
        small.textContent = enabled ? sub : reason;
        button.append(b, small);
        button.disabled = !enabled;
        button.onclick = () => finish(value);
        return button;
      };
      const whole = mk("rec", "📖 Gửi nguyên file một lần (để hỏi, đọc, phân tích, sửa một hàm)",
        "1 lượt gọi · AI nhìn thấy toàn bộ file · khoảng " + info.tokens.toLocaleString("vi-VN") + " tokens đầu vào · câu trả lời ngắn",
        info.wholeOk, "File vượt khoảng 250.000 tokens nên không gửi nguyên một lần được. Hãy chọn các hàm cần xem hoặc dùng cách chia từng phần.", "whole");
      const chunks = mk("", "🧩 Sửa rồi ghép lại toàn bộ file theo từng phần",
        info.chunkCount + " lượt gọi tuần tự · khoảng " + (info.chunkIn || 0).toLocaleString("vi-VN") + " tokens vào + " +
        (info.chunkOut || 0).toLocaleString("vi-VN") + " tokens ra · AI trả lại code đầy đủ từng phần, hệ thống ghép lại (không phù hợp cho câu hỏi chỉ để đọc)",
        info.chunkCount > 1, info.chunkReason || "Không chia được file này.", "chunks");
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.textContent = "Hủy";
      cancel.onclick = () => finish(null);
      overlay.addEventListener("click", event => { if (event.target === overlay) finish(null); });
      box.append(title, intro, whole, chunks, cancel);
      overlay.append(box);
      document.body.append(overlay);
      document.addEventListener("keydown", onKey, true);
      (info.wholeOk ? whole : chunks).focus?.();
    });
  }

  async function processLargeLisp(body, signal) {
    const plan = window.CAD_LARGE_FILE_PLAN;
    if (!plan || !Array.isArray(plan.chunks) || !plan.chunks.length)
      throw new Error("Không tìm thấy dữ liệu các phần của file lớn.");
    if (!plan.confirmed && !window.confirm(plan.confirmText))
      throw new DOMException("Đã hủy gửi file lớn theo lựa chọn của bạn.", "AbortError");
    chunkTaskActive = true;
    const codeParts = [];
    const usage = { input_tokens: 0, output_tokens: 0, total_tokens: 0, cost_usd: 0 };
    let actualModel = body.model || "";
    let costKnown = true;
    try {
      for (let i = 0; i < plan.chunks.length; i++) {
        if (signal?.aborted) throw new DOMException("Đã dừng xử lý file lớn.", "AbortError");
        analysisStatus.hidden = false;
        analysisStatus.textContent = "Đang xử lý phần " + (i + 1) + "/" + plan.chunks.length +
          " của " + plan.fileName + "…";
        const instruction = [
          body.message || "Hãy đọc và kiểm tra file AutoLISP.",
          "Bạn đang xử lý phần " + (i + 1) + " trên " + plan.chunks.length + " của file " + plan.fileName + ".",
          "Danh sách hàm defun trong toàn file để tham chiếu: " + plan.symbolList,
          "Thực hiện yêu cầu trên phần code này. Giữ nguyên các chức năng và dòng không liên quan.",
          "Trả lại TOÀN BỘ code đã xử lý của riêng phần này trong đúng một khối ```lisp ... ```. Không rút gọn, không dùng dấu ..., không thêm giải thích bên trong khối."
        ].join("\n\n");
        const chunkBody = {
          provider: body.provider,
          model: body.model,
          conversationId: body.conversationId,
          message: instruction,
          history: [],
          persist: false,
          textFiles: [{
            name: plan.fileName + " (phần " + (i + 1) + "-" + plan.chunks.length + ")",
            text: plan.chunks[i]
          }]
        };
        const response = await originalFetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(chunkBody),
          signal
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error("Phần " + (i + 1) + "/" + plan.chunks.length + ": " +
          (result.error || "API trả HTTP " + response.status));
        if (result.truncated) throw new Error("Câu trả lời phần " + (i + 1) + " bị cắt do giới hạn model; đã dừng, chưa ghép file.");
        codeParts.push(lispCodeFromReply(String(result.reply || ""), i + 1));
        actualModel = result.model || actualModel;
        if (result.usage) {
          usage.input_tokens += Number(result.usage.input_tokens) || 0;
          usage.output_tokens += Number(result.usage.output_tokens) || 0;
          usage.total_tokens += Number(result.usage.total_tokens) || 0;
          if (result.usage.cost_usd != null) usage.cost_usd += Number(result.usage.cost_usd) || 0;
          else costKnown = false;
        } else costKnown = false;
      }
    } finally {
      chunkTaskActive = false;
    }

    const output = codeParts.join("");
    if (!costKnown) usage.cost_usd = null;
    if (typeof window.checkParens === "function") {
      const check = window.checkParens(output);
      if (check.unclosedString || check.extraClose || check.depth !== 0)
        throw new Error("File ghép sau xử lý bị lệch ngoặc; không đưa code vào editor.");
    }
    const summary = "Đã xử lý và ghép " + plan.chunks.length + " phần của " + plan.fileName +
      ". Code hoàn chỉnh đã được đưa vào Code Editor; bấm “Tải .LSP” để lưu file.";
    let messageIds = null;
    if (body.persist) {
      const saved = await originalFetch("/api/history/record-large", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          conversationId: body.conversationId,
          provider: body.provider,
          model: actualModel,
          userContent: plan.historyContent,
          assistantContent: summary
        }),
        signal
      });
      const savedData = await saved.json().catch(() => ({}));
      if (!saved.ok) throw new Error(savedData.error || "Không lưu được kết quả vào lịch sử.");
      messageIds = savedData.messages || null;
    }
    return new Response(JSON.stringify({
      reply: summary,
      model: actualModel,
      usage,
      truncated: false,
      persisted: !!body.persist,
      messages: messageIds,
      chunkedCode: output,
      chunkCount: plan.chunks.length,
      usd_vnd: Number(body.usd_vnd) || undefined
    }), { status: 200, headers: { "content-type": "application/json; charset=utf-8" } });
  }

  async function syncConversationToDropbox(conversationId, attachedFiles = [], responseIds = null) {
    if (!dropboxConnected) return false;
    const result = await api("/api/history/" + conversationId);
    if (!result.conversation) throw new Error("Không tìm thấy hội thoại cần sao lưu.");
    const form = new FormData();
    form.set("conversationId", conversationId);
    const specs = [];
    for (const file of attachedFiles) {
      if (!(file.blob instanceof Blob)) continue;
      const messageId = file.messageId || responseIds?.user_id;
      if (!messageId) continue;
      const index = specs.length;
      const savedName = safeFileName(file.savedName || file.name);
      specs.push({
        message_id: messageId,
        name: file.relativePath || file.name || savedName,
        saved_name: savedName
      });
      form.append("file_" + index, file.blob, savedName);
    }
    form.set("attachments", JSON.stringify(specs));
    const response = await fetch("/api/dropbox/sync", { method: "POST", body: form });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Không đồng bộ được Dropbox (HTTP " + response.status + ").");
    return { saved: true };
  }

  function filesForDropbox(attachments, responseIds) {
    const folderId = responseIds?.user_id || "chua_luu";
    return attachments.filter(item => item.sourceFile instanceof Blob).map((item, index) => ({
      messageId: folderId,
      name: item.name || item.sourceFile.name,
      relativePath: item.archivePath || item.name,
      savedName: String(index + 1).padStart(2, "0") + "_" + safeFileName(item.archivePath || item.sourceFile.name),
      blob: item.sourceFile
    }));
  }

  const originalAddOne = addOne;
  addOne = async file => {
    if (!/\.zip$/i.test(file.name || "")) {
      const before = new Set(ATT);
      await originalAddOne(file);
      const added = ATT.filter(item => !before.has(item));
      if (added.length) added[added.length - 1].sourceFile = file;
      return;
    }

    if (file.size > 50 * 1024 * 1024) throw new Error("ZIP lớn hơn 50 MB; hãy chia nhỏ tệp.");
    if (ATT.length >= MAX_ATT) throw new Error("tối đa " + MAX_ATT + " tệp mỗi lần gửi");
    const originalCount = ATT.length;
    try {
      const archive = await unzip(await file.arrayBuffer());
      const paths = archive.names.filter(name => !name.endsWith("/") && !name.startsWith("/") &&
        !name.split("/").includes(".."));
      if (paths.length > 500) throw new Error("ZIP có quá 500 mục; hãy chia nhỏ tệp.");
      const totalSize = paths.reduce((sum, name) => sum + (archive.files[name]?.usize || 0), 0);
      if (totalSize > 100 * 1024 * 1024) throw new Error("Tổng dung lượng giải nén vượt quá 100 MB.");

      const relevant = paths.filter(name => TEXT_EXT.test(name) || OFFICE_EXT.test(name) ||
        /\.(png|jpe?g|webp|gif|bmp)$/i.test(name));
      if (!relevant.length) throw new Error("ZIP không có tệp văn bản, mã nguồn, tài liệu Office hoặc ảnh được hỗ trợ.");
      const allowed = relevant.slice(0, Math.max(0, MAX_ATT - ATT.length - 1));
      if (!allowed.length) throw new Error("Không còn chỗ đính kèm để giải nén ZIP; bỏ bớt tệp rồi thử lại.");

      ATT.push({
        id: uid(), kind: "text", name: file.name + " (ZIP gốc)", text: "Đã gửi riêng các tệp phù hợp được giải nén từ ZIP.",
        size: file.size, sourceFile: file, isLisp: false
      });
      let totalText = 0;
      for (const path of allowed) {
        const info = archive.files[path];
        if (info.usize > 25 * 1024 * 1024) continue;
        const bytes = await archive.read(path);
        const child = new File([bytes], path.split("/").pop(), { type: /\.(png)$/i.test(path) ? "image/png" : /\.(jpe?g)$/i.test(path) ? "image/jpeg" : /\.(gif)$/i.test(path) ? "image/gif" : /\.(webp)$/i.test(path) ? "image/webp" : "" });
        const before = new Set(ATT);
        await originalAddOne(child);
        const added = ATT.filter(item => !before.has(item));
        if (!added.length) continue;
        const item = added[added.length - 1];
        item.sourceFile = child;
        item.archivePath = path;
        item.name = file.name + " > " + path;
        if (item.kind === "text") {
          totalText += item.text.length;
          if (totalText > autoTextMaxChars) throw new Error("Văn bản trong ZIP vượt 3.000.000 ký tự; hãy chia nhỏ ZIP.");
          item.zipEntry = true;
          item.contentForAI = item.text;
          item.text = "[Đã trích xuất từ " + file.name + "; nội dung được gửi riêng cho AI.]";
        }
      }
      if (ATT.length === originalCount + 1) throw new Error("Không giải nén được mục nào trong ZIP.");
      const marker = ATT.find(item => item.name === file.name + " (ZIP gốc)");
      if (marker) marker.text = "Đã giải nén " + (ATT.length - originalCount - 1) +
        " tệp để gửi; ZIP gốc được giữ trong thư mục Dropbox." +
        (relevant.length > allowed.length ? " Chỉ lấy " + allowed.length + "/" + relevant.length + " mục được hỗ trợ do giới hạn tệp mỗi lần gửi." : "");
      if (relevant.length > allowed.length) {
        toast("ZIP có " + relevant.length + " mục phù hợp; chỉ gửi " + allowed.length +
          " mục đầu tiên mỗi lần. Chia nhỏ ZIP để gửi các mục còn lại.");
      }
    } catch (error) {
      ATT.splice(originalCount);
      throw error;
    }
  };

  const originalOpenChat = openChat;
  openChat = async id => {
    await originalOpenChat(id);
    if (dropboxConnected) {
      try { await syncConversationToDropbox(id); }
      catch (error) { toast("Không sao lưu được hội thoại vào Dropbox: " + error.message); }
    }
  };

  initDropbox();

  function showAutoTextFile() {
    autoTextFileBanner.replaceChildren();
    autoTextFileBanner.hidden = !autoTextFile;
    if (!autoTextFile) return;
    const label = document.createElement("span");
    label.textContent = (autoTextFile.sent ? "Đã gửi " : "Đã đóng gói ") + autoTextFile.name + " · " +
      autoTextFile.text.length.toLocaleString("vi-VN") + " ký tự" +
      (dropboxConnected ? " (Dropbox sẽ sao lưu)" : " (chưa kết nối Dropbox)");
    const download = document.createElement("a");
    download.href = autoTextFile.url;
    download.download = autoTextFile.name;
    download.textContent = "Tải tệp .txt";
    const restore = document.createElement("button");
    restore.type = "button";
    restore.textContent = "Khôi phục vào khung chat";
    restore.disabled = !!activeController;
    restore.onclick = () => {
      if (activeController || !autoTextFile) return;
      $("prompt").value = autoTextFile.original;
      URL.revokeObjectURL(autoTextFile.url);
      autoTextFile = null;
      showAutoTextFile();
      $("prompt").focus();
    };
    autoTextFileBanner.append(label, download, restore);
  }
  const originalBubble = bubble;
  bubble = function (role, content, stamp, note, images, files) {
    const element = originalBubble(role, content, stamp, note, images, files);
    const index = visibleIndex++;
    element.dataset.cadIndex = String(index);
    visibleMessages[index] = { role, content, id: null };
    if (role === "user") {
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "cad-edit";
      edit.textContent = "Sửa";
      edit.setAttribute("aria-label", "Sửa tin nhắn này");
      element.append(edit);
    }
    return element;
  };

  const originalRenderMessages = renderMessages;
  renderMessages = function (rows) {
    visibleMessages = [];
    visibleIndex = 0;
    originalRenderMessages(rows);
    const bubbles = $("messages").querySelectorAll(".bubble:not(.pending)");
    rows.forEach((message, index) => {
      const bubbleElement = bubbles[index];
      if (bubbleElement) bubbleElement.dataset.cadMessageId = message.id || "";
      if (visibleMessages[index]) visibleMessages[index].id = message.id || null;
    });
    localMessages = rows.map(message => ({
      role: message.role,
      content: message.content,
      id: message.id,
      created_at: message.created_at
    }));
  };

  function beginEdit(index) {
    if (activeController) {
      toast("Hãy dừng phản hồi hiện tại trước khi sửa tin nhắn.");
      return;
    }
    const message = visibleMessages[index];
    if (!message || message.role !== "user") return;
    activeEdit = { index, id: message.id, content: message.content };
    $("prompt").value = message.content;
    editLabel.textContent = "Đang sửa tin nhắn cũ. Nội dung file dạng văn bản được giữ; ảnh cần đính kèm lại.";
    editBanner.hidden = false;
    $("prompt").focus();
    $("prompt").scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  $("messages").addEventListener("click", event => {
    const button = event.target.closest(".cad-edit");
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    beginEdit(Number(button.closest(".bubble").dataset.cadIndex));
  });

  function clearEdit() {
    activeEdit = null;
    editBanner.hidden = true;
  }
  cancelEdit.onclick = () => {
    $("prompt").value = "";
    clearEdit();
    $("prompt").focus();
  };

  const originalFetch = window.fetch.bind(window);
  const dropboxAttachmentIds = new Set();
  document.addEventListener("click", event => {
    const link = event.target.closest?.('a[href^="/api/attachments/"]');
    if (!link) return;
    const attachmentId = decodeURIComponent(link.pathname.split("/").pop() || "");
    if (!dropboxAttachmentIds.has(attachmentId)) return;
    event.preventDefault();
    location.assign("/api/dropbox/files/" + encodeURIComponent(attachmentId));
  });
  window.fetch = async (input, init = {}) => {
    const url = new URL(typeof input === "string" ? input : input.url, location.href);
    if (init.method !== "POST" && /^\/api\/history\/[a-f0-9-]+$/i.test(url.pathname)) {
      const response = await originalFetch(input, init);
      const data = await response.clone().json();
      for (const message of data.messages || []) {
        for (const file of message.attachments || []) {
          if (file.storage === "dropbox") dropboxAttachmentIds.add(String(file.id));
        }
      }
      return response;
    }
    if (url.pathname !== "/api/chat") return originalFetch(input, init);

    lastChatResponse = null;
    let requestInit = init;
    let sentBody = null;
    if (activeController) {
      let body = {};
      try { body = JSON.parse(init.body || "{}"); } catch {}
      if (body.largeFilePlan) {
        const response = await processLargeLisp(body, activeController.signal);
        lastChatResponse = { ok: response.ok, data: await response.clone().json().catch(() => null) };
        return response;
      }
      if (activeEdit?.id) body.editFromMessageId = activeEdit.id;
      if (autoTextFile) {
        body.textFiles = [...(Array.isArray(body.textFiles) ? body.textFiles : []), {
          name: autoTextFile.name,
          text: autoTextFile.text
        }];
        // v3.4.4: lưu đầy đủ nội dung đã dán vào lịch sử (D1) để máy chủ tự khôi phục cho AI ở mọi lượt sau
        if (body.persist !== false && typeof body.historyContent === "string" &&
            !body.historyContent.includes("[Nội dung file " + autoTextFile.name + "]")) {
          body.historyContent += "\n\n[Nội dung file " + autoTextFile.name + "]\n" + autoTextFile.text;
        }
      }
      if (zipTextFilesForCurrentSend.length) {
        body.textFiles = [...(Array.isArray(body.textFiles) ? body.textFiles : []), ...zipTextFilesForCurrentSend];
      }
      if (pinned && pinned.on && pinned.cid === body.conversationId) {
        const have = new Set((Array.isArray(body.textFiles) ? body.textFiles : []).map(f => f.name));
        const extra = pinned.files.filter(f => !have.has(f.name));
        if (extra.length) body.textFiles = [...extra, ...(Array.isArray(body.textFiles) ? body.textFiles : [])];
      }
      {
        // v3.9.12: đang xem bản cũ thì AI vẫn làm việc trên bản MỚI NHẤT (bản cũ chỉ để xem), không lấy nhầm bản đang hiện
        const edNow = (window.CAD_VIEW && window.CAD_VIEW.active && window.CAD_VIEW.active() && window.CAD_VIEW.latest && window.CAD_VIEW.latest() != null) ? window.CAD_VIEW.latest() : $("code").value;
        // Editor trống mà cuộc trò chuyện đã có code: lấy bản mới nhất gửi kèm cho AI (không nạp vào Editor nên không lag)
        let autoLatest = null;
        if (!isRealCode(edNow) && body.conversationId && !body.largeFilePlan) {
          try {
            const vs = (window.CAD_VER && window.CAD_VER.list()) || [];
            if (vs.length) { const v = vs[vs.length - 1]; autoLatest = { name: v.name, code: await window.CAD_VER.code(v) }; }
            else if (window.CAD_REBUILD && Array.isArray(localMessages) && localMessages.length) {
              const r = await window.CAD_REBUILD(localMessages.length - 1);
              if (r && r.code && isRealCode(r.code)) autoLatest = { name: r.name || "code.lsp", code: r.code };
            }
          } catch {}
          if (autoLatest && !isRealCode(autoLatest.code)) autoLatest = null;
        }
        const dec = decideAuto(body.message || "", autoLatest ? autoLatest.code : edNow, Array.isArray(body.textFiles) ? body.textFiles : []);
        body.mode = dec.mode;
        window.CAD_MODE = dec.mode === "code" ? "code" : "explain";
        window.CAD_LAST_MODE = dec.mode;
        body.persist = true;
        try { if (window.CAD_GET_RULES) body.lispRules = window.CAD_GET_RULES(); } catch {}
        if (!dec.sendEditor) body.editorCode = "";
        else if (!body.editorCode && isRealCode(edNow) && !body.largeFilePlan) body.editorCode = edNow;
        else if ((!body.editorCode || !isRealCode(body.editorCode)) && autoLatest) {
          body.editorCode = autoLatest.code;
          try { window.CAD_LISP_FILES && window.CAD_LISP_FILES.set(autoLatest.name, autoLatest.code); window.CAD_CODE_NAME = autoLatest.name; } catch {}
          try { toast("📎 Tự gửi kèm bản code mới nhất của cuộc trò chuyện (" + autoLatest.name + ") cho AI."); } catch {}
        }
      }
      sentBody = body;
      requestInit = { ...init, body: JSON.stringify(body), signal: activeController.signal };
    }
    const response = (BG && sentBody) ? await runBackgroundChat(sentBody, activeController.signal) : await originalFetch(input, requestInit);
    lastChatResponse = { ok: response.ok, data: await response.clone().json().catch(() => null) };
    if (response.ok && sentBody) updatePinnedAfterSend(sentBody);
    return response;
  };

  const sendButton = $("send");
  const originalSend = sendButton.onclick;
  const progressStages = [
    "Đang đọc yêu cầu và ngữ cảnh hội thoại…",
    "Đang xác định chức năng và các ràng buộc AutoLISP…",
    "Đang kiểm tra phương án và chuẩn bị câu trả lời…"
  ];
  stopButton.onclick = () => {
    if (!activeController) return;
    stopRequested = true;
    stopButton.disabled = true;
    activeController.abort("Đã dừng theo yêu cầu.");
  };

  sendButton.onclick = async function (event) {
    if (!originalSend) return;
    if (activeEdit?.id && !$("persist").checked) {
      toast("Để sửa tin nhắn đã lưu, hãy bật Lưu nội dung chat vào lịch sử.");
      return;
    }
    if (autoTextFile?.sent) {
      URL.revokeObjectURL(autoTextFile.url);
      autoTextFile = null;
      showAutoTextFile();
    }
    zipTextFilesForCurrentSend = [];
    const typed = $("prompt").value.trim();
    if (!autoTextFile && !activeEdit && typed.length >= autoTextThreshold) {
      if (typed.length > autoTextMaxChars) {
        toast("Nội dung dán quá dài để đóng gói tự động (tối đa " +
          autoTextMaxChars.toLocaleString("vi-VN") + " ký tự). Hãy chia thành nhiều phần.");
        return;
      }
      const name = "Noi_dung_chat_dai.txt";
      const url = URL.createObjectURL(new Blob([typed], { type: "text/plain;charset=utf-8" }));
      autoTextFile = { name, text: typed, original: typed, url };
      $("prompt").value = 'Hãy đọc kỹ tệp "' + name + '" đính kèm và thực hiện đầy đủ yêu cầu trong đó. (Tệp được gửi riêng tới AI; khi bật Lưu nội dung chat, nội dung đầy đủ được lưu vào lịch sử để AI nhớ ở các lượt sau, kể cả khi mở máy khác.)';
      showAutoTextFile();
    }
    const canSend = $("prompt").value.trim() || ATT.length || autoTextFile;
    if (!canSend) return originalSend.call(this, event);
    const hasSourceFiles = ATT.some(item => item.sourceFile instanceof Blob);
    if (hasSourceFiles && $("persist").checked) {
      if (!dropboxConnected) {
        toast('Hãy kết nối thư mục "Lich su" trong Dropbox trước khi gửi tệp cần lưu.');
        return;
      }
    }

    const largeLispFiles = ATT.filter(item => item.kind === "text" && item.isLisp && item.text.length > 120000);
    window.CAD_LARGE_FILE_PLAN = null;
    if (largeLispFiles.length) {
      const source = largeLispFiles[0].text;
      const fileName = largeLispFiles[0].name;
      const textAtts = ATT.filter(item => item.kind === "text");
      const totalChars = textAtts.reduce((n, item) => n + item.text.length, 0);
      const wholeTokens = Math.ceil(totalChars / 3.5);
      let chunks = null, chunkReason = "";
      if (largeLispFiles.length !== 1 || textAtts.some(item => item !== largeLispFiles[0])) {
        chunkReason = "Chia từng phần chỉ nhận một file .lsp/.mnl, không kèm tệp văn bản khác.";
      } else if (ATT.some(item => item.kind === "image" || item.useMedia)) {
        chunkReason = "Chia từng phần không dùng khi có ảnh đính kèm (ảnh sẽ lặp ở mọi phần).";
      } else {
        try {
          chunks = splitLispSource(source);
          if (chunks.length < 2) { chunks = null; chunkReason = "Không thể chia file này thành nhiều hàm/form an toàn."; }
        } catch (error) { chunkReason = error.message; }
      }
      const symbols = [...new Set([...source.matchAll(/\(\s*defun(?:-q)?\s+([^\s()]+)/gi)].map(match => match[1]))].slice(0, 250);
      const symbolList = symbols.length ? symbols.join(", ") : "(không nhận diện được tên defun)";
      const chunkIn = chunks ? Math.ceil((source.length + chunks.length * (typed.length + symbolList.length + 900)) / 3.5) : 0;
      const chunkOut = chunks ? Math.ceil(source.length / 3.5) : 0;
      const bigInfo = {
        fileName, chars: source.length, tokens: wholeTokens,
        wholeOk: wholeTokens <= 250000,
        chunkCount: chunks ? chunks.length : 0, chunkIn, chunkOut, chunkReason
      };
      // Tự chọn: mặc định gửi nguyên file (AI hiểu toàn bộ, trả về đoạn sửa, web tự ghép).
      // Chỉ chia phần khi file quá lớn không gửi nguyên được. Muốn hỏi lại mỗi lần: localStorage.askBigFile = "1"
      let mode = null;
      if (localStorage.getItem("askBigFile") === "1") mode = await chooseLargeLispMode(bigInfo);
      else if (bigInfo.wholeOk) { mode = "whole"; toast("📖 File lớn " + fileName + ": tự gửi nguyên file (≈ " + wholeTokens.toLocaleString("vi-VN") + " tokens)."); }
      else if (bigInfo.chunkCount > 1) { mode = "chunks"; toast("🧩 File quá lớn để gửi một lần: tự chia " + bigInfo.chunkCount + " phần rồi ghép lại."); }
      else mode = await chooseLargeLispMode(bigInfo);
      if (!mode) { toast("Đã hủy gửi file lớn. Tệp vẫn được giữ nguyên trong khung đính kèm."); return; }
      if (mode === "chunks") {
        const instruction = typed || "Hãy đọc, kiểm tra và giữ nguyên code AutoLISP; chỉ sửa lỗi nếu thấy rõ.";
        window.CAD_LARGE_FILE_PLAN = {
          fileName,
          chunks,
          symbolList,
          sourceChars: source.length,
          confirmed: true,
          historyContent: instruction + "\n\n[Tệp " + fileName + " sẽ được xử lý thành " + chunks.length + " phần.]",
          confirmText: ""
        };
      }
    }

    const oldMessages = activeEdit?.id ? localMessages.map(message => ({ ...message })) : null;
    const oldVisible = activeEdit ? visibleMessages.map(message => ({ ...message })) : null;
    const oldNodes = activeEdit ? [...$("messages").childNodes].map(node => node.cloneNode(true)) : null;
    if (activeEdit?.id) localMessages = localMessages.slice(0, activeEdit.index);
    if (activeEdit) {
      [...$("messages").querySelectorAll(".bubble:not(.pending)")].forEach(element => {
        if (Number(element.dataset.cadIndex) >= activeEdit.index) element.remove();
      });
      visibleMessages = visibleMessages.slice(0, activeEdit.index);
      visibleIndex = activeEdit.index;
    }

    activeController = new AbortController();
    const responseAttachments = ATT.slice();
    zipTextFilesForCurrentSend = responseAttachments
      .filter(item => item.zipEntry && typeof item.contentForAI === "string")
      .map(item => ({ name: item.name, text: item.contentForAI }));
    saveFilesForCurrentSend = filesForDropbox(responseAttachments, null);
    if (autoTextFile && !autoTextFile.sent) {
      saveFilesForCurrentSend.push({
        messageId: null,
        name: autoTextFile.name,
        relativePath: autoTextFile.name,
        savedName: safeFileName(autoTextFile.name),
        blob: new Blob([autoTextFile.text], { type: "text/plain;charset=utf-8" })
      });
    }
    stopRequested = false;
    lastChatResponse = null;
    sendStartedAt = Date.now();
    stopButton.disabled = false;
    stopButton.hidden = false;
    analysisStatus.hidden = true;
    let stage = 0;
    analysisStatus.textContent = "Tiến độ xử lý: " + progressStages[stage];
    const progressTimer = setInterval(() => {
    if (chunkTaskActive) return;
    stage = (stage + 1) % progressStages.length;
      analysisStatus.textContent = "Tiến độ xử lý: " + progressStages[stage];
    }, 3500);

    try {
      await originalSend.call(this, event);
      if (lastChatResponse?.ok) {
        if (typeof lastChatResponse.data?.chunkedCode === "string") {
          $("code").value = lastChatResponse.data.chunkedCode;
          $("code").dispatchEvent(new Event("input"));
          toast("Đã ghép " + lastChatResponse.data.chunkCount +
            " phần vào Code Editor. Bấm “Tải .LSP” để lưu file hoàn chỉnh.");
        }
        const ids = lastChatResponse.data?.messages;
        if (ids?.user_id && localMessages.length >= 2) {
          localMessages[localMessages.length - 2].id = ids.user_id;
          localMessages[localMessages.length - 1].id = ids.assistant_id;
        }
        const bubbles = $("messages").querySelectorAll(".bubble:not(.pending)");
        if (ids?.user_id && bubbles.length >= 2) {
          bubbles[bubbles.length - 2].dataset.cadMessageId = ids.user_id;
          bubbles[bubbles.length - 1].dataset.cadMessageId = ids.assistant_id;
          const userIndex = Number(bubbles[bubbles.length - 2].dataset.cadIndex);
          if (visibleMessages[userIndex]) visibleMessages[userIndex].id = ids.user_id;
        }
        if (activeEdit) clearEdit();
        if (window.CAD_REPLY) clearReply();
        notifyDone("CAD AI đã trả lời xong.", (Date.now() - sendStartedAt) / 1000);
        if (autoTextFile) {
          autoTextFile.sent = true;
          showAutoTextFile();
        }
        if (dropboxConnected && lastChatResponse.data?.persisted) {
          try {
            const ids = lastChatResponse.data?.messages;
            const saved = await syncConversationToDropbox(currentId, filesForDropbox(responseAttachments, ids)
              .concat(saveFilesForCurrentSend.filter(file => file.name === "Noi_dung_chat_dai.txt")), ids);
            if (saved?.saved) toast("Đã sao lưu hội thoại và tệp đính kèm vào Dropbox.");
          } catch (error) {
            toast("Tin nhắn đã gửi nhưng chưa sao lưu được vào Dropbox: " + error.message);
          }
        }
      } else if (activeEdit) {
        if (oldMessages) localMessages = oldMessages;
        visibleMessages = oldVisible || [];
        visibleIndex = visibleMessages.length;
        if (oldNodes) $("messages").replaceChildren(...oldNodes);
      }
    } finally {
      window.CAD_LARGE_FILE_PLAN = null;
      chunkTaskActive = false;
      clearInterval(progressTimer);
      activeController = null;
      stopButton.hidden = true;
      stopButton.disabled = false;
      analysisStatus.hidden = true;
      if (stopRequested && activeEdit && oldMessages) localMessages = oldMessages;
      stopRequested = false;
      showAutoTextFile();
      zipTextFilesForCurrentSend = [];
      saveFilesForCurrentSend = [];
    }
  };

  const originalToast = toast;
  // ---- Nhật ký lỗi: báo lỗi nằm lâu hơn (chạm để tắt) và lưu lại để xem/copy sau ----
  const ERR_RX = /lỗi|nhà cung cấp|error|invalid|hạn mức|hết số dư|quota|rate limit|timeout|hết thời gian|unauthorized|401|403|404|429|5\d\d\b|không hợp lệ|thất bại|failed/i;
  function logErr(msg) {
    try {
      const arr = JSON.parse(localStorage.getItem("errLog") || "[]");
      arr.unshift({ t: new Date().toLocaleString("vi-VN"), m: String(msg).slice(0, 1500), p: ($("provider") || {}).value || "", md: ($("model") || {}).value || "" });
      localStorage.setItem("errLog", JSON.stringify(arr.slice(0, 40)));
    } catch {}
  }
  toast = message => {
    if (stopRequested && /abort|cancel|dừng/i.test(String(message))) {
      return originalToast("Đã dừng phản hồi.");
    }
    try { const t0 = $("toast"); t0.onclick = null; for (const k of ["cursor","fontSize","lineHeight","padding","maxWidth","bottom","left","right","transform","textAlign","opacity"]) t0.style[k] = ""; t0.title = ""; } catch {}
    const r = originalToast(message);
    if (ERR_RX.test(String(message)) && !/^✓/.test(String(message))) {
      logErr(message);
      try {
        const el = $("toast");
        clearTimeout(toastT);
        const full = String(message).replace(/\s+/g, " ");
        el.textContent = "⚠ " + (full.length > 110 ? full.slice(0, 110) + "…" : full) + "  ✕";
        el.title = full;
        Object.assign(el.style, { display: "block", cursor: "pointer", fontSize: "12px", lineHeight: "1.35", padding: "6px 12px", maxWidth: "min(92vw,460px)", bottom: "8px", left: "auto", right: "8px", transform: "none", textAlign: "left", opacity: ".95" });
        el.onclick = () => { el.style.display = "none"; el.onclick = null; };
        toastT = setTimeout(() => { el.style.display = "none"; el.onclick = null; }, 15000);
      } catch {}
    }
    return r;
  };
  const errBtn = document.createElement("button");
  errBtn.type = "button"; errBtn.className = "limbtn"; errBtn.textContent = "📋 Lỗi gần đây";
  errBtn.onclick = () => {
    let arr = []; try { arr = JSON.parse(localStorage.getItem("errLog") || "[]"); } catch {}
    const text = arr.length ? arr.map(e => "[" + e.t + "] " + e.p + "/" + e.md + "\n" + e.m).join("\n\n") : "Chưa có lỗi nào được ghi lại.";
    const ov = document.createElement("div");
    ov.className = "modal";
    ov.innerHTML = '<div class="mbox"><h3>Lỗi gần đây</h3><div class="setbody"><textarea readonly style="width:100%;height:50vh;font:12px/1.5 Consolas,monospace"></textarea></div><div class="mact"><button class="ecl">Xóa nhật ký</button><button class="ecp">Sao chép</button><button class="ecx">Đóng</button></div></div>';
    ov.querySelector("textarea").value = text;
    ov.querySelector(".ecx").onclick = () => ov.remove();
    ov.querySelector(".ecl").onclick = () => { try { localStorage.removeItem("errLog"); } catch {} ov.querySelector("textarea").value = "Đã xóa."; };
    ov.querySelector(".ecp").onclick = () => { try { navigator.clipboard.writeText(ov.querySelector("textarea").value); } catch { ov.querySelector("textarea").select(); document.execCommand("copy"); } };
    document.body.append(ov);
  };
  (document.querySelector(".setbody") || document.body).append(errBtn);

  // ---- Ô nhập tự giãn khi gõ hoặc đính kèm tệp ----
  const promptBox = $("prompt");
  promptBox.style.resize = "none";
  function autosizePrompt() {
    const hasAtt = Array.isArray(ATT) && ATT.length > 0;
    const minH = hasAtt ? 130 : 76;
    const maxH = Math.max(160, Math.floor(window.innerHeight * 0.45));
    promptBox.style.height = "auto";
    const need = promptBox.scrollHeight + 2;
    promptBox.style.height = Math.min(Math.max(need, minH), maxH) + "px";
    promptBox.style.overflowY = need > maxH ? "auto" : "hidden";
  }
  promptBox.addEventListener("input", autosizePrompt);
  let lastPromptState = "";
  setInterval(() => {
    const state = promptBox.value.length + ":" + (Array.isArray(ATT) ? ATT.length : 0) + ":" + window.innerHeight;
    if (state !== lastPromptState) { lastPromptState = state; autosizePrompt(); }
  }, 250);
  autosizePrompt();

  // ---- Trả lời một đoạn đã chọn trong cuộc trò chuyện ----
  const replyFab = document.createElement("button");
  replyFab.type = "button";
  replyFab.className = "reply-fab";
  replyFab.textContent = "↩ Trả lời";
  replyFab.hidden = true;
  document.body.append(replyFab);
  const replyBar = document.createElement("div");
  replyBar.className = "reply-bar";
  replyBar.hidden = true;
  $("prompt").before(replyBar);
  window.CAD_REPLY = "";
  let fabText = "", fabTimer = null;
  function renderReplyBar() {
    replyBar.replaceChildren();
    if (!window.CAD_REPLY) { replyBar.hidden = true; return; }
    const text = document.createElement("span");
    const preview = window.CAD_REPLY.length > 220 ? window.CAD_REPLY.slice(0, 220) + "…" : window.CAD_REPLY;
    text.textContent = "↩ Đang trả lời đoạn: “" + preview + "”";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "✕ Bỏ";
    remove.onclick = clearReply;
    replyBar.append(text, remove);
    replyBar.hidden = false;
  }
  function clearReply() {
    window.CAD_REPLY = "";
    renderReplyBar();
  }
  function selectedInMessages() {
    const selection = window.getSelection && window.getSelection();
    if (!selection || selection.isCollapsed || !selection.rangeCount) return null;
    const range = selection.getRangeAt(0);
    if (!$("messages").contains(range.commonAncestorContainer)) return null;
    const text = selection.toString().replace(/[ \t]+\n/g, "\n").trim();
    if (text.length < 2) return null;
    return { text, rect: range.getBoundingClientRect() };
  }
  function updateReplyFab() {
    const info = selectedInMessages();
    if (!info) { replyFab.hidden = true; return; }
    fabText = info.text.slice(0, 1500);
    replyFab.hidden = false;
    const width = replyFab.offsetWidth || 90;
    const touch = (window.matchMedia && matchMedia("(pointer:coarse)").matches) || navigator.maxTouchPoints > 0 || "ontouchstart" in window;
    if (touch) {
      // v3.9.8: điện thoại — đặt nút cố định phía trên ô nhập, không che đoạn đang chọn hay menu Sao chép của iPhone
      const comp = document.querySelector(".composer");
      const bottom = comp ? Math.max(8, window.innerHeight - comp.getBoundingClientRect().top + 10) : 90;
      replyFab.style.top = "auto"; replyFab.style.bottom = bottom + "px";
      replyFab.style.left = Math.max(8, (window.innerWidth - width) / 2) + "px";
      return;
    }
    replyFab.style.bottom = "auto";
    let top = info.rect.top - 40;
    if (top < 8) top = info.rect.bottom + 12;
    top = Math.max(8, Math.min(top, window.innerHeight - 46));
    replyFab.style.top = top + "px";
    replyFab.style.left = Math.max(8, Math.min(info.rect.left, window.innerWidth - width - 8)) + "px";
  }
  document.addEventListener("selectionchange", () => {
    clearTimeout(fabTimer);
    fabTimer = setTimeout(updateReplyFab, 120);
  });
  replyFab.addEventListener("mousedown", event => event.preventDefault());
  // v3.9.8: iPhone — chặn touchstart làm mất sự kiện click → xử lý ngay khi chạm (trước khi iOS bỏ vùng chọn)
  let fabDone = 0;
  const doReply = () => {
    if (!fabText || Date.now() - fabDone < 600) return;
    fabDone = Date.now();
    window.CAD_REPLY = fabText;
    renderReplyBar();
    replyFab.hidden = true;
    try { window.getSelection().removeAllRanges(); } catch {}
    promptBox.focus();
    toast("Đã chọn đoạn để trả lời. Hãy gõ câu hỏi của bạn về đoạn này.");
  };
  replyFab.addEventListener("pointerdown", event => { if (event.pointerType !== "mouse") { event.preventDefault(); doReply(); } });
  replyFab.addEventListener("touchend", event => { event.preventDefault(); doReply(); }, { passive: false });
  replyFab.addEventListener("click", doReply);

  // ---- Thông báo khi trả lời xong ----
  let sendStartedAt = Date.now();
  const baseTitle = document.title;
  let notifyOn = (() => { try { return localStorage.getItem("notifyDone") !== "off"; } catch { return true; } })();
  let audioCtx = null;
  function primeAudio() {
    try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === "suspended") audioCtx.resume(); } catch {}
  }
  function beep() {
    if (!audioCtx) return;
    try {
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = "sine"; osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.35);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + 0.4);
    } catch {}
  }
  function notifyDone(text, seconds) {
    if (!notifyOn) return;
    const away = document.hidden || !document.hasFocus();
    toast("✓ " + text);
    if (away || seconds >= 8) beep();
    if (away) {
      document.title = "✓ Đã trả lời — " + baseTitle;
      try {
        if (window.Notification && Notification.permission === "granted")
          new Notification("CAD AI", { body: text, tag: "cad-ai-done", icon: "/icon-192.png" });
      } catch {}
    }
  }
  const restoreTitle = () => { if (document.title !== baseTitle && !document.hidden) document.title = baseTitle; };
  document.addEventListener("visibilitychange", restoreTitle);
  window.addEventListener("focus", restoreTitle);
  $("send").addEventListener("click", primeAudio, true);
  const notifyBtn = document.createElement("button");
  notifyBtn.type = "button";
  notifyBtn.className = "limbtn";
  const paintNotify = () => { notifyBtn.textContent = notifyOn ? "🔔 Báo khi xong: Bật" : "🔕 Báo khi xong: Tắt"; };
  notifyBtn.title = "Báo bằng âm thanh/thông báo khi AI trả lời xong (kể cả khi bạn đang ở tab hoặc ứng dụng khác). Nút nằm trong mục ⚙ Cài đặt ở khung trái.";
  notifyBtn.onclick = async () => {
    notifyOn = !notifyOn;
    try { localStorage.setItem("notifyDone", notifyOn ? "on" : "off"); } catch {}
    paintNotify();
    if (notifyOn) {
      primeAudio();
      try { if (window.Notification && Notification.permission === "default") await Notification.requestPermission(); } catch {}
      beep();
    }
  };
  paintNotify();
  (document.querySelector(".setbody") || modeBar).append(notifyBtn);

  // ---- Xem trước ảnh (phóng to) ----
  function openLightbox(src, caption) {
    const overlay = document.createElement("div");
    overlay.className = "lb-overlay";
    const img = document.createElement("img");
    img.src = src; img.alt = caption || "Ảnh";
    const x = document.createElement("button");
    x.type = "button"; x.className = "lb-x"; x.textContent = "✕ Đóng";
    const cap = document.createElement("div");
    cap.className = "lb-cap"; cap.textContent = caption || "Đây là ảnh đúng như đã gửi cho AI";
    const close = () => { document.removeEventListener("keydown", onKey, true); overlay.remove(); };
    const onKey = event => { if (event.key === "Escape") { event.stopPropagation(); close(); } };
    overlay.addEventListener("click", close);
    document.addEventListener("keydown", onKey, true);
    overlay.append(img, x, cap);
    document.body.append(overlay);
  }
  document.addEventListener("click", event => {
    const img = event.target && event.target.closest ? event.target.closest(".thumbs img, img.zoomable") : null;
    if (!img || !img.src) return;
    event.preventDefault();
    event.stopPropagation();
    openLightbox(img.src, img.closest(".thumbs") ? "Ảnh đã gửi cho AI (bấm bất kỳ đâu để đóng)" : "Ảnh sẽ được gửi (bấm bất kỳ đâu để đóng)");
  }, true);

  // ---- Xử lý nền trên máy chủ: đóng trang, tắt màn hình hay mất mạng vẫn có kết quả ----
  let BG = false;
  const bgNote = document.createElement("div");
  bgNote.className = "bg-note";
  bgNote.setAttribute("role", "status");
  $("prompt").before(bgNote);
  const setBgNote = text => { bgNote.textContent = text || ""; bgNote.classList.toggle("on", !!text); };
  const activeJobIds = new Set();
  const seenJobs = () => { try { return new Set(JSON.parse(localStorage.getItem("seenJobs") || "[]")); } catch { return new Set(); } };
  const markSeen = jobId => {
    const set = seenJobs(); set.add(jobId);
    try { localStorage.setItem("seenJobs", JSON.stringify([...set].slice(-60))); } catch {}
  };
  const ackJob = jobId => { markSeen(jobId); originalFetch("/api/jobs/" + jobId + "/ack", { method: "POST" }).catch(() => {}); };
  const cancelJob = jobId => originalFetch("/api/jobs/" + jobId + "/cancel", { method: "POST", keepalive: true }).catch(() => {});
  const jsonResponse = (obj, status) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8" } });
  function sleepWake(signal, ms) {
    return new Promise(resolve => {
      const events = [[document, "visibilitychange"], [window, "online"], [window, "focus"]];
      const done = () => {
        clearTimeout(timer);
        for (const [target, name] of events) target.removeEventListener(name, done);
        if (signal) signal.removeEventListener("abort", done);
        resolve();
      };
      const timer = setTimeout(done, ms);
      for (const [target, name] of events) target.addEventListener(name, done);
      if (signal) signal.addEventListener("abort", done);
    });
  }
  fetch("/api/health").then(r => r.json()).then(d => { BG = !!d.jobs_enabled; }).catch(() => {});

  async function runBackgroundChat(body, signal) {
    const sendBody = { ...body, background: true, requestId: crypto.randomUUID() };
    let start = null;
    for (let attempt = 0; ; attempt++) {
      try {
        const r = await originalFetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(sendBody), signal });
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.jobId) return jsonResponse(d, r.status);
        start = d;
        break;
      } catch (error) {
        if (signal.aborted) throw error;
        if (attempt >= 6) throw new Error("Không gửi được yêu cầu: mất kết nối mạng.");
        setBgNote("Mất kết nối — đang thử gửi lại…");
        await sleepWake(signal, 1500 * (attempt + 1));
      }
    }
    setBgNote("");
    const jobId = start.jobId;
    activeJobIds.add(jobId);
    const onAbort = () => cancelJob(jobId);
    signal.addEventListener("abort", onAbort, { once: true });
    const queuedAt = Date.now();
    let fails = 0, delay = 1200;
    try {
      while (true) {
        if (signal.aborted) throw new DOMException("Đã dừng.", "AbortError");
        let d;
        try {
          const r = await originalFetch("/api/jobs/" + jobId, { signal });
          d = await r.json();
          if (!r.ok) throw new Error(d.error || ("HTTP " + r.status));
          fails = 0;
          setBgNote("");
        } catch (error) {
          if (signal.aborted) throw error;
          fails++;
          setBgNote("Mất kết nối — AI vẫn đang xử lý trên máy chủ, đang thử lại…");
          await sleepWake(signal, Math.min(5000, 1000 * fails));
          continue;
        }
        if (d.status === "done") {
          setTimeout(() => ackJob(jobId), 2000);
          return jsonResponse(d.result || { error: "Kết quả trống." }, d.result ? 200 : 500);
        }
        if (d.status === "error") { ackJob(jobId); return jsonResponse({ error: d.error || "Lỗi xử lý." }, 502); }
        if (d.status === "canceled") { ackJob(jobId); throw new DOMException("Đã dừng.", "AbortError"); }
        if (d.status === "queued" && Date.now() - queuedAt > 45000) {
          await cancelJob(jobId);
          ackJob(jobId);
          BG = false;
          toast("Hàng đợi nền chưa chạy — tạm dùng chế độ thường (cần giữ trang mở).");
          return await originalFetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, background: false }), signal });
        }
        await sleepWake(signal, delay);
        delay = Math.min(3000, delay + 300);
      }
    } finally {
      signal.removeEventListener("abort", onAbort);
      activeJobIds.delete(jobId);
      setBgNote("");
    }
  }

  function showResultModal(title, reply) {
    const overlay = document.createElement("div");
    overlay.className = "result-modal";
    const box = document.createElement("div");
    box.className = "rm-box";
    const head = document.createElement("div");
    head.style.fontWeight = "700";
    head.textContent = "Kết quả khi bạn vắng mặt: " + title;
    const pre = document.createElement("pre");
    pre.textContent = reply;
    const row = document.createElement("div");
    row.style.cssText = "display:flex;gap:8px;justify-content:flex-end";
    const copy = document.createElement("button");
    copy.type = "button"; copy.textContent = "Sao chép";
    copy.onclick = async () => { try { await navigator.clipboard.writeText(reply); toast("Đã sao chép"); } catch {} };
    const close = document.createElement("button");
    close.type = "button"; close.className = "primary"; close.textContent = "Đã xem, đóng";
    close.onclick = () => overlay.remove();
    row.append(copy, close);
    box.append(head, pre, row);
    overlay.append(box);
    document.body.append(overlay);
  }
  async function deliverFinished(job) {
    let full = job;
    try { full = await (await originalFetch("/api/jobs/" + job.id)).json(); } catch {}
    if (full.status === "done") {
      if (full.persist) {
        toast("✓ Có câu trả lời mới trong “" + (full.title || "cuộc trò chuyện") + "”");
        try { if (full.conversation_id && full.conversation_id === currentId) await openChat(currentId); else await loadHistory(); } catch {}
      } else if (full.result && full.result.reply) {
        showResultModal(full.title || "yêu cầu", full.result.reply);
      }
      notifyDone("CAD AI đã có kết quả cho “" + (full.title || "yêu cầu") + "”.", 99);
    } else if (full.status === "error") {
      toast("Yêu cầu “" + (full.title || "") + "” bị lỗi: " + (full.error || "không rõ"));
    }
    ackJob(job.id);
  }
  const watchingJobs = new Set();
  async function watchRecovered(job) {
    if (watchingJobs.has(job.id)) return;
    watchingJobs.add(job.id);
    try {
      while (true) {
        setBgNote("⏳ Đang xử lý nền trên máy chủ: " + (job.title || "yêu cầu trước đó") + "…");
        await sleepWake(null, 3000);
        let d;
        try { d = await (await originalFetch("/api/jobs/" + job.id)).json(); } catch { continue; }
        if (d.status === "queued" || d.status === "running") continue;
        await deliverFinished(d);
        return;
      }
    } finally { watchingJobs.delete(job.id); if (!watchingJobs.size) setBgNote(""); }
  }
  async function recoverJobs() {
    let jobs = [];
    try { jobs = (await (await originalFetch("/api/jobs/open")).json()).jobs || []; } catch { return; }
    const seen = seenJobs();
    for (const job of jobs) {
      if (activeJobIds.has(job.id) || watchingJobs.has(job.id)) continue;
      if (seen.has(job.id)) { ackJob(job.id); continue; }
      if (job.status === "queued" || job.status === "running") watchRecovered(job);
      else if (job.status === "canceled") ackJob(job.id);
      else deliverFinished(job);
    }
  }
  setTimeout(recoverJobs, 1200);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(recoverJobs, 400); });

  const version = document.querySelector(".brand small");
  if (version) { try { version.textContent = "v" + UI_VER; } catch { version.textContent = "v3.5.2"; } }
})();

/* ===== v3.4.9: Quy tắc LISP riêng + tự kiểm tra code AutoLISP (chạy trên máy, không tốn token) ===== */
(() => {
  const $ = id => document.getElementById(id);
  const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

  // ---------- 1. Quy tắc LISP của tôi ----------
  const DEFAULT_RULES = [
    "- Giữ nguyên tên lệnh (c:...) và hành vi của các lệnh cũ, chỉ sửa đúng phần được yêu cầu.",
    "- Mỗi lệnh c:... phải có *error* riêng: khôi phục OSMODE, CMDECHO, ORTHOMODE, CLAYER và *error* cũ; Esc không được làm hỏng biến hệ thống.",
    "- Khai báo biến cục bộ sau dấu / trong defun; biến dùng chung đặt tên dạng *ten*.",
    "- Không gọi hàm chưa có trong file (trừ hàm AutoLISP/Visual LISP chuẩn); hàm vla-/vlax- thì đảm bảo có (vl-load-com).",
    "- Trong *error* dùng command-s, không dùng command.",
    "- Kiểm tra nil trước khi dùng kết quả của getpoint, entsel, ssget, tblsearch.",
    "- Chuỗi nhắc trên dòng lệnh viết tiếng Việt không dấu.",
    "- Kết thúc mỗi lệnh c:... bằng (princ).",
    "- Đơn vị bản vẽ là mm."
  ].join("\n");
  window.CAD_DEFAULT_RULES = DEFAULT_RULES;
  window.CAD_GET_RULES = () => { const v = ls.get("lispRules"); return v == null ? DEFAULT_RULES : v; };

  function openRules() {
    const ov = document.createElement("div");
    ov.className = "modal";
    ov.innerHTML = '<div class="mbox"><h3>Quy tắc LISP của tôi</h3><div class="setbody"><p style="margin:0 0 8px;opacity:.8;font-size:13px">AI luôn làm theo các dòng này khi viết hoặc sửa code. Mỗi quy tắc một dòng. Phần này được cache nên gần như không tốn thêm token.</p><textarea style="width:100%;height:46vh;font:13px/1.5 Consolas,monospace"></textarea></div><div class="mact"><button class="rdef">Về mặc định</button><button class="roff">Tắt hết</button><button class="primary rsave">Lưu</button><button class="rx">Đóng</button></div></div>';
    const ta = ov.querySelector("textarea");
    ta.value = window.CAD_GET_RULES();
    ov.querySelector(".rdef").onclick = () => { ta.value = DEFAULT_RULES; };
    ov.querySelector(".roff").onclick = () => { ta.value = ""; };
    ov.querySelector(".rsave").onclick = () => { ls.set("lispRules", ta.value.trim()); ov.remove(); try { toast("Đã lưu quy tắc LISP."); } catch {} };
    ov.querySelector(".rx").onclick = () => ov.remove();
    document.body.append(ov);
  }
  const rb = document.createElement("button");
  rb.type = "button"; rb.className = "limbtn"; rb.textContent = "📐 Quy tắc LISP của tôi";
  rb.onclick = openRules;
  (document.querySelector(".setbody") || document.body).append(rb);

  // ---------- 2. Bộ kiểm tra AutoLISP ----------
  const BUILTIN = new Set(("abs acad_colordlg acad_strlsort action_tile add_list alert alloc and angle angtof angtos append apply arx arxload arxunload ascii assoc atan atof atoi atom atoms-family autoarxload autoload boole boundp caaaar caaadr caaar caadar caaddr caadr caar cadaar cadadr cadar caddar cadddr caddr cadr car cdaaar cdaadr cdaar cdadar cdaddr cdadr cdar cddaar cddadr cddar cdddar cddddr cdddr cddr cdr chr client_data_tile close command command-s cond cons cos cvunit defun defun-q defun-q-list-ref defun-q-list-set dictadd dictnext dictremove dictrename dictsearch dimx_tile dimy_tile distance distof done_dialog end_image end_list entdel entget entlast entmake entmakex entmod entnext entsel entupd eq equal eval exit exp expand expt fill_image findfile findtrustedfile fix float foreach function gc gcd get_attr get_tile getangle getcfg getcname getcorner getdist getenv getfiled getint getkword getorient getpoint getpropertyvalue getreal getstring getvar graphscr grclear grdraw grread grtext grvecs handent help if initdget initget inters itoa lambda last layoutlist length list listp load load_dialog log logand logior lsh mapcar max mem member menucmd menugroup min minusp mode_tile namedobjdict nentsel nentselp new_dialog not nth null numberp open or osnap polar prin1 princ print progn prompt quit quote read read-char read-line redraw regapp rem repeat reverse rtos set set_tile setcfg setenv setfunhelp setpropertyvalue setq setvar setview sin slide_image snvalid sqrt ssadd ssdel ssget ssgetfirst sslength ssmemb ssname ssnamex sssetfirst start_dialog start_image start_list startapp strcase strcat strlen subst substr tablet tblnext tblobjname tblsearch term_dialog terpri textbox textpage textscr trace trans type unload_dialog untrace vector_image ver vports wcmatch while write-char write-line xdroom xdsize zerop t nil pi 1+ 1- + - * / = /= < > <= >= ~ ispropertyreadonly dumpallproperties acdimenableupdate *push-error-using-command* *push-error-using-stack* *pop-error-mode* *error* layerstate-save layerstate-restore layerstate-getnames vports ssgetfirst").split(/\s+/));
  const KNOWN_PREFIX = /^(vl-|vla-|vlax-|vlr-|acet-|acad_|dos_|_)/i;

  function tokenize(src) {
    const out = []; let i = 0, line = 1; const n = src.length;
    while (i < n) {
      const c = src[i];
      if (c === "\n") { line++; i++; continue; }
      if (/\s/.test(c)) { i++; continue; }
      if (c === ";") {
        if (src[i + 1] === "|") { const e = src.indexOf("|;", i + 2); const end = e < 0 ? n : e + 2; for (let k = i; k < end; k++) if (src[k] === "\n") line++; i = end; }
        else { while (i < n && src[i] !== "\n") i++; }
        continue;
      }
      if (c === '"') { const st = line; i++; while (i < n && src[i] !== '"') { if (src[i] === "\\") i++; else if (src[i] === "\n") line++; i++; } i++; out.push({ t: "str", line: st }); continue; }
      if (c === "(" || c === ")" || c === "'") { out.push({ t: c, line }); i++; continue; }
      let j = i; while (j < n && !/[\s()';"]/.test(src[j])) j++;
      out.push({ t: "sym", v: src.slice(i, j).toLowerCase(), line }); i = j;
    }
    return out;
  }
  function parse(tokens) {
    let p = 0;
    const read = () => {
      const tk = tokens[p++];
      if (!tk) return null;
      if (tk.t === "'") { const x = read(); return { k: "quote", x, line: tk.line }; }
      if (tk.t === "(") { const items = []; while (p < tokens.length && tokens[p].t !== ")") items.push(read()); p++; return { k: "list", items, line: tk.line }; }
      if (tk.t === ")") return { k: "junk", line: tk.line };
      return tk.t === "sym" ? { k: "sym", v: tk.v, line: tk.line } : { k: "atom", line: tk.line };
    };
    const forms = []; while (p < tokens.length) { const f = read(); if (f) forms.push(f); }
    return forms;
  }

  // v3.9.6: tách các (defun ...) nguyên văn để so sánh bản trùng tên
  function rawDefuns(code) {
    const out = []; let i = 0, depth = 0, start = -1, line = 1, sl = 1; const n = code.length;
    while (i < n) {
      const c = code[i];
      if (c === "\n") { line++; i++; continue; }
      if (c === ";") { if (code[i + 1] === "|") { const e = code.indexOf("|;", i + 2); const end = e < 0 ? n : e + 2; for (let k = i; k < end; k++) if (code[k] === "\n") line++; i = end; } else { while (i < n && code[i] !== "\n") i++; } continue; }
      if (c === '"') { i++; while (i < n && code[i] !== '"') { if (code[i] === "\\") i++; else if (code[i] === "\n") line++; i++; } i++; continue; }
      if (c === "(") { if (depth === 0) { start = i; sl = line; } depth++; }
      else if (c === ")") { depth--; if (depth === 0 && start >= 0) { const t = code.slice(start, i + 1); const m = /^\(\s*defun(?:-q)?\s+([^\s()]+)/i.exec(t); if (m) out.push({ name: m[1].toLowerCase(), text: t.replace(/;[^\n]*/g, "").replace(/\s+/g, " ").trim(), line: sl }); start = -1; } if (depth < 0) depth = 0; }
      i++;
    }
    return out;
  }
  function lint(code) {
    const issues = [];
    const add = (lv, line, msg, verdict, why) => issues.push({ lv, line, msg, verdict, why });
    // Ngoặc
    try {
      if (typeof checkParens === "function") {
        const r = checkParens(code);
        const extra = Math.max(0, r.extraClose || 0), miss = Math.max(0, r.depth || 0);
        if (r.unclosedString) add("err", 0, "Có chuỗi \" chưa đóng.");
        if (miss || extra) {
          add("err", r.line || 0, miss ? "Thiếu " + miss + " dấu ) — bấm vào ô kiểm tra ngoặc ở dưới Editor để tự cân bằng." : (extra ? "Thừa " + extra + " dấu ) — bấm vào ô kiểm tra ngoặc ở dưới Editor để tự cân bằng." : "Ngoặc không cân bằng."));
        }
      }
    } catch {}
    let forms; try { forms = parse(tokenize(code)); } catch { return issues; }
    const defs = new Map(), dup = [];
    const calls = [];
    const funcs = [];
    const walk = (node, ctx) => {
      if (!node) return;
      if (node.k === "quote") { const x = node.x; if (x && x.k === "list" && x.items[0] && x.items[0].k === "sym" && x.items[0].v === "lambda") walk(x, ctx); return; }
      if (node.k !== "list" || !node.items.length) return;
      const [h, ...rest] = node.items;
      if (h.k !== "sym") { node.items.forEach(x => walk(x, ctx)); return; }
      const v = h.v;
      if (v === "defun" || v === "defun-q") {
        const nm = rest[0] && rest[0].k === "sym" ? rest[0].v : "";
        if (nm) { if (defs.has(nm)) dup.push({ nm, line: h.line }); defs.set(nm, h.line); }
        const params = new Set(), locals = new Set();
        let afterSlash = false;
        if (rest[1] && rest[1].k === "list") for (const a of rest[1].items) { if (a.k !== "sym") continue; if (a.v === "/") { afterSlash = true; continue; } (afterSlash ? locals : params).add(a.v); }
        const f = { nm, line: h.line, params, locals, sets: new Map() };
        funcs.push(f);
        rest.slice(2).forEach(x => walk(x, { f, bound: new Set([...params, ...locals]) }));
        return;
      }
      if (v === "lambda") { const b = new Set(ctx && ctx.bound); if (rest[0] && rest[0].k === "list") for (const a of rest[0].items) if (a.k === "sym" && a.v !== "/") b.add(a.v); rest.slice(1).forEach(x => walk(x, { ...(ctx || {}), bound: b })); return; }
      if (v === "quote") return;
      if (v === "setq") {
        for (let i = 0; i < rest.length; i += 2) {
          const s = rest[i]; if (s && s.k === "sym" && ctx && ctx.f && !ctx.bound.has(s.v) && !/^\*.*\*$/.test(s.v) && !ctx.f.sets.has(s.v)) ctx.f.sets.set(s.v, s.line);
          walk(rest[i + 1], ctx);
        }
        return;
      }
      if (v === "foreach") { const b = new Set(ctx && ctx.bound); if (rest[0] && rest[0].k === "sym") b.add(rest[0].v); rest.slice(1).forEach(x => walk(x, { ...(ctx || {}), bound: b })); return; }
      if (v === "cond") { for (const cl of rest) if (cl.k === "list") cl.items.forEach(x => walk(x, ctx)); return; }
      calls.push({ v, line: h.line, bound: ctx && ctx.bound });
      rest.forEach(x => walk(x, ctx));
    };
    forms.forEach(f => walk(f, null));
    const rd = rawDefuns(code);
    for (const d of dup) {
      const same = rd.filter(x => x.name === d.nm);
      const identical = same.length > 1 && same.every(x => x.text === same[0].text);
      const where = same.length > 1 ? " (dòng " + same.map(x => x.line).join(", ") + ")" : "";
      if (identical) add("warn", d.line, "Hàm " + d.nm + " được định nghĩa 2 lần" + where + " — hai bản giống hệt nhau.", "skip", "Không ảnh hưởng chạy lệnh. Xóa bản thừa cho gọn khi rảnh.");
      else add("warn", d.line, "Hàm " + d.nm + " được định nghĩa 2 lần" + where + " — hai bản KHÁC nhau, AutoCAD chỉ dùng bản ở dưới.", "should", "Thường do AI thêm hàm mới mà không thay hàm cũ. Nếu bạn không cố ý giữ cả hai thì nên nhờ AI gộp lại.");
    }
    const seen = new Set();
    for (const c of calls) {
      if (defs.has(c.v) || BUILTIN.has(c.v) || KNOWN_PREFIX.test(c.v) || (c.bound && c.bound.has(c.v)) || /^[-+]?\d/.test(c.v) || seen.has(c.v)) continue;
      seen.add(c.v);
      add("err", c.line, "Gọi hàm " + c.v + " nhưng trong file không có (defun " + c.v + " ...) — AutoCAD sẽ báo no function definition.");
    }
    if (/\(\s*vla?x?-/i.test(code) && !/\(\s*vl-load-com\s*\)/i.test(code)) add("warn", 0, "Có dùng hàm vla-/vlax- nhưng thiếu (vl-load-com).", "should", "Nếu chưa có file nào nạp (vl-load-com) trước thì lệnh sẽ báo no function definition: VLAX-…; thêm 1 dòng là xong.");
    // Biến được gán ở từ 2 hàm trở lên, hoặc đặt tên g_xxx / *xxx* → cố ý dùng chung, không nhắc
    const setCount = new Map();
    for (const f of funcs) for (const k of f.sets.keys()) setCount.set(k, (setCount.get(k) || 0) + 1);
    for (const f of funcs) {
      const g = [...f.sets.keys()].filter(k => !defs.has(k) && !/^g_|^\*.*\*$/i.test(k) && (setCount.get(k) || 0) < 2);
      if (g.length) add("info", f.line, "Hàm " + f.nm + ": biến chưa khai báo cục bộ (" + g.slice(0, 6).join(", ") + (g.length > 6 ? ", …" : "") + ") — có thể làm lệnh khác bị lẫn giá trị.");
    }
    for (const it of issues) {
      if (it.verdict) continue;
      if (it.lv === "info") { it.verdict = "skip"; it.why = "Chỉ là gợi ý, lệnh vẫn chạy. Sửa khi có thời gian."; }
      else if (it.lv === "err" && /không có \(defun/.test(it.msg)) { it.verdict = "should"; it.why = "Nếu hàm này nằm ở file LISP khác mà bạn nạp trước thì bỏ qua; nếu không AutoCAD sẽ báo no function definition."; }
      else if (it.lv === "err") { it.verdict = "fix"; it.why = "AutoCAD sẽ báo lỗi hoặc không nạp được file."; }
      else { it.verdict = "should"; it.why = ""; }
    }
    return issues;
  }
  window.CAD_LINT = lint;

  const defNames = code => { try { return new Set(parse(tokenize(code)).filter(f => f.k === "list" && f.items[0] && f.items[0].k === "sym" && /^defun(-q)?$/.test(f.items[0].v) && f.items[1] && f.items[1].k === "sym").map(f => f.items[1].v)); } catch { return new Set(); } };

  // ---------- 3. Giao diện: thanh kiểm tra dưới Editor ----------
  const box = document.createElement("div");
  box.id = "lintBox";
  box.style.cssText = "font-size:12px;line-height:1.45;padding:4px 10px;border-top:1px solid rgba(128,128,128,.25);cursor:pointer;user-select:none";
  const list = document.createElement("div");
  list.style.cssText = "display:none;max-height:28vh;overflow:auto;padding:4px 0";
  const wrap = document.createElement("div"); wrap.append(box, list);
  const status = document.querySelector(".pcode .status");
  if (status) status.before(wrap);
  let lost = [];
  let lastIssues = [];
  const pickMap = new Map();
  let open = false;
  box.onclick = () => { open = !open; list.style.display = open && lastIssues.length ? "block" : "none"; };

  function goLine(n) {
    if (!n) return;
    if (typeof gotoEditorLine === "function") { try { gotoEditorLine(n); return; } catch {} }
    const ta = $("code"); const L = ta.value.split("\n"); let pos = 0; for (let k = 0; k < n - 1 && k < L.length; k++) pos += L[k].length + 1;
    ta.focus(); ta.setSelectionRange(pos, pos + (L[n - 1] || "").length);
  }
  function render() {
    const code = $("code").value;
    if (!code.trim() || /^;; Vùng code AutoLISP/.test(code.trim())) { box.textContent = ""; box.style.display = "none"; list.style.display = "none"; lastIssues = []; return; }
    box.style.display = "block";
    const iss = lint(code);
    for (const nm of lost) iss.unshift({ lv: "err", line: 0, msg: "Hàm " + nm + " có trong bản trước nhưng đã bị mất sau lần sửa của AI.", verdict: "fix", why: "Lệnh nào gọi hàm này sẽ lỗi. Nhờ AI khôi phục lại." });
    lastIssues = iss;
    const RANK = { fix: 0, should: 1, skip: 2 }; iss.sort((a, b) => (RANK[a.verdict] ?? 1) - (RANK[b.verdict] ?? 1)); // cần sửa lên trước
    const nFix = iss.filter(x => x.verdict === "fix").length, nShould = iss.filter(x => x.verdict === "should").length, nSkip = iss.filter(x => x.verdict === "skip").length;
    box.textContent = !iss.length ? "🔎 Tự kiểm tra: ✅ không thấy lỗi rõ ràng (vẫn nên chạy thử trong AutoCAD)"
      : "🔎 Tự kiểm tra: " + (nFix ? "❌ " + nFix + " cần sửa " : "") + (nShould ? "⚠ " + nShould + " nên xem " : "") + (nSkip ? "✔ " + nSkip + " bỏ qua được " : "") + (open ? "▴" : "▾ bấm để xem");
    box.style.color = nFix ? "#d9534f" : nShould ? "#c98a00" : "";
    list.innerHTML = "";
    const BADGE = { fix: ["CẦN SỬA", "#d9534f"], should: ["NÊN XEM", "#c98a00"], skip: ["BỎ QUA ĐƯỢC", "#8a8a8a"] };
    const keyOf = it => it.lv + "|" + it.msg;
    const isPicked = it => (pickMap.has(keyOf(it)) ? pickMap.get(keyOf(it)) : it.verdict !== "skip");
    const btn = document.createElement("button");
    const refreshBtn = () => { const n = iss.filter(isPicked).length; btn.textContent = "🤖 Nhờ AI sửa các mục đã tích (" + n + ")"; btn.disabled = !n; };
    for (const it of iss) {
      const r = document.createElement("div");
      r.style.cssText = "padding:4px 0;border-bottom:1px solid rgba(128,128,128,.15)";
      const top = document.createElement("div"); top.style.cssText = "display:flex;gap:6px;align-items:flex-start";
      const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = isPicked(it); cb.style.cssText = "margin-top:3px;flex:none";
      cb.onclick = e => e.stopPropagation();
      cb.onchange = () => { pickMap.set(keyOf(it), cb.checked); refreshBtn(); };
      const bd = BADGE[it.verdict] || BADGE.should;
      const tag = document.createElement("span"); tag.textContent = bd[0]; tag.style.cssText = "flex:none;font-size:10px;font-weight:700;padding:1px 6px;border-radius:8px;color:#fff;background:" + bd[1] + ";margin-top:1px";
      const tx = document.createElement("span"); tx.style.cssText = "flex:1;min-width:0;cursor:" + (it.line ? "pointer" : "default");
      tx.textContent = (it.line ? "Dòng " + it.line + ": " : "") + it.msg;
      tx.onclick = e => { e.stopPropagation(); goLine(it.line); };
      top.append(cb, tag, tx); r.append(top);
      if (it.why) { const w = document.createElement("div"); w.textContent = "→ " + it.why; w.style.cssText = "margin:2px 0 0 26px;color:#8a8a8a;font-size:11px"; r.append(w); }
      list.append(r);
    }
    if (iss.length) {
      btn.type = "button"; btn.style.cssText = "margin:6px 0 2px;font-size:12px";
      btn.onclick = e => {
        e.stopPropagation();
        const pick = iss.filter(isPicked);
        const txt = "Sửa các mục sau trong code ở Editor (chỉ sửa đúng các chỗ này, giữ nguyên phần còn lại của file):\n" + pick.map(x => "- " + (x.line ? "dòng " + x.line + ": " : "") + x.msg).join("\n");
        const pr = $("prompt"); pr.value = txt; pr.dispatchEvent(new Event("input", { bubbles: true })); pr.focus();
      };
      refreshBtn(); list.append(btn);
    }
    list.style.display = open && iss.length ? "block" : "none";
  }
  let tmr = 0;
  const idle = fn => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 0));
  const schedule = () => { clearTimeout(tmr); const big = $("code").value.length > 60000; tmr = setTimeout(() => idle(render), big ? 1500 : 600); };
  $("code").addEventListener("input", schedule);
  // Editor bị đổi bằng code (AI trả lời, ghép file) không phát sự kiện input → theo dõi giá trị
  let prevVal = $("code").value;
  setInterval(() => {
    const ta = $("code");
    // Đang gõ trong Editor: để sự kiện input lo (có trễ), không quét lại ở đây cho khỏi lag
    if (document.activeElement === ta) { prevVal = ta.value; return; }
    const v = ta.value;
    if (v.length === prevVal.length && v === prevVal) return;
    const bigChange = Math.abs(v.length - prevVal.length) > 30 || v.slice(0, 200) !== prevVal.slice(0, 200);
    if (bigChange) {
      lost = [];
      const before = defNames(prevVal), after = defNames(v);
      // Đang xem/đổi giữa các bản cũ thì không coi là "mất hàm"
      if (before.size >= 2 && !(window.CAD_VIEW && window.CAD_VIEW.active()) && !window.CAD_SWITCHING) {
        lost = [...before].filter(n => !after.has(n));
        if (lost.length > Math.max(3, before.size * 0.5)) lost = []; // đổi sang file khác hẳn: không coi là mất hàm
      }
    }
    prevVal = v;
    render();
    const nErr = lastIssues.filter(x => x.verdict === "fix").length;
    if (nErr && bigChange) { open = true; list.style.display = "block"; }
  }, 700);
  render();

  // ---------- 4. Hỏi lại trước khi tải file còn lỗi ----------
  const dl = $("download");
  if (dl) dl.addEventListener("click", e => {
    const errs = lastIssues.filter(x => x.lv === "err");
    if (!errs.length) return;
    if (!confirm("Code còn " + errs.length + " lỗi:\n\n" + errs.slice(0, 6).map(x => "• " + (x.line ? "Dòng " + x.line + ": " : "") + x.msg).join("\n") + "\n\nVẫn tải file?")) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
})();

/* ===== v3.4.9: cột số dòng ảo — chỉ vẽ các dòng đang thấy (file 5.000+ dòng không làm lag khi gõ chat) ===== */
(() => {
  const g = document.getElementById("gutter"), c = document.getElementById("code");
  if (!g || !c) return;
  const inner = document.createElement("div");
  inner.style.willChange = "transform";
  g.textContent = ""; g.append(inner);
  let nLines = 1, lh = 0, lastKey = "";
  const countLines = s => { let n = 1, i = -1; while ((i = s.indexOf("\n", i + 1)) !== -1) n++; return n; };
  function draw() {
    if (!lh) lh = parseFloat(getComputedStyle(g).lineHeight) || 20.8;
    const first = Math.max(0, Math.floor(c.scrollTop / lh) - 1);
    const cnt = Math.ceil((c.clientHeight || 600) / lh) + 4;
    const last = Math.min(nLines, first + cnt);
    const key = first + ":" + last;
    if (key !== lastKey) {
      lastKey = key;
      let s = ""; for (let i = first + 1; i <= last; i++) s += i + "\n";
      inner.textContent = s;
    }
    inner.style.transform = "translateY(" + (first * lh - c.scrollTop) + "px)";
    g.scrollTop = 0;
  }
  window.updateGutter = function () { nLines = countLines(c.value); lastKey = ""; draw(); };
  c.addEventListener("scroll", () => requestAnimationFrame(draw), { passive: true });
  window.addEventListener("resize", () => { lh = 0; lastKey = ""; draw(); });
  new ResizeObserver(() => { lastKey = ""; draw(); }).observe(c);
  window.updateGutter();
})();

/* ===== v3.5.0: Lưu từng bản code của Editor theo cuộc trò chuyện — mở lại không mất bản cuối, biết sửa ở dòng nào ===== */
(() => {
  const $ = id => document.getElementById(id);
  const ed = () => $("code");
  const isPlaceholder = v => !v || !v.trim() || /^;; Vùng code AutoLISP/.test(v.trim());
  const conv = () => { try { return currentId || ""; } catch { return ""; } };
  const bubbles = () => [...$("messages").querySelectorAll(":scope > .bubble")];
  let versions = [];          // danh sách bản của cuộc đang mở
  let pending = null;         // { conv, before } khi đang chờ AI trả lời

  // Các dòng mới/đổi so với bản trước → gộp thành khoảng dòng
  function changedRanges(before, after) {
    const A = String(before || "").split("\n"), B = String(after || "").split("\n");
    let p = 0; while (p < A.length && p < B.length && A[p] === B[p]) p++;
    let sA = A.length - 1, sB = B.length - 1; while (sA >= p && sB >= p && A[sA] === B[sB]) { sA--; sB--; }
    const bag = new Map(); for (let i = p; i <= sA; i++) bag.set(A[i], (bag.get(A[i]) || 0) + 1);
    const lines = [];
    for (let i = p; i <= sB; i++) { const k = B[i], n = bag.get(k) || 0; if (n > 0 && k.trim()) bag.set(k, n - 1); else lines.push(i + 1); }
    if (!lines.length && sA >= p) lines.push(Math.min(p + 1, B.length)); // chỉ xóa dòng
    const out = [];
    for (const n of lines) { const l = out[out.length - 1]; if (l && n <= l[1] + 2) l[1] = n; else out.push([n, n]); }
    return out.slice(0, 40);
  }
  const rangeText = r => r[0] === r[1] ? String(r[0]) : r[0] + "–" + r[1];

  async function save(msgIndex, before) {
    const code = ed().value;
    if (isPlaceholder(code) || code === before) return;
    if (!/\(\s*(defun|setq|vl-|vla-|command|princ|if|foreach|while|repeat|progn)\b/i.test(code)) return; // v4.4.1: chỉ lưu bản cho code LISP, không lưu dàn ý/txt/csv
    const changes = isPlaceholder(before) ? [] : changedRanges(before, code);
    const name = window.CAD_CODE_NAME || (code.match(/\(defun\s+c:([\w-]+)/i) || [, "code"])[1] + ".lsp";
    try {
      const r = await fetch("/api/code-versions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ conversationId: conv(), msgIndex, name, code, changes }) });
      const d = await r.json();
      if (!r.ok || d.same) return;
      versions.push({ id: d.id, msg_index: msgIndex, name, changes: JSON.stringify(changes), lines: code.split("\n").length, created_at: new Date().toISOString(), _code: code, _isNew: true });
      paint();
    } catch {}
  }

  async function openVersion(v, gotoLine) {
    const no = versions.indexOf(v) + 1;
    if (no && no < versions.length && window.CAD_VIEW) {
      const code0 = v._code != null ? v._code : (v._code = (await (await fetch("/api/code-versions/" + v.id)).json()).code || "");
      let ch = []; try { ch = JSON.parse(v.changes || "[]"); } catch {}
      return window.CAD_VIEW.show({ code: code0, name: v.name, ranges: gotoLine ? [gotoLine] : ch, label: "bản " + no + " (" + new Date(v.created_at).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" }) + ")", exact: true });
    }
    let code = v._code;
    if (code == null) {
      const r = await fetch("/api/code-versions/" + v.id); const d = await r.json();
      if (!r.ok) { try { toast(d.error || "Không mở được bản code."); } catch {} return; }
      code = v._code = d.code;
    }
    if (ed().value !== code) {
      window.CAD_SWITCHING = true; setTimeout(() => { window.CAD_SWITCHING = false; }, 1600);
      if (typeof setEditorText === "function") setEditorText(code); else ed().value = code;
      window.CAD_CODE_NAME = v.name;
      try { window.CAD_LISP_FILES && window.CAD_LISP_FILES.set(v.name, code); } catch {}
      try { updateChars(); } catch {}
      // Cập nhật lại các thẻ "chỗ sửa" trong câu trả lời theo code vừa mở (hiện ✓ đã áp thay vì ⚠)
      document.querySelectorAll("#messages .pvx").forEach(el => { if (typeof el._refresh === "function") { try { el._refresh(); } catch {} } });
    }
    if (gotoLine && typeof gotoEditorLine === "function") { try { gotoEditorLine(gotoLine[0], gotoLine[1]); } catch {} }
  }

  function card(v, no) {
    const ch = (() => { try { return JSON.parse(v.changes || "[]"); } catch { return []; } })();
    const box = document.createElement("div");
    box.className = "verCard";
    box.style.cssText = "margin:8px 0 2px;padding:8px 10px;border:1px solid rgba(128,128,128,.35);border-radius:10px;font-size:13px;line-height:1.5";
    const head = document.createElement("div");
    head.innerHTML = "📄 <b></b> <small style='opacity:.7'>· bản " + no + " · " + Number(v.lines || 0).toLocaleString("vi-VN") + " dòng" + (no === versions.length ? " · mới nhất" : "") + "</small>";
    head.querySelector("b").textContent = v.name;
    box.append(head);
    const act = document.createElement("div");
    act.style.cssText = "margin-top:6px;display:flex;gap:6px;flex-wrap:wrap";
    const b1 = document.createElement("button"); b1.type = "button"; b1.textContent = "Mở Editor";
    b1.onclick = async () => { await openVersion(v); try { toast("Đã mở " + v.name + " (bản " + no + ") vào Editor."); } catch {} };
    const b2 = document.createElement("button"); b2.type = "button"; b2.textContent = "⬇ Tải file"; b2.className = "primary";
    b2.onclick = async () => {
      if (v._code == null) { const r = await fetch("/api/code-versions/" + v.id); v._code = (await r.json()).code || ""; }
      const base = v.name.replace(/\.(lsp|txt)$/i, "");
      const blob = new Blob([v._code], { type: "text/plain;charset=utf-8" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = base + (no === versions.length ? "" : "_ban" + no) + ".lsp"; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    };
    act.append(b2, b1);
    for (const b of [b1, b2]) b.style.fontSize = "12px";
    box.append(act);
    return box;
  }

  function paint() {
    document.querySelectorAll("#messages .verCard").forEach(x => x.remove());
    const bs = bubbles();
    // Mỗi câu trả lời chỉ hiện 1 thẻ: bản CUỐI CÙNG của câu trả lời đó (áp nhiều lần không sinh thêm thẻ)
    const last = new Map();
    versions.forEach((v, i) => {
      let target = bs[v.msg_index];
      if (!target || !target.classList.contains("assistant")) target = [...bs].reverse().find(b => b.classList.contains("assistant"));
      if (target) last.set(target, [v, i + 1]);
    });
    last.forEach(([v, no], target) => { target.querySelectorAll(".histBtn").forEach(x => x.remove()); target.append(card(v, no)); });
  }

  async function loadFor(cid, openLatest) {
    versions = [];
    if (!cid) return;
    try {
      const r = await fetch("/api/code-versions?conversationId=" + encodeURIComponent(cid));
      const d = await r.json();
      if (conv() !== cid) return;
      versions = d.versions || [];
    } catch { return; }
    paint();
    if (openLatest && versions.length) {
      const v = versions[versions.length - 1];
      await openVersion(v);
      try { toast("Đã mở bản cuối: " + v.name + " (bản " + versions.length + ")."); } catch {}
    }
  }

  // Mở cuộc trò chuyện → nạp danh sách bản + đưa bản cuối vào Editor
  if (typeof window.openChat === "function") {
    const orig = window.openChat;
    window.openChat = async function (...a) { const r = await orig.apply(this, a); await loadFor(conv(), false); return r; };
  }
  const origNew = window.newChat;
  if (typeof origNew === "function") window.newChat = async function (...a) { const r = await origNew.apply(this, a); versions = []; return r; };

  // Gửi câu hỏi → nhớ code trước khi AI sửa
  const f0 = window.fetch;
  window.fetch = function (input, init) {
    try {
      const u = typeof input === "string" ? input : input.url;
      if (/\/api\/chat(\?|$)/.test(u) && (init?.method || "GET").toUpperCase() === "POST")
        pending = { conv: conv(), before: ed().value };
    } catch {}
    return f0.apply(this, arguments);
  };
  // AI trả lời xong (bubble mới) → lưu bản nếu Editor đã đổi
  new MutationObserver(muts => {
    if (!pending) return;
    const added = muts.some(m => [...m.addedNodes].some(n => n.classList && n.classList.contains("bubble") && n.classList.contains("assistant") && !n.classList.contains("pending")));
    if (!added) return;
    const p = pending; pending = null;
    setTimeout(() => {
      if (conv() !== p.conv) return;
      const bs = bubbles(); let idx = bs.length - 1;
      while (idx >= 0 && !bs[idx].classList.contains("assistant")) idx--;
      save(idx, p.before);
    }, 900);
  }).observe($("messages"), { childList: true });
  // Bấm các nút áp code trong câu trả lời (↗ Editor, Áp chỗ này, Áp tất cả…) → lưu bản gắn vào câu trả lời đó
  document.addEventListener("click", e => {
    const btn = e.target.closest && e.target.closest("#messages button");
    if (!btn || btn.closest(".verCard,.histBtn") || btn.classList.contains("autoPatchBtn")) return;
    if (!/Editor|Áp/i.test(btn.textContent || "")) return;
    const before = ed().value, bub = btn.closest(".bubble");
    const idx = bubbles().indexOf(bub);
    setTimeout(() => save(idx, before), 700);
  }, true);
  // Lỗi khi gửi → bỏ trạng thái chờ
  window.addEventListener("unhandledrejection", () => { pending = null; });
  window.CAD_VER = {
    list: () => versions,
    code: async v => { if (v._code == null) { const r = await fetch("/api/code-versions/" + v.id); v._code = (await r.json()).code || ""; } return v._code; },
    save: (idx, before) => save(idx, before),
    ranges: changedRanges
  };
  if (conv()) loadFor(conv(), false);
})();


/* ===== v3.5.1: Xem lại bản code ĐẦY ĐỦ tại bất kỳ câu trả lời cũ nào (kể cả câu chỉ có đoạn sửa) ===== */
(() => {
  const $ = id => document.getElementById(id);
  const ed = () => $("code");
  const bubbles = () => [...$("messages").querySelectorAll(":scope > .bubble")];
  const msgs = () => { try { return localMessages; } catch { return []; } };

  // Ghép các hàm (defun) trả về vào một bản code cho trước (không phụ thuộc Editor hiện tại)
  function mergeInto(base, patch) {
    const pDefs = defunMap(patch); if (!pDefs.size) return null;
    const bDefs = defunMap(base); let hit = 0; for (const k of pDefs.keys()) if (bDefs.has(k)) hit++;
    if (bDefs.size && hit >= Math.max(2, Math.ceil(bDefs.size * .8)) && patch.length >= base.length * .6) return patch.trim() + "\n";
    let code = base; const edits = [];
    for (const [k, f] of pDefs) { const o = bDefs.get(k); if (o) edits.push({ s: o.s, e: o.e, text: f.text }); }
    edits.sort((a, b) => b.s - a.s); for (const e of edits) code = code.slice(0, e.s) + e.text + code.slice(e.e);
    const add = []; for (const [k, f] of pDefs) if (!bDefs.has(k)) add.push(f.text);
    if (add.length) code = code.replace(/\s*$/, "") + "\n\n;; --- Hàm mới thêm (CAD AI) ---\n" + add.join("\n\n") + "\n";
    return code;
  }
  // Áp lần lượt các câu trả lời từ đầu cuộc (hoặc từ bản đã lưu gần nhất) tới câu trả lời số k
  async function rebuildAt(k) {
    const M = msgs(); let cur = null, name = "", fails = 0, start = 0, prev = null, exact = false;
    const vers = (window.CAD_VER && window.CAD_VER.list()) || [];
    const cp = vers.filter(v => v.msg_index <= k).pop();
    if (cp) { cur = await window.CAD_VER.code(cp); name = cp.name; start = cp.msg_index + 1; exact = cp.msg_index === k; }
    if (exact) { const before = vers.filter(v => v.msg_index < k).pop(); prev = before ? await window.CAD_VER.code(before) : null; }
    for (let i = start; i <= k && i < M.length; i++) {
      const m = M[i];
      if (i === k) prev = cur;
      if (m.role === "user") {
        const fs = lispFilesFromText(m.content);
        if (fs.length) { const f = fs.find(x => x.name === name) || fs[fs.length - 1]; cur = f.text; name = f.name; }
        continue;
      }
      if (cur == null) continue;
      const blocks = parsePatchBlocks(m.content);
      if (blocks.length) { const r = applyPatchBlocks(cur, blocks); cur = r.code; fails += r.fails.length; }
      const lb = allLispBlocks(m.content);
      if (lb) { const mg = mergeInto(cur, lb); if (mg) cur = mg; }
    }
    if (cur == null) return null;
    const ranges = prev != null && window.CAD_VER ? window.CAD_VER.ranges(prev, cur) : [];
    return { code: cur, name, ranges, fails, exact };
  }

  // ---- Thanh "đang xem bản cũ" phía trên Editor ----
  let stash = null;
  const bar = document.createElement("div");
  bar.id = "viewBar";
  bar.style.cssText = "display:none;padding:7px 10px;font-size:12.5px;line-height:1.45;background:rgba(201,138,0,.14);border-bottom:1px solid rgba(201,138,0,.45)";
  const pc = document.querySelector(".pcode");
  const edWrap = ed().closest(".edwrap") || ed().parentElement;
  if (pc && edWrap) edWrap.before(bar);
  function hide() { bar.style.display = "none"; stash = null; }
  window.CAD_VIEW = {
    latest() { return stash ? stash.code : null; }, // v3.9.12: bản MỚI NHẤT khi đang xem bản cũ
    show({ code, name, ranges, label, fails, exact }) {
      if (stash == null) stash = { code: ed().value, name: window.CAD_CODE_NAME };
      window.CAD_SWITCHING = true; setTimeout(() => { window.CAD_SWITCHING = false; }, 1600);
      ed().value = code; window.CAD_CODE_NAME = name;
      try { updateChars(); } catch {}
      bar.innerHTML = "";
      const t = document.createElement("div");
      t.innerHTML = "🕘 <b>Đang xem bản cũ</b> — " + label + (ranges && ranges.length ? " · chỗ sửa ở dòng: " : "");
      (ranges || []).forEach((r, i) => {
        const a = document.createElement("a"); a.href = "#"; a.textContent = r[0] === r[1] ? r[0] : r[0] + "–" + r[1];
        a.onclick = e => { e.preventDefault(); try { gotoEditorLine(r[0], r[1]); } catch {} };
        t.append(a); if (i < ranges.length - 1) t.append(", ");
      });
      bar.append(t);
      if (!exact) {
        const n = document.createElement("div"); n.style.opacity = ".8";
        n.textContent = "Bản này được dựng lại bằng cách áp lần lượt các chỗ sửa trong cuộc trò chuyện" + (fails ? " (" + fails + " chỗ sửa không khớp nên có thể khác một chút so với lúc đó)" : "") + ".";
        bar.append(n);
      }
      const act = document.createElement("div"); act.style.cssText = "margin-top:5px;display:flex;gap:6px;flex-wrap:wrap";
      const use = document.createElement("button"); use.type = "button"; use.textContent = "✅ Dùng lại bản này";
      use.onclick = async () => {
        window.CAD_SWITCHING = true; setTimeout(() => { window.CAD_SWITCHING = false; }, 1600);
        const before = stash ? stash.code : "";
        hide();
        const bs = bubbles(); let idx = bs.length - 1; while (idx >= 0 && !bs[idx].classList.contains("assistant")) idx--;
        if (window.CAD_VER) await window.CAD_VER.save(idx, before);
        try { toast("Đã dùng lại bản cũ — nó giờ là bản mới nhất, bấm Tải .LSP để lấy file."); } catch {}
      };
      const back = document.createElement("button"); back.type = "button"; back.textContent = "↩ Về bản mới nhất";
      back.onclick = () => { window.CAD_SWITCHING = true; setTimeout(() => { window.CAD_SWITCHING = false; }, 1600); if (stash) { ed().value = stash.code; window.CAD_CODE_NAME = stash.name; try { updateChars(); } catch {} } hide(); };
      const dl = document.createElement("button"); dl.type = "button"; dl.textContent = "⬇ Tải bản này";
      dl.onclick = () => { const b = new Blob([ed().value], { type: "text/plain;charset=utf-8" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = (name || "code.lsp").replace(/\.lsp$/i, "") + "_bancu.lsp"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
      for (const b of [use, back, dl]) b.style.fontSize = "12px";
      act.append(use, back, dl); bar.append(act);
      bar.style.display = "block";
      if (ranges && ranges.length) setTimeout(() => { try { gotoEditorLine(ranges[0][0], ranges[0][1]); } catch {} }, 50);
    },
    active: () => stash != null
  };
  // Gửi câu hỏi mới khi đang xem bản cũ → coi như dùng bản đang xem (đóng thanh)
  $("send").addEventListener("click", () => { if (stash) { try { ed().value = stash.code; window.CAD_CODE_NAME = stash.name; updateChars(); } catch {} hide(); } }, true); // v3.9.12: gửi khi đang xem bản cũ → trả Editor về bản MỚI NHẤT rồi mới gửi
  // Mở cuộc khác → bỏ trạng thái xem
  if (typeof window.openChat === "function") { const o = window.openChat; window.openChat = async function (...a) { hide(); return o.apply(this, a); }; }

  // ---- Nút "🕘 Bản đầy đủ lúc này" dưới mỗi câu trả lời cũ có code ----
  function addButtons() {
    const bs = bubbles(), M = msgs();
    bs.forEach((b, i) => {
      if (!b.classList.contains("assistant") || b.querySelector(".verCard,.histBtn")) return;
      const c = M[i] && M[i].content || "";
      if (!parsePatchBlocks(c).length && !allLispBlocks(c)) return;
      const wrap = document.createElement("div"); wrap.className = "histBtn"; wrap.style.cssText = "margin:6px 0 2px;display:flex;gap:6px;flex-wrap:wrap";
      const dlb = document.createElement("button"); dlb.type = "button"; dlb.className = "primary"; dlb.textContent = "⬇ Tải file"; dlb.style.fontSize = "12px";
      dlb.onclick = async () => {
        dlb.disabled = true; const old = dlb.textContent; dlb.textContent = "Đang dựng file…";
        try {
          const r = await rebuildAt(i);
          if (!r) { toast("Không tìm thấy file gốc trong cuộc trò chuyện để dựng lại."); return; }
          const bl = new Blob([r.code], { type: "text/plain;charset=utf-8" }); const a = document.createElement("a");
          a.href = URL.createObjectURL(bl); a.download = (r.name || "code.lsp").replace(/\.lsp$/i, "") + "_bancu.lsp"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
          toast(r.fails ? "Đã tải. ⚠ Có " + r.fails + " chỗ sửa không khớp nên file có thể hơi khác lúc đó — nên mở thử trong CAD." : "Đã tải file hoàn chỉnh ở thời điểm câu trả lời này.");
        } finally { dlb.disabled = false; dlb.textContent = old; }
      };
      const btn = document.createElement("button");
      btn.type = "button"; btn.textContent = "Mở Editor";
      btn.style.cssText = "font-size:12px";
      btn.onclick = async () => {
        btn.disabled = true; const old = btn.textContent; btn.textContent = "Đang dựng lại…";
        try {
          const r = await rebuildAt(i);
          if (!r) { toast("Không tìm thấy file gốc trong cuộc trò chuyện để dựng lại bản này."); return; }
          const when = (b.querySelector(".meta,small,time") || {}).textContent || "";
          window.CAD_VIEW.show({ code: r.code, name: r.name, ranges: r.ranges, fails: r.fails, exact: r.exact, label: "ngay sau câu trả lời này" + (when ? " (" + when.trim().slice(0, 16) + ")" : "") });
        } finally { btn.disabled = false; btn.textContent = old; }
      };
      wrap.append(dlb, btn); b.append(wrap);
    });
  }
  new MutationObserver(() => { clearTimeout(addButtons.t); addButtons.t = setTimeout(addButtons, 400); }).observe($("messages"), { childList: true });
  addButtons();
  window.CAD_REBUILD = rebuildAt;
})();


/* ===== v3.7.0: Tự kiểm tra cấu trúc LISP (ngoặc, code lọt ra ngoài defun) — chạy ngay trên trình duyệt, không tốn tiền ===== */
(() => {
  const DLG = /^(action_tile|start_dialog|done_dialog|set_tile|get_tile|new_dialog|start_list|add_list|end_list|mode_tile)$/i;
  function tokenize(src) {
    const t = []; let i = 0, line = 1; const n = src.length;
    while (i < n) {
      const c = src[i];
      if (c === "\n") { line++; i++; continue; }
      if (c === ";") {
        if (src[i + 1] === "|") { const e = src.indexOf("|;", i + 2); const end = e < 0 ? n : e + 2; for (let k = i; k < end; k++) if (src[k] === "\n") line++; i = end; continue; }
        while (i < n && src[i] !== "\n") i++; continue;
      }
      if (c === '"') {
        const l0 = line; i++; let closed = false;
        while (i < n) { const d = src[i]; if (d === "\\") { if (src[i + 1] === "\n") line++; i += 2; continue; } if (d === "\n") line++; if (d === '"') { closed = true; i++; break; } i++; }
        t.push({ k: "s", line: l0, closed }); continue;
      }
      if (c === "(" || c === ")") { t.push({ k: c, line }); i++; continue; }
      if (/\s/.test(c)) { i++; continue; }
      if (c === "'") { i++; continue; }
      let j = i; while (j < n && !/[\s()";']/.test(src[j])) j++;
      t.push({ k: "a", v: src.slice(i, j), line }); i = j;
    }
    return t;
  }
  function check(src) {
    const issues = []; if (!src || !/\(\s*defun/i.test(src)) return issues;
    const t = tokenize(src);
    const badStr = t.find(x => x.k === "s" && !x.closed);
    if (badStr) { issues.push("Chuỗi \"...\" mở ở dòng " + badStr.line + " không có dấu \" đóng — mọi thứ phía sau bị hiểu sai."); return issues; }
    let depth = 0, top = null; const forms = [];
    for (let i = 0; i < t.length; i++) {
      const x = t[i];
      if (x.k === "(") {
        if (depth === 0) top = { start: x.line, toks: [], head: (t[i + 1] && t[i + 1].k === "a") ? t[i + 1].v : "" };
        else if (top) top.toks.push(x);
        depth++;
        if (t[i + 1]?.k === "a" && /^list$/i.test(t[i + 1].v) && t[i + 2]?.k === ")" && t[i + 3]?.k === "s")
          issues.push("Dòng " + x.line + ": `(list)` đóng ngoặc ngay nên các chuỗi phía sau không nằm trong danh sách (thường phải là `(list` rồi đóng sau chuỗi cuối).");
      } else if (x.k === ")") {
        depth--;
        if (depth < 0) { issues.push("Dòng " + x.line + ": thừa dấu `)` (đóng nhiều hơn mở)."); depth = 0; continue; }
        if (depth === 0 && top) { top.end = x.line; forms.push(top); top = null; }
        else if (top) top.toks.push(x);
      } else if (top) top.toks.push(x);
    }
    if (depth > 0 && top) issues.push((/^defun/i.test(top.head) ? "Hàm " + (top.toks[1]?.v || "") + " mở ở dòng " + top.start : "Biểu thức mở ở dòng " + top.start) + " thiếu " + depth + " dấu `)` đóng.");
    // Gọi hàm có sẵn thiếu đối số (AutoCAD báo "too few arguments" khi chạy tới)
    if (!issues.some(x => /thừa dấu|thiếu \d+ dấu/.test(x))) {
      const MIN = { "vl-remove-if-not": 2, "vl-remove-if": 2, "vl-member-if": 2, "vl-some": 2, "vl-every": 2, mapcar: 2, apply: 2, "vl-sort": 2, foreach: 3, nth: 2, assoc: 2, member: 2, cons: 2, substr: 2, setvar: 2, tblsearch: 2, open: 2, polar: 3, distance: 2, angle: 2, "vl-string-translate": 3, "vl-string-search": 2, "vl-string-subst": 3, wcmatch: 2, set_tile: 2, action_tile: 2, new_dialog: 2, mode_tile: 2, getfiled: 4, ssname: 2, "vlax-for": 3, rem: 2, eq: 2, equal: 2, "if": 2, "vl-file-rename": 2, "vl-file-copy": 2, inters: 4, fill_image: 5, vector_image: 5, "vla-insertblock": 7, "vlax-put-property": 3, "vlax-get-property": 2, "vlax-invoke": 2, "vl-registry-write": 2, "vl-registry-read": 1, subst: 3, "vl-position": 2, "vl-string-left-trim": 2, "vl-string-right-trim": 2, "vl-string-trim": 2, lsh: 2, logand: 1, "vl-list-tail": 2 };
      const st = []; let skipParams = 0;
      for (let i = 0; i < t.length && issues.length < 8; i++) {
        const x = t[i];
        if (x.k === "(") {
          const h = t[i + 1] && t[i + 1].k === "a" ? t[i + 1].v.toLowerCase() : "";
          const parent = st[st.length - 1];
          if (parent) parent.n++;
          // danh sách tham số của defun/lambda: không phải lời gọi hàm
          const isParam = parent && /^(defun|defun-q|lambda)$/i.test(parent.h) && ((parent.h.toLowerCase() === "lambda" && parent.n === 2) || (parent.h.toLowerCase() !== "lambda" && parent.n === 3));
          st.push({ h: isParam ? "" : h, n: 0, line: x.line });
        } else if (x.k === ")") {
          const f = st.pop();
          if (f && f.h && MIN[f.h] && f.n - 1 < MIN[f.h])
            issues.push("Dòng " + f.line + ": `(" + f.h + " …)` thiếu đối số (cần ít nhất " + (MIN[f.h] - (f.h === "foreach" || f.h === "vlax-for" ? 1 : 0)) + ", đang có " + Math.max(0, f.n - 1 - (f.h === "foreach" || f.h === "vlax-for" ? 1 : 0)) + ") — AutoCAD sẽ báo \"too few arguments\". Thường do đóng ngoặc sớm ở biểu thức trước đó.");
        } else if (st.length) st[st.length - 1].n++;
      }
    }
    // Code lọt ra ngoài defun: biểu thức cấp ngoài cùng dùng biến cục bộ của hàm ngay trước nó, hoặc dùng lệnh hộp thoại
    let prev = null, orphan = null;
    const flush = () => { if (orphan) { issues.push("Dòng " + orphan.s + "–" + orphan.e + " nằm NGOÀI hàm " + orphan.fn + " (hàm này bị đóng ngoặc sớm ở dòng " + orphan.close + "): đoạn này sẽ chạy ngay lúc nạp file và có thể làm dừng việc nạp các lệnh phía sau."); orphan = null; } };
    for (const f of forms) {
      if (/^defun/i.test(f.head)) {
        flush();
        // f.toks: [ten, "(", tham so..., "/", bien cuc bo..., ")", than ham...]
        const tk = f.toks; const locals = new Set(); let k = 3, afterSlash = false;
        if (tk[2] && tk[2].k === "(") for (; k < tk.length && tk[k].k !== ")"; k++) {
          if (tk[k].v === "/") { afterSlash = true; continue; }
          if (afterSlash && tk[k].k === "a") locals.add(tk[k].v.toLowerCase());
        }
        prev = { name: (tk[1] && tk[1].v) || "", locals, end: f.end }; continue;
      }
      const syms = f.toks.filter(x => x.k === "a").map(x => x.v.toLowerCase());
      // bỏ biến khai báo riêng trong (lambda ( / ...)) của chính biểu thức này
      f.toks.forEach((x, i) => { if (x.k === "a" && /^lambda$/i.test(x.v) && f.toks[i + 1]?.k === "(") { for (let j = i + 2; j < f.toks.length && f.toks[j].k !== ")"; j++) if (f.toks[j].k === "a") { const v = f.toks[j].v.toLowerCase(); let q; while ((q = syms.indexOf(v)) >= 0) syms.splice(q, 1); } } });
      const hit = prev ? new Set(syms.filter(s => prev.locals.has(s) && s !== "*error*")) : new Set();
      const usesLocal = hit.size >= 2;
      const dlg = syms.some(s => DLG.test(s));
      const errReset = f.head.toLowerCase() === "setq" && syms[1] === "*error*" && syms.includes("olderr");
      if (orphan && prev && orphan.fn === prev.name) { if (usesLocal || dlg || errReset || hit.size) orphan.e = f.end; }
      else if (prev && (usesLocal || dlg || errReset)) orphan = { s: f.start, e: f.end, fn: prev.name, close: prev.end };
    }
    flush();
    return issues.slice(0, 8);
  }
  window.CAD_LISPCHECK = check;
  const fmt = (name, iss) => "[Web tự kiểm tra cấu trúc " + name + "]\n- " + iss.join("\n- ");

  // 1) Khi gửi: nếu code/tệp .lsp gửi kèm có lỗi cấu trúc → báo luôn vị trí cho AI
  const f0 = window.fetch;
  window.fetch = async function (input, init) {
    try {
      const u = typeof input === "string" ? input : input.url;
      if (/\/api\/chat(\?|$)/.test(u) && init && typeof init.body === "string") {
        const body = JSON.parse(init.body);
        const notes = [];
        const files = Array.isArray(body.textFiles) ? body.textFiles : [];
        for (const f of files) if (/\.(lsp|mnl)$/i.test(f?.name || "")) { const iss = check(f.text || ""); if (iss.length) notes.push(fmt(f.name, iss)); }
        if (body.editorCode && !files.some(f => f && f.text === body.editorCode)) { const iss = check(body.editorCode); if (iss.length) notes.push(fmt("code Editor", iss)); }
        if (notes.length && typeof body.message === "string" && !body.message.includes("[Web tự kiểm tra")) {
          body.message += "\n\n" + notes.join("\n\n") + "\nHãy sửa đúng các vị trí trên trước (đặt lại dấu ngoặc cho đúng hàm), rồi mới làm phần còn lại. Gửi lại file hoàn chỉnh.";
          init = { ...init, body: JSON.stringify(body) };
          try { toast("🔍 Web phát hiện lỗi cấu trúc trong code gửi kèm và đã chỉ vị trí cho AI."); } catch {}
        }
      }
    } catch {}
    return f0.call(this, input, init);
  };

  // 2) Sau khi AI gửi bản mới: kiểm tra bản mới nhất, hiện cảnh báo + tự nhờ AI sửa (tối đa 2 lần liên tiếp)
  let autoRounds = 0;
  const seen = new Set();
  async function scan() {
    const vs = (window.CAD_VER && window.CAD_VER.list()) || [];
    const v = vs[vs.length - 1]; if (!v) return;
    const cardEl = [...document.querySelectorAll("#messages .verCard")].pop(); if (!cardEl || cardEl.querySelector(".lispChk")) return;
    let code; try { code = await window.CAD_VER.code(v); } catch { return; }
    const iss = check(code);
    const box = document.createElement("div"); box.className = "lispChk";
    box.style.cssText = "margin-top:6px;font-size:12px;line-height:1.5";
    if (!iss.length) { box.innerHTML = "<span style='color:#2e8b57'>✓ Web đã kiểm tra cấu trúc ngoặc: không thấy lỗi.</span>"; cardEl.append(box); autoRounds = 0; return; }
    box.style.color = "#c0392b";
    box.innerHTML = "⚠ <b>Bản này còn lỗi cấu trúc:</b>";
    const ul = document.createElement("ul"); ul.style.cssText = "margin:2px 0 4px 18px;padding:0";
    for (const s of iss) { const li = document.createElement("li"); li.textContent = s; ul.append(li); }
    const b = document.createElement("button"); b.type = "button"; b.textContent = "🔧 Nhờ AI sửa lỗi này"; b.style.fontSize = "12px";
    const ask = () => { const p = document.getElementById("prompt"), s = document.getElementById("send"); if (!p || !s || s.disabled) return false;
      p.value = "Bản " + v.name + " vừa gửi còn lỗi cấu trúc (web tự kiểm tra):\n- " + iss.join("\n- ") + "\nSửa đúng các vị trí này, giữ nguyên chức năng, gửi lại file hoàn chỉnh.";
      s.click(); return true; };
    b.onclick = ask;
    box.append(ul, b); cardEl.append(box);
    if (v._isNew && !seen.has(v.id) && autoRounds < 2) {
      seen.add(v.id);
      setTimeout(() => { if (ask()) { autoRounds++; try { toast("🔧 Web tự nhờ AI sửa lỗi cấu trúc (lần " + autoRounds + "/2)."); } catch {} } }, 1200);
    } else if (autoRounds >= 2) { const s = document.createElement("div"); s.textContent = "Đã tự nhờ AI sửa 2 lần chưa được — thử đổi model mạnh hơn rồi bấm nút trên."; ul.after(s); }
  }
  new MutationObserver(() => { clearTimeout(scan._t); scan._t = setTimeout(scan, 300); }).observe(document.getElementById("messages"), { childList: true, subtree: true });
})();

/* ===== v3.9.7: phát hiện AI gửi lại bảng cũ / làm mất dòng — so với bảng mới nhất trước đó ===== */
(() => {
  const box = document.getElementById("messages"); if (!box) return;
  const norm = t => (t || "").replace(/\s+/g, " ").trim().toLowerCase();
  const tablesOf = el => [...el.querySelectorAll("table")].map(tb => {
    const rows = [...tb.querySelectorAll("tr")].map(tr => [...tr.children].map(td => norm(td.textContent)));
    return { head: (rows[0] || []).join("|"), keys: rows.slice(1).map(r => r[0]).filter(Boolean), sig: rows.map(r => r.join("|")).join("\n") };
  });
  function check(b) {
    if (b.dataset.tblChk) return; b.dataset.tblChk = "1";
    const now = tablesOf(b); if (!now.length) return;
    const prev = [...box.querySelectorAll(".bubble.assistant")].filter(x => x !== b && !x.classList.contains("pending") && (x.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING));
    const withT = prev.map(tablesOf).filter(t => t.length);
    if (!withT.length) return;
    const latest = withT[withT.length - 1], older = withT.slice(0, -1).flat();
    const latestSigs = new Set(latest.map(t => t.sig));
    const warns = [];
    for (const t of now) {
      if (!latestSigs.has(t.sig) && older.some(o => o.sig === t.sig)) warns.push("Bảng vừa gửi giống hệt một bảng CŨ hơn bản gần nhất — có thể AI đã gửi lại bản cũ.");
      const same = latest.find(l => l.head === t.head);
      if (same) { const miss = same.keys.filter(k => !t.keys.includes(k)); if (miss.length && miss.length < same.keys.length) warns.push("So với bảng gần nhất, bảng mới bị mất " + miss.length + " dòng: " + miss.slice(0, 6).join(", ") + (miss.length > 6 ? ", …" : "") + "."); }
    }
    if (!warns.length) return;
    const w = document.createElement("div");
    w.style.cssText = "margin-top:8px;padding:8px 10px;border-radius:8px;background:rgba(201,138,0,.12);border:1px solid rgba(201,138,0,.45);font-size:13px;line-height:1.5";
    w.textContent = "⚠ " + [...new Set(warns)].join(" ");
    const bt = document.createElement("button"); bt.type = "button"; bt.textContent = "🔁 Nhờ AI làm lại từ bảng mới nhất"; bt.style.cssText = "display:block;margin-top:6px;font-size:12px";
    bt.onclick = () => { const pr = document.getElementById("prompt"); pr.value = "Bảng bạn vừa gửi có vẻ là bản cũ hoặc bị mất dòng (" + [...new Set(warns)].join(" ") + "). Hãy làm lại: bắt đầu từ BẢNG MỚI NHẤT, áp tất cả dữ liệu tôi đã gửi sau đó, và gửi bảng đầy đủ mọi dòng."; pr.dispatchEvent(new Event("input", { bubbles: true })); pr.focus(); };
    w.append(bt); b.append(w);
  }
  new MutationObserver(muts => {
    const added = muts.flatMap(m => [...m.addedNodes]).filter(n => n.nodeType === 1 && n.matches && n.matches(".bubble.assistant") && !n.classList.contains("pending"));
    if (!added.length || added.length > 2) { added.forEach(n => n.dataset.tblChk = "1"); return; } // mở lại cuộc trò chuyện cũ: không kiểm tra hàng loạt
    setTimeout(() => added.forEach(check), 300);
  }).observe(box, { childList: true });
})();


/* ===== v3.9.8: Sơ đồ tự vẽ — khối ```mermaid trong câu trả lời được vẽ thành hình (không tốn tiền) ===== */
(() => {
  let loading = null, seq = 0;
  const load = () => loading || (loading = new Promise((ok, bad) => {
    if (window.mermaid) return ok(window.mermaid);
    const sc = document.createElement("script");
    sc.src = "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js";
    sc.onload = () => ok(window.mermaid); sc.onerror = () => { loading = null; bad(new Error("không tải được thư viện vẽ sơ đồ (mất mạng?)")); };
    document.head.append(sc);
  }));
  const dark = () => { const c = document.documentElement.className; return /th-dark/.test(c) || (!/th-light/.test(c) && matchMedia("(prefers-color-scheme: dark)").matches); };
  const st = document.createElement("style");
  st.textContent = `.diag{margin:8px 0;border:1px solid var(--line,#444);border-radius:10px;overflow:hidden;background:var(--panel2,transparent)}
  .diag .dg-h{display:flex;gap:6px;align-items:center;justify-content:space-between;padding:4px 8px;font-size:12px;color:var(--muted,#999);border-bottom:1px solid var(--line,#444)}
  .diag .dg-h button{font-size:12px;padding:2px 8px}
  .diag .dg-b{padding:10px;overflow:auto;text-align:center;max-height:70vh}
  .diag .dg-b svg{max-width:100%;height:auto}
  .diag svg,.diag svg *,.dg-ov svg,.dg-ov svg *{text-transform:none!important;letter-spacing:normal!important}
  .diag pre{margin:0;padding:8px;font-size:12px;white-space:pre-wrap;text-align:left}
  .dg-ov{position:fixed;inset:0;z-index:400;background:#000c;display:flex;flex-direction:column}
  .dg-ov .dg-ovb{flex:1;overflow:auto;background:#fff;margin:8px;border-radius:8px;padding:10px;touch-action:pan-x pan-y pinch-zoom}
  .dg-ov .dg-ovb svg{width:100%;height:auto;min-width:600px}
  .dg-ov button{margin:8px auto 0;font-size:14px;padding:6px 16px}`;
  document.head.append(st);
  window.CAD_DIAGRAM = code => {
    const box = document.createElement("div"); box.className = "diag";
    const h = document.createElement("div"); h.className = "dg-h";
    const lab = document.createElement("span"); lab.textContent = "📈 Sơ đồ";
    const tools = document.createElement("span");
    const bZoom = document.createElement("button"); bZoom.type = "button"; bZoom.textContent = "⤢ Phóng to";
    const bSvg = document.createElement("button"); bSvg.type = "button"; bSvg.textContent = "⬇ Tải ảnh";
    const bSrc = document.createElement("button"); bSrc.type = "button"; bSrc.textContent = "</> Mã";
    tools.append(bZoom, bSvg, bSrc); h.append(lab, tools);
    const body = document.createElement("div"); body.className = "dg-b"; body.textContent = "Đang vẽ sơ đồ…";
    const src = document.createElement("pre"); src.textContent = code; src.hidden = true;
    box.append(h, body, src);
    bSrc.onclick = () => { src.hidden = !src.hidden; };
    let svgText = "";
    bZoom.onclick = () => {
      if (!svgText) return;
      const ov = document.createElement("div"); ov.className = "dg-ov";
      const b = document.createElement("div"); b.className = "dg-ovb"; b.innerHTML = svgText;
      const x = document.createElement("button"); x.type = "button"; x.textContent = "✕ Đóng"; x.onclick = () => ov.remove();
      ov.append(x, b); document.body.append(ov);
    };
    bSvg.onclick = async () => {
      if (!svgText) return;
      // xuất PNG (mở được trên iPhone/Word), lỗi thì tải SVG
      try {
        const svgEl = body.querySelector("svg"); const vb = svgEl.viewBox.baseVal; const w = Math.round((vb && vb.width) || svgEl.getBoundingClientRect().width), hh = Math.round((vb && vb.height) || svgEl.getBoundingClientRect().height);
        const img = new Image(); const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgText.replace(/<svg /, '<svg xmlns="http://www.w3.org/2000/svg" '));
        await new Promise((ok, bad) => { img.onload = ok; img.onerror = bad; img.src = url; });
        const c = document.createElement("canvas"); const k = 2; c.width = w * k; c.height = hh * k; const g = c.getContext("2d");
        g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = "so-do.png"; a.click();
      } catch {
        const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([svgText], { type: "image/svg+xml" })); a.download = "so-do.svg"; a.click();
      }
    };
    load().then(async m => {
      m.initialize({ startOnLoad: false, securityLevel: "strict", theme: dark() ? "dark" : "default", fontFamily: "inherit", flowchart: { htmlLabels: false } });
      const id = "dg" + Date.now().toString(36) + (seq++);
      try {
        const r = await m.render(id, code.trim());
        svgText = r.svg; body.innerHTML = r.svg;
      } catch (e) {
        document.getElementById("d" + id)?.remove();
        body.textContent = "⚠ Không vẽ được sơ đồ này (AI viết sai cú pháp). Mã gốc ở dưới — có thể nhờ AI vẽ lại.";
        src.hidden = false; bZoom.disabled = bSvg.disabled = true;
      }
    }).catch(e => { body.textContent = "⚠ " + e.message; src.hidden = false; });
    return box;
  };
})();


/* ===== v4.2.0: Gọn giao diện điện thoại · chỉ giữ file hoàn thiện · AI gửi được file và ảnh ===== */
(() => {
  const st = document.createElement("style");
  st.textContent = `
.bubble .verCard{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 8px!important}
.bubble .verCard>div:first-child{flex:1;min-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bubble .verCard>div:last-child{margin-top:0!important}
.bubble .date .expx{display:inline-flex;gap:4px;margin:0 0 0 8px;vertical-align:middle}
.bubble .date .expx button{font-size:11px!important;padding:1px 7px!important;min-height:0!important;height:22px;border-radius:6px}
.cb .cbdl{font-weight:600}
.cbimg{margin:6px 0;max-width:100%;background:#fff;border-radius:8px;padding:6px;display:block}
.cbimg img{max-width:100%;height:auto;display:block;margin:auto}
.mdimg{max-width:100%;border-radius:8px;margin:6px 0;display:block}
.mdfig{margin:8px 0}.mdfig img{max-height:360px;object-fit:contain;background:#0001}.mdfig figcaption{font-size:12px;opacity:.7;margin-top:2px}
@media (max-width:850px){
  header.top{padding:calc(4px + env(safe-area-inset-top)) 8px 4px!important;min-height:0!important;height:auto!important;flex-wrap:nowrap!important;gap:6px!important}
  header.top>div:first-child{flex:none}
  header.top>div:first-child>b,header.top .private{display:none!important}
  header.top .hamb{width:36px!important;height:36px!important;min-height:0!important;padding:0!important;margin:0!important}
  header.top button{min-height:0!important}
  #themeBtn{width:36px!important;height:36px!important;padding:0!important;margin-left:6px!important;border-radius:10px!important;text-align:center!important}
  #themeBtn .tt42{display:none}
  header.top .mtabs{flex:1;padding:0!important;gap:6px!important;margin:0!important}
  .mtabs button{height:36px!important;min-height:0!important;padding:0 6px!important;font-size:14px!important;border-radius:10px!important}
  .cb .cbh{flex-wrap:wrap;gap:4px!important;padding:4px 6px!important}
  .cb .cbh button{font-size:12px!important;padding:2px 8px!important;min-height:0!important;height:28px}
  .cb .cbh .cbl{font-size:12.5px!important;flex:1 1 100%;order:-1}
  .pchat>.head{display:none!important}
  #messages{font-size:15px!important;line-height:1.5!important}
  #messages .bubble{font-size:15px!important}
  #messages .bubble p{margin:6px 0!important}
  .composer textarea#prompt{min-height:44px!important;max-height:30vh;font-size:15px!important}
  #autoInfo,#fileInfo{font-size:10.5px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:2px 0 0!important}
  #fileInfo:empty,#fileInfo.none{display:none}
}`;
  document.head.append(st);

  const EXT = { lisp:"lsp", autolisp:"lsp", lsp:"lsp", typescript:"ts", ts:"ts", javascript:"js", js:"js", html:"html", css:"css", python:"py", py:"py", vb:"bas", vba:"bas", vbnet:"vb", bas:"bas", vbs:"vbs", vbscript:"vbs", csv:"csv", json:"json", xml:"xml", sql:"sql", dcl:"dcl", scr:"scr", md:"md", markdown:"md", txt:"txt", text:"txt", svg:"svg", yaml:"yaml", yml:"yml", bat:"bat", cmd:"bat", ps1:"ps1", powershell:"ps1", sh:"sh", bash:"sh", ini:"ini", tsv:"tsv", hta:"hta", c:"c", cpp:"cpp", cs:"cs", java:"java" };
  const FNAME = /([\w\-.()\u00C0-\u1EF9]+\.(lsp|lisp|ts|tsx|js|mjs|html?|css|py|bas|cls|frm|vbs|vb|csv|tsv|json|xml|sql|dcl|scr|md|txt|svg|ya?ml|bat|ps1|sh|ini|cfg|hta|c|cpp|cs|java|lin|pat|mnl))\b/gi;
  const save = (name, data, type) => { const bl = data instanceof Blob ? data : new Blob([data], { type: type || "text/plain;charset=utf-8" }); const a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  const svgPng = (svg, name) => new Promise((res, rej) => {
    const im = new Image(); const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    im.onload = () => { const k = 2, w = im.naturalWidth || 800, h = im.naturalHeight || 600; const c = document.createElement("canvas"); c.width = w * k; c.height = h * k; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); c.toBlob(b => { if (b) { save(name, b); res(); } else rej(Error("Không tạo được PNG")); }, "image/png"); };
    im.onerror = () => rej(Error("SVG lỗi, không vẽ được")); im.src = url;
  });
  const isNoise = t => /^\s*✅\s*Web đối chiếu với bản trước|^\s*_?Web đã tự kiểm tra/.test(t);

  function guessName(cb, lang) {
    let n = "";
    const m0 = (lang || "").match(FNAME); if (m0) n = m0[m0.length - 1];
    if (!n) { let p = cb.previousElementSibling, hops = 0; while (p && hops < 1 && !n) { if (!p.classList.contains("cb")) { const ms = (p.textContent || "").match(FNAME); if (ms) n = ms[ms.length - 1]; } p = p.previousElementSibling; hops++; } }
    if (!n) { const ext = EXT[(lang || "").toLowerCase().split(/\s/)[0]] || "txt"; n = (ext === "lsp" && window.CAD_CODE_NAME ? String(window.CAD_CODE_NAME).replace(/\s*\(.*?\)\s*/g, "") : "file." + ext); if (!/\.\w+$/.test(n)) n += "." + ext; }
    return n.replace(/[\\/:*?"<>|]/g, "_");
  }

  function tidy() {
    document.querySelectorAll("#messages .bubble.assistant").forEach(b => {
      // 1. bỏ dòng "Web đối chiếu…", "Web đã tự kiểm tra…"
      b.querySelectorAll("p,li,em,div.note").forEach(el => { if (!el.dataset.t42 && isNoise(el.textContent || "")) { el.style.display = "none"; el.dataset.t42 = 1; } });
      const hasFile = !!b.querySelector(".verCard,.histBtn");
      // 2. khối code
      b.querySelectorAll(".cb").forEach(cb => {
        const labEl = cb.querySelector(".cbl"); const lab = (labEl && labEl.textContent || "").replace(/^📄\s*/, "");
        const lang = lab.replace(/\s*·\s*[\d.,]+\s*dòng\s*$/, "").trim();
        const pre = cb.querySelector("pre"); let code = pre ? pre.textContent : "";
        const isLisp = /^(lisp|autolisp|lsp|patch)?$/i.test(lang.split(/\s/)[0] || "") && /\(\s*defun|SEARCH|REPLACE|\(setq/i.test(code);
        if (hasFile && isLisp) { cb.style.display = "none"; return; }
        if (cb.dataset.t42) return; cb.dataset.t42 = 1;
        const h = cb.querySelector(".cbh"); if (!h) return;
        const name = guessName(cb, lang);
        const dl = document.createElement("button"); dl.type = "button"; dl.className = "cbdl"; dl.textContent = "⬇ Tải"; dl.title = "Tải file " + name;
        dl.onclick = () => save(name, code);
        const tools = h.querySelector("div") || h; tools.prepend(dl);
        if (labEl) labEl.textContent = "📄 " + name + " · " + code.split("\n").length + " dòng";
        const isChart = /^chart$/i.test(lang.split(/\s/)[0]) && typeof OFX !== "undefined" && OFX.chartSvg;
        let svgCode = null; if (isChart) { try { svgCode = OFX.chartSvg(code); } catch (e) { svgCode = null; } }
        else if (/^svg$/i.test(lang.split(/\s/)[0]) || (/^\s*<svg[\s>]/i.test(code) && /<\/svg>\s*$/i.test(code))) { try { svgCode = typeof OFX !== "undefined" && OFX.fixSvg ? OFX.fixSvg(code) : code.trim(); } catch (e) { svgCode = code.trim(); } }
        if (svgCode) {
          const code0 = code; code = svgCode;
          const box = document.createElement("div"); box.className = "cbimg"; const im = document.createElement("img"); im.alt = name; im.className = "zoomable";
          im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(code.trim());
          if (isChart) { pre.textContent = code0; if (labEl) labEl.textContent = "📊 Biểu đồ"; } im.onerror = () => { box.textContent = "⚠ Ảnh SVG lỗi, không hiện được."; };
          box.append(im); cb.before(box);
          const png = document.createElement("button"); png.type = "button"; png.textContent = "⬇ PNG"; png.onclick = () => svgPng(code.trim(), name.replace(/\.svg$/i, "") + ".png").catch(e => { try { toast(e.message); } catch {} });
          tools.prepend(png); dl.textContent = "⬇ SVG"; dl.onclick = () => save(name.replace(/\.\w+$/, "") + ".svg", code);
        }
      });
      // 3. ảnh markdown ![..](url)
      b.querySelectorAll("p").forEach(p => {
        if (p.dataset.i42) return; p.dataset.i42 = 1;
        const t = p.textContent || ""; if (!/!\[[^\]]*\]\(\s*(https?:|data:image\/|web\s*:|ai\s*:)[^)]+\)/i.test(t) || p.querySelector("img")) return;
        const re = /!\[([^\]]*)\]\(\s*((?:https?:|data:image\/)[^)\s]+|(?:web|ai)\s*:[^)]+)\)/gi; let m, last = 0; const frag = document.createDocumentFragment();
        while ((m = re.exec(t))) { if (m.index > last) frag.append(t.slice(last, m.index)); const fig = document.createElement("figure"); fig.className = "mdfig"; const im = document.createElement("img"); const mk = /^(web|ai)\s*:\s*(.+)$/i.exec(m[2].trim()); im.src = mk ? "/api/img?src=" + mk[1].toLowerCase() + "&q=" + encodeURIComponent(mk[2].trim()) : m[2]; im.alt = m[1]; im.className = "mdimg zoomable"; im.loading = "lazy";
          const cap = document.createElement("figcaption"); cap.textContent = m[1] + (mk ? (mk[1].toLowerCase() === "ai" ? " · đang vẽ ảnh mô phỏng…" : " · đang tìm ảnh…") : ""); im.onload = () => { cap.textContent = m[1] + (mk ? (mk[1].toLowerCase() === "ai" ? " · ảnh mô phỏng (AI)" : " · ảnh web") : ""); }; im.onerror = () => { cap.textContent = "⚠ " + m[1] + ": không lấy được ảnh"; im.remove(); }; if (im.complete && im.naturalWidth) im.onload();
          fig.append(im, cap); frag.append(fig); last = re.lastIndex; }
        if (last < t.length) frag.append(t.slice(last)); p.textContent = ""; p.append(frag);
      });
      // 4. Word/Excel: đưa vào dòng giờ cho gọn; có file hoàn thiện thì bỏ Word
      const ex = b.querySelector(":scope > .expx"), dt = b.querySelector(":scope > .date");
      if (ex && dt) {
        if (hasFile) { [...ex.children].forEach((x, i, arr) => { if (/Word/.test(x.textContent) || (x.classList.contains("expdl") && arr[i - 1] && /Word/.test(arr[i - 1].textContent))) x.remove(); }); }
        if (ex.children.length) dt.append(ex); else ex.remove();
      }
      // 5. thẻ file: luôn để cuối, ngay trên dòng giờ
      const vc = b.querySelector(":scope > .verCard, :scope > .histBtn"); if (vc && dt && vc.nextElementSibling !== dt && dt.parentNode === b) b.insertBefore(vc, dt);
    });
    const fi = document.getElementById("fileInfo"); if (fi) fi.classList.toggle("none", /^Không có file đính kèm\.?$/.test(fi.textContent.trim()));
  }
  // v4.4.0: nút 🌐 tra web — bật thì AI tìm số liệu trên web trước khi trả lời
  const webBtn = () => { const at = document.getElementById("attach"); if (!at || document.getElementById("webBtn")) return; const b = document.createElement("button"); b.id = "webBtn"; b.type = "button";
    const on = () => { try { return localStorage.getItem("webSearch") === "1"; } catch (e) { return false; } };
    const paint = () => { const v = on(); b.textContent = "🌐"; b.setAttribute("aria-pressed", v ? "true" : "false"); b.title = v ? "Đang bật tra web: AI tìm số liệu, thông số, giá… trên web rồi mới trả lời (có ghi nguồn). Bấm để tắt." : "Bật để AI tra web trước khi trả lời (số liệu, thông số, giá, tiêu chuẩn). Khi bạn viết 'tìm trên web', 'làm slide', 'biểu đồ'… web cũng tự tra."; b.style.cssText = "width:40px;height:40px;min-height:0;padding:0;border-radius:50%;font-size:18px;flex:none;line-height:1;" + (v ? "background:#2e6faf;border-color:#5b9be0;box-shadow:0 0 0 2px #2e6faf55" : "opacity:.75"); };
    b.onclick = () => { try { localStorage.setItem("webSearch", on() ? "0" : "1"); } catch (e) {} paint(); try { toast(on() ? "Đã bật tra web cho các câu hỏi sau" : "Đã tắt tra web"); } catch (e) {} };
    paint(); at.after(b); };
  webBtn(); setTimeout(webBtn, 800);
  const mq42 = window.matchMedia("(max-width:850px)");
  const placeTabs = () => { const tabs = document.querySelector(".mtabs"), top = document.querySelector("header.top"), first = top && top.firstElementChild; if (!tabs || !top) return; if (mq42.matches) { if (tabs.parentNode !== top) first.after(tabs); } else if (tabs.parentNode === top) top.after(tabs); };
  let tb42 = null;
  const wrapTheme = () => { if (!tb42 || tb42.querySelector(".tt42")) return; const t = tb42.textContent || ""; const m = /^(\S+)\s+(.*)$/.exec(t); if (!m) return; tb42.textContent = ""; const a = document.createElement("span"); a.textContent = m[1]; const b = document.createElement("span"); b.className = "tt42"; b.textContent = " " + m[2]; tb42.append(a, b); };
  const initTheme = (n) => { tb42 = document.getElementById("themeBtn"); if (tb42) { wrapTheme(); new MutationObserver(wrapTheme).observe(tb42, { childList: true }); } else if (n < 20) setTimeout(() => initTheme(n + 1), 250); };
  initTheme(0);
  placeTabs(); if (mq42.addEventListener) mq42.addEventListener("change", placeTabs);
  const msgs = document.getElementById("messages");
  if (msgs) new MutationObserver(() => { clearTimeout(tidy.t); tidy.t = setTimeout(tidy, 120); }).observe(msgs, { childList: true, subtree: true });
  const fi = document.getElementById("fileInfo"); if (fi) new MutationObserver(tidy).observe(fi, { childList: true, characterData: true, subtree: true });
  tidy();
})();
