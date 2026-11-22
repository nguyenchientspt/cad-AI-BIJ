/* CAD AI Private - Quyen ghi chu nhanh (notes) v3.5.1
 * Luu tren Cloudflare D1 qua /api/notes; nút nổi 📝 mở sổ ghi chú đè lên giao diện.
 * Có thể thu nhỏ / mở rộng: bấm nút 📝 để mở sổ, bấm Đóng / ESC / bấm nền để thu nhỏ lại thành nút.
 * v3.5.1: sắp xếp thứ tự — 4 kiểu (mới cập nhật / ngày tạo / tên A→Z / tự kéo thả),
 *          thứ tự tự chọn lưu trên Cloudflare D1 (cột sort_order) nên đồng bộ mọi thiết bị.
 */
(() => {
  "use strict";
  const MAX_CHARS = 200000;
  const COLORS = { yellow: "#ffd166", blue: "#61a8ff", green: "#65d6a2", red: "#ff6b6b", purple: "#c39bff" };
  const COLOR_NAMES = { yellow: "Vàng", blue: "Xanh", green: "Lục", red: "Đỏ", purple: "Tím" };
  const $id = (i) => document.getElementById(i);

  const style = document.createElement("style");
  style.textContent = `
    .notes-fab{position:fixed;right:12px;top:42%;z-index:240;width:46px;height:46px;border-radius:50%;
      padding:0;display:grid;place-items:center;font-size:20px;line-height:1;background:#1c2c44;
      border:1px solid #3979c1;box-shadow:0 4px 16px #0009;opacity:.92}
    .notes-fab:hover{border-color:#61a8ff;opacity:1}
    .notes-fab .cnt{position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;border-radius:9px;
      background:#285e9e;border:1px solid #3979c1;font-size:10px;line-height:16px;color:#fff;
      padding:0 4px;text-align:center}
    .notes-fab .cnt:empty{display:none}
    .notes-modal{position:fixed;inset:0;background:#000a;display:flex;align-items:center;justify-content:center;
      z-index:320;padding:14px}
    .notes-modal[hidden]{display:none}
    .nbox{background:var(--panel);border:1px solid #344b69;border-radius:12px;width:min(540px,100%);
      max-height:92vh;max-height:92dvh;display:flex;flex-direction:column;overflow:hidden;
      box-shadow:0 12px 40px #000a}
    .nhead{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 14px;
      border-bottom:1px solid var(--line);font-weight:650}
    .nhead small{color:var(--muted);font-weight:400;font-size:11px}
    .ntools{display:flex;gap:8px;align-items:center;padding:8px 14px;border-bottom:1px solid var(--line);
      font-size:12px;color:var(--muted)}
    .ntools select{background:#1c2c44;color:var(--text);border:1px solid #344b69;border-radius:7px;
      padding:3px 6px;font-size:12px;outline:none}
    .ntools small{margin-left:auto;color:var(--muted);font-size:11px}
    .nbody{overflow:auto;padding:10px 12px;display:flex;flex-direction:column;gap:4px;min-height:120px}
    .nact2{display:flex;gap:8px;justify-content:space-between;align-items:center;padding:10px 12px;
      border-top:1px solid var(--line);flex-wrap:wrap}
    .nrow{display:flex;gap:9px;align-items:stretch;width:100%;text-align:left;background:transparent;
      border-color:transparent;border-radius:8px;padding:8px 9px}
    .nrow:hover{background:#243147;border-color:#344b69}
    .nrow .grab{flex:0 0 16px;display:grid;place-items:center;cursor:grab;user-select:none;
      color:#7d90ad;font-size:12px;letter-spacing:-2px;touch-action:none;align-self:center}
    .nrow .grab:hover{color:#aebdd4}
    .nrow.dragging{opacity:.55;outline:1px dashed #3979c1;background:#1c2c44}
    .nrow .bar{width:4px;border-radius:2px;flex:0 0 4px;background:#2a3547}
    .nrow.c-yellow .bar{background:${COLORS.yellow}}.nrow.c-blue .bar{background:${COLORS.blue}}
    .nrow.c-green .bar{background:${COLORS.green}}.nrow.c-red .bar{background:${COLORS.red}}
    .nrow.c-purple .bar{background:${COLORS.purple}}
    .nrow .tx{min-width:0;flex:1}
    .nrow .t{font-size:13px;font-weight:600;color:var(--text);white-space:nowrap;overflow:hidden;
      text-overflow:ellipsis}
    .nrow .s{font-size:11px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}
    .nrow .d{font-size:10px;color:var(--muted);margin-top:2px}
    .nempty{margin:auto;text-align:center;color:var(--muted);font-size:12px;padding:18px 8px;max-width:280px}
    .ntitle{background:transparent;border:0;outline:0;color:var(--text);font-size:16px;font-weight:700;
      width:100%;padding:12px 14px 4px}
    .ncolors{display:flex;gap:8px;align-items:center;padding:6px 14px 10px;flex-wrap:wrap}
    .ncolors span{font-size:11px;color:var(--muted);margin-right:2px}
    .cdot{width:20px;height:20px;border-radius:50%;padding:0;border:2px solid transparent;background:#2a3547;
      display:grid;place-items:center;font-size:11px;color:#91a4be}
    .cdot.on{border-color:#fff;box-shadow:0 0 0 2px #3979c1}
    .ncontent{flex:1;min-height:230px;max-height:56vh;overflow:auto;background:#111822;
      border:1px solid var(--line);border-radius:9px;color:var(--text);padding:11px 13px;
      font:13px/1.6 Consolas,monospace;resize:none;outline:none;display:block;
      margin:0 14px 12px;width:calc(100% - 28px);box-sizing:border-box}
    .nfoot{display:flex;gap:8px;justify-content:space-between;align-items:center;padding:9px 14px;
      border-top:1px solid var(--line);flex-wrap:wrap}
    .nstat{font-size:11px;color:var(--muted);display:flex;gap:10px;align-items:center;flex-wrap:wrap}
    .nstat .saved{color:#65d6a2}
    .ndel{background:#3a2530;border-color:#84434c}
    .ndel:hover{border-color:#ff6b6b}
    @media(max-width:899px){.ntitle{font-size:16px}.ncontent{font-size:16px}}
  `;
  document.head.append(style);

  // ---------- Nút nổi ----------
  const fab = document.createElement("button");
  fab.type = "button";
  fab.className = "notes-fab";
  fab.title = "Sổ ghi chú (lưu trên Cloudflare)";
  fab.setAttribute("aria-label", "Mở sổ ghi chú");
  const fabIcon = document.createElement("span");
  fabIcon.textContent = "📝";
  const fabCnt = document.createElement("span");
  fabCnt.className = "cnt";
  fabCnt.textContent = "";
  fab.append(fabIcon, fabCnt);
  document.body.append(fab);

  // ---------- Modal danh sách ----------
  const modal = document.createElement("div");
  modal.className = "notes-modal";
  modal.hidden = true;
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-label", "Sổ ghi chú");
  modal.innerHTML = `
    <div class="nbox">
      <div class="nhead"><span>📝 Sổ ghi chú <small id="nCount"></small></span>
        <button type="button" id="nClose" title="Thu nhỏ lại thành nút">✕</button></div>
      <div class="ntools"><label for="nSort">Sắp xếp:</label>
        <select id="nSort">
          <option value="new">Mới cập nhật</option>
          <option value="created">Ngày tạo</option>
          <option value="title">Tên A→Z</option>
          <option value="manual">Tự kéo thả</option>
        </select>
        <small id="nHint"></small></div>
      <div class="nbody" id="nList"></div>
      <div class="nact2"><small style="color:var(--muted);font-size:11px">Lưu trên Cloudflare · đồng bộ mọi thiết bị</small>
        <button type="button" class="primary" id="nNew" style="background:#285e9e;border-color:#3979c1">＋ Ghi chú mới</button></div>
    </div>`;
  document.body.append(modal);

  // ---------- Modal soạn thảo ----------
  const editor = document.createElement("div");
  editor.className = "notes-modal";
  editor.hidden = true;
  editor.setAttribute("role", "dialog");
  editor.setAttribute("aria-modal", "true");
  editor.setAttribute("aria-label", "Soạn ghi chú");
  editor.innerHTML = `
    <div class="nbox">
      <div class="nhead"><span>✏️ Soạn ghi chú</span>
        <button type="button" id="neClose" title="Lưu và đóng">✕</button></div>
      <input class="ntitle" id="neTitle" maxlength="200" placeholder="Tiêu đề ghi chú…" autocomplete="off">
      <div class="ncolors" id="neColors"><span>Màu nhãn:</span></div>
      <textarea class="ncontent" id="neContent" placeholder="Nội dung ghi chú — dán code LISP, ghi việc cần làm, ý tưởng…" spellcheck="false"></textarea>
      <div class="nfoot">
        <span class="nstat"><span id="neChars">0 ký tự</span><span id="neSaved"></span></span>
        <span style="display:flex;gap:8px">
          <button type="button" class="ndel" id="neDel">🗑 Xóa</button>
          <button type="button" id="neDone">Đóng</button>
        </span>
      </div>
    </div>`;
  document.body.append(editor);

  const listEl = $id("nList"), countEl = $id("nCount"), sortSel = $id("nSort"), hintEl = $id("nHint");
  const titleEl = $id("neTitle"), contentEl = $id("neContent"),
        charsEl = $id("neChars"), savedEl = $id("neSaved"), colorsEl = $id("neColors");
  let cur = null;          // ghi chú đang mở: {id,title,content,color,...}
  let saveTimer = null;    // hẹn giờ tự lưu
  let dirty = false;       // có thay đổi chưa lưu
  let listOpen = false;
  let cache = [];          // danh sách ghi chú mới nhất từ máy chủ
  let justDragged = false; // chặn mở ghi chú ngay sau khi kéo xong

  // ---------- Sắp xếp ----------
  const SORT_KEYS = ["new", "created", "title", "manual"];
  let sortMode = "new";
  try {
    const s = localStorage.getItem("notesSort");
    if (s && SORT_KEYS.includes(s)) sortMode = s;
  } catch {}
  const COLL = new Intl.Collator("vi", { numeric: true, sensitivity: "base" });
  const byDateDesc = (k) => (a, b) => (a[k] < b[k] ? 1 : a[k] > b[k] ? -1 : 0);
  const SORTS = {
    new: byDateDesc("updated_at"),
    created: byDateDesc("created_at"),
    title: (a, b) => COLL.compare(a.title || "", b.title || ""),
    manual: (a, b) =>
      (Number(a.sort_order || 0) - Number(b.sort_order || 0)) || byDateDesc("updated_at")(a, b)
  };
  sortSel.value = sortMode;
  hintEl.textContent = sortMode === "manual" ? "Kéo ⋮⋮ đầu dòng để sắp xếp" : "";
  sortSel.addEventListener("change", () => {
    sortMode = sortSel.value;
    try { localStorage.setItem("notesSort", sortMode); } catch {}
    hintEl.textContent = sortMode === "manual" ? "Kéo ⋮⋮ đầu dòng để sắp xếp" : "";
    render();
  });

  async function saveOrder() {
    const ids = [...listEl.querySelectorAll(".nrow")].map((r) => r.dataset.id).filter(Boolean);
    if (!ids.length) return;
    try {
      await api("/api/notes/reorder", { method: "POST", body: JSON.stringify({ ids }) });
      ids.forEach((nid, i) => { const n = cache.find((x) => x.id === nid); if (n) n.sort_order = i; });
      toast("Đã lưu thứ tự ✓");
    } catch (e) { toast("Không lưu được thứ tự: " + e.message); }
  }

  // Kéo thả đổi thứ tự (chuột + cảm ứng qua Pointer Events;
  // listener gắn lên document để bắt trọn cả lúc con trỏ rời khỏi tay kéo)
  function attachDrag(row, handle) {
    let startY = 0, moved = false;
    const rowsInList = () => [...listEl.querySelectorAll(".nrow")];
    const onMove = (e) => {
      if (!moved && Math.abs(e.clientY - startY) < 4) return;
      moved = true;
      const rect = listEl.getBoundingClientRect();
      if (e.clientY < rect.top + 20) listEl.scrollTop -= 14;
      else if (e.clientY > rect.bottom - 20) listEl.scrollTop += 14;
      let target = null;
      for (const r of rowsInList()) {
        if (r === row) continue;
        const b = r.getBoundingClientRect();
        if (e.clientY < b.top + b.height / 2) { target = r; break; }
      }
      if (target) listEl.insertBefore(row, target);
      else listEl.append(row);
    };
    const onFinish = () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onFinish);
      document.removeEventListener("pointercancel", onFinish);
      row.classList.remove("dragging");
      if (!moved) return;
      justDragged = true;
      setTimeout(() => { justDragged = false; }, 350);
      saveOrder();
    };
    handle.addEventListener("pointerdown", (e) => {
      if (sortMode !== "manual") return;
      e.preventDefault(); e.stopPropagation();
      startY = e.clientY; moved = false;
      row.classList.add("dragging");
      document.addEventListener("pointermove", onMove);
      document.addEventListener("pointerup", onFinish);
      document.addEventListener("pointercancel", onFinish);
    });
    handle.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); });
  }

  function fmtDate(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return "";
    const p = (n) => String(n).padStart(2, "0");
    const sameYear = d.getFullYear() === new Date().getFullYear();
    return p(d.getDate()) + "/" + p(d.getMonth() + 1) + (sameYear ? " " : "/" + d.getFullYear()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }
  function fmtNum(n) { return Number(n || 0).toLocaleString("vi-VN"); }

  function buildRow(n) {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "nrow" + (n.color ? " c-" + n.color : "");
    row.dataset.id = n.id;
    const bar = document.createElement("span"); bar.className = "bar";
    const tx = document.createElement("span"); tx.className = "tx";
    const t = document.createElement("div"); t.className = "t"; t.textContent = n.title || "Ghi chú chưa đặt tên";
    const s = document.createElement("div"); s.className = "s";
    s.textContent = n.snippet ? String(n.snippet).trim() : (n.chars ? "…" : "(trống)");
    const dmeta = document.createElement("div"); dmeta.className = "d";
    dmeta.textContent = fmtDate(n.updated_at) + " · " + fmtNum(n.chars) + " ký tự";
    tx.append(t, s, dmeta);
    row.append(bar, tx);
    if (sortMode === "manual") {
      const grab = document.createElement("span");
      grab.className = "grab";
      grab.textContent = "⋮⋮";
      grab.title = "Kéo để sắp xếp thứ tự";
      row.prepend(grab);
      attachDrag(row, grab);
    }
    row.onclick = () => {
      if (justDragged) { justDragged = false; return; }
      openEditor(n.id).catch((e) => toast(e.message));
    };
    return row;
  }

  function render() {
    const notes = [...cache].sort(SORTS[sortMode] || SORTS.new);
    listEl.textContent = "";
    fabCnt.textContent = notes.length ? (notes.length > 99 ? "99+" : String(notes.length)) : "";
    countEl.textContent = notes.length ? "· " + notes.length + " ghi chú" : "";
    if (!notes.length) {
      const e = document.createElement("div");
      e.className = "nempty";
      e.textContent = "Chưa có ghi chú nào. Bấm “＋ Ghi chú mới” để tạo ghi chú đầu tiên.";
      listEl.append(e);
      return;
    }
    for (const n of notes) listEl.append(buildRow(n));
  }

  // ---------- Danh sách ----------
  async function loadList() {
    listEl.textContent = "Đang tải…";
    try {
      const d = await api("/api/notes");
      cache = d.notes || [];
      render();
    } catch (e) {
      cache = [];
      listEl.textContent = "";
      const el = document.createElement("div");
      el.className = "nempty";
      el.textContent = "Chưa tải được danh sách ghi chú: " + (e && e.message ? e.message : "lỗi kết nối");
      listEl.append(el);
    }
  }

  function openList() {
    listOpen = true;
    modal.hidden = false;
    loadList();
  }
  function closeList() {
    listOpen = false;
    modal.hidden = true;
  }

  // ---------- Soạn thảo ----------
  function setColorDots() {
    colorsEl.querySelectorAll(".cdot").forEach((b) => b.remove());
    const mk = (key, hex, label) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "cdot" + (cur && cur.color === key ? " on" : "");
      b.title = label;
      b.setAttribute("aria-label", "Màu " + label);
      if (hex) b.style.background = hex;
      else b.textContent = "∅";
      b.onclick = async () => {
        if (!cur || cur.color === key) return;
        cur.color = key;
        setColorDots();
        try { await api("/api/notes/" + cur.id, { method: "PATCH", body: JSON.stringify({ color: key }) }); }
        catch (e) { toast(e.message); }
      };
      colorsEl.append(b);
    };
    mk("", null, "Không màu");
    for (const k of Object.keys(COLORS)) mk(k, COLORS[k], COLOR_NAMES[k]);
  }

  function updateChars() {
    const n = contentEl.value.length;
    charsEl.textContent = fmtNum(n) + " ký tự" + (n > MAX_CHARS * 0.9 ? " (tối đa " + fmtNum(MAX_CHARS) + ")" : "");
    charsEl.style.color = n > MAX_CHARS ? "#ff6b6b" : "";
  }

  function scheduleSave() {
    dirty = true;
    savedEl.textContent = "…";
    savedEl.className = "";
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flushSave, 900);
  }

  async function flushSave() {
    clearTimeout(saveTimer);
    if (!cur || !dirty) return;
    const payload = { title: titleEl.value.trim() || "Ghi chú chưa đặt tên", content: contentEl.value };
    dirty = false;
    try {
      await api("/api/notes/" + cur.id, { method: "PATCH", body: JSON.stringify(payload) });
      cur.title = payload.title; cur.content = payload.content;
      savedEl.textContent = "Đã lưu ✓";
      savedEl.className = "saved";
    } catch (e) {
      dirty = true;
      savedEl.textContent = "Lưu lỗi";
      savedEl.className = "";
      toast(e.message);
    }
  }

  async function openEditor(noteId) {
    if (cur && dirty) await flushSave().catch(() => {});
    const d = await api("/api/notes/" + noteId);
    cur = d.note;
    titleEl.value = cur.title || "";
    contentEl.value = cur.content || "";
    setColorDots();
    updateChars();
    savedEl.textContent = "";
    savedEl.className = "";
    dirty = false;
    editor.hidden = false;
    setTimeout(() => {
      if (window.matchMedia("(min-width: 900px)").matches) titleEl.focus();
      else contentEl.focus();
    }, 50);
  }

  async function newNote() {
    if (cur && dirty) await flushSave().catch(() => {});
    try {
      const d = await api("/api/notes", { method: "POST", body: JSON.stringify({}) });
      cur = d;
      titleEl.value = "";
      contentEl.value = "";
      setColorDots();
      updateChars();
      savedEl.textContent = "Đã tạo ✓";
      savedEl.className = "saved";
      dirty = false;
      editor.hidden = false;
      setTimeout(() => titleEl.focus(), 50);
    } catch (e) { toast(e.message); }
  }

  async function closeEditor() {
    await flushSave().catch(() => {});
    cur = null;
    editor.hidden = true;
    await loadList();
  }

  async function deleteNote() {
    if (!cur) return;
    if (!confirm('Xóa ghi chú "' + (cur.title || "Ghi chú chưa đặt tên") + '"?\nKhông khôi phục được.')) return;
    try {
      await api("/api/notes/" + cur.id, { method: "DELETE" });
      cur = null; dirty = false;
      editor.hidden = true;
      toast("Đã xóa ghi chú");
      await loadList();
    } catch (e) { toast(e.message); }
  }

  // ---------- Sự kiện ----------
  // v3.6: bong bóng nổi kéo-thả như bong bóng chat (Messenger): kéo đi đâu cũng được, thả ra tự hút vào mép gần nhất, nhớ vị trí.
  (function makeBubble() {
    const st = document.createElement("style");
    st.textContent = ".notes-fab{touch-action:none;user-select:none;-webkit-user-select:none;transition:left .22s cubic-bezier(.2,.9,.3,1.2),top .22s cubic-bezier(.2,.9,.3,1.2),transform .15s,opacity .2s}.notes-fab.drag{transition:none;transform:scale(1.12);box-shadow:0 8px 24px #0009;opacity:1}.notes-fab.idle{opacity:.55}";
    document.head.append(st);
    const KEY = "notesFabPos", M = 8;
    const size = () => fab.offsetWidth || 46;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const place = (x, y) => { fab.style.left = x + "px"; fab.style.top = y + "px"; fab.style.right = "auto"; fab.style.bottom = "auto"; };
    const snap = (x, y, save) => {
      const W = window.innerWidth, H = window.innerHeight, sz = size();
      const side = x + sz / 2 < W / 2 ? "L" : "R";
      const nx = side === "L" ? M : W - sz - M, ny = clamp(y, M, H - sz - M);
      place(nx, ny);
      if (save) try { localStorage.setItem(KEY, JSON.stringify({ side, ry: ny / Math.max(1, H - sz) })); } catch {}
    };
    const restore = () => {
      let p = null; try { p = JSON.parse(localStorage.getItem(KEY) || "null"); } catch {}
      const W = window.innerWidth, H = window.innerHeight, sz = size();
      if (p && (p.side === "L" || p.side === "R")) snap(p.side === "L" ? 0 : W, clamp(p.ry, 0, 1) * (H - sz), false);
      else snap(W, H * 0.42, false);
    };
    let idleT; const wake = () => { fab.classList.remove("idle"); clearTimeout(idleT); idleT = setTimeout(() => fab.classList.add("idle"), 3000); };
    let start = null, moved = false, suppress = false;
    fab.addEventListener("pointerdown", e => {
      if (e.button !== undefined && e.button !== 0) return;
      const r = fab.getBoundingClientRect();
      start = { px: e.clientX, py: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top, id: e.pointerId };
      moved = false; wake();
    });
    window.addEventListener("pointermove", e => {
      if (!start || e.pointerId !== start.id) return;
      if (!moved && Math.hypot(e.clientX - start.px, e.clientY - start.py) < 6) return;
      if (!moved) { moved = true; fab.classList.add("drag"); try { fab.setPointerCapture(start.id); } catch {} }
      const sz = size();
      place(clamp(e.clientX - start.ox, 0, window.innerWidth - sz), clamp(e.clientY - start.oy, 0, window.innerHeight - sz));
      e.preventDefault();
    }, { passive: false });
    const end = e => {
      if (!start || (e && e.pointerId !== start.id)) return;
      if (moved) { const r = fab.getBoundingClientRect(); fab.classList.remove("drag"); snap(r.left, r.top, true); suppress = true; setTimeout(() => { suppress = false; }, 50); }
      start = null; wake();
    };
    window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end);
    window.addEventListener("resize", restore);
    fab.addEventListener("mouseenter", wake);
    restore(); wake();
    fab._wasDragged = () => suppress;
  })();
  fab.onclick = e => { if (fab._wasDragged && fab._wasDragged()) { e.preventDefault(); return; } if (listOpen) closeList(); else openList(); };
  modal.addEventListener("click", (e) => { if (e.target === modal) closeList(); });
  $id("nClose").onclick = closeList;
  $id("nNew").onclick = () => newNote().catch(() => {});
  $id("neClose").onclick = () => closeEditor().catch(() => {});
  $id("neDone").onclick = () => closeEditor().catch(() => {});
  $id("neDel").onclick = deleteNote;
  editor.addEventListener("click", (e) => { if (e.target === editor) closeEditor().catch(() => {}); });
  titleEl.addEventListener("input", scheduleSave);
  contentEl.addEventListener("input", () => { updateChars(); scheduleSave(); });
  titleEl.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); contentEl.focus(); } });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!editor.hidden) closeEditor().catch(() => {});
    else if (!modal.hidden) closeList();
  });
  // Lưu dở khi rời trang / ẩn tab
  const flushQuiet = () => { if (cur && dirty) flushSave().catch(() => {}); };
  window.addEventListener("pagehide", flushQuiet);
  document.addEventListener("visibilitychange", () => { if (document.hidden) flushQuiet(); });

  // Hiện số ghi chú trên nút ngay khi tải trang (bỏ qua nếu máy chủ chưa cập nhật)
  (async () => {
    try {
      const d = await api("/api/notes");
      const n = (d.notes || []).length;
      fabCnt.textContent = n ? (n > 99 ? "99+" : String(n)) : "";
    } catch { /* máy chủ cũ chưa có /api/notes */ }
  })();
})();
