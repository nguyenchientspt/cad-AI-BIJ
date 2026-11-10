(() => {
  const style = document.createElement("style");
  style.textContent = `
    .analysis-status{display:none!important}
    .bubble.pending{font-size:13px!important;min-height:auto;padding:9px 14px;background:#172335;border:1px solid #3a5271;border-radius:10px;color:#a9caff;display:inline-flex;align-items:center;gap:8px}
    .bubble.pending::before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;background:#83b9ff;animation:cad-ai-pending 1s ease-in-out infinite}
    .bubble.pending::after{display:none!important}
    @keyframes cad-ai-pending{50%{opacity:.25;transform:scale(.75)}}
    #atts .att pre,#atts .att .ah button:not(:last-child){display:none!important}
    #atts .att .ah img,.thumbs img{cursor:zoom-in}
    .attachment-card,.saved-files a{display:inline-flex;align-items:center;gap:8px;max-width:100%;margin:5px 5px 2px 0;padding:7px 10px;border:1px solid #3a5271;border-radius:9px;background:#172335;color:#cbdaf0;font-size:12px;text-decoration:none}
    .attachment-card .attachment-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .attachment-card .attachment-size{color:#91a4be;white-space:nowrap;font-size:11px}
    .cad-image-preview{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:20px;background:#000d}
    .cad-image-preview[hidden]{display:none}
    .cad-image-preview img{max-width:min(96vw,1400px);max-height:88vh;object-fit:contain;border-radius:8px}
    .cad-image-preview button{position:absolute;top:14px;right:14px;font-size:18px}
  `;
  document.head.append(style);

  const preview = document.createElement("div");
  preview.className = "cad-image-preview";
  preview.hidden = true;
  preview.setAttribute("role", "dialog");
  preview.setAttribute("aria-modal", "true");
  preview.setAttribute("aria-label", "Xem trước ảnh");
  const previewImage = document.createElement("img");
  previewImage.alt = "Ảnh xem trước";
  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.textContent = "Đóng";
  preview.append(previewImage, closeButton);
  document.body.append(preview);

  function closePreview() {
    preview.hidden = true;
    previewImage.removeAttribute("src");
  }
  function openPreview(image) {
    if (!image?.src) return;
    previewImage.src = image.src;
    preview.hidden = false;
    closeButton.focus();
  }
  closeButton.addEventListener("click", closePreview);
  preview.addEventListener("click", event => {
    if (event.target === preview) closePreview();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !preview.hidden) closePreview();
  });
  document.addEventListener("click", event => {
    const image = event.target.closest?.("#atts img,.thumbs img");
    if (image) openPreview(image);
  });
  document.addEventListener("keydown", event => {
    const image = event.target.closest?.("#atts img,.thumbs img");
    if (image && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      openPreview(image);
    }
  });

  const attachmentTray = document.getElementById("atts");
  if (attachmentTray) {
    const makeImagesAccessible = () => {
      for (const image of attachmentTray.querySelectorAll("img")) {
        image.tabIndex = 0;
        image.setAttribute("role", "button");
        image.alt = "Bấm để xem trước ảnh " + (image.closest(".att")?.querySelector(".fn")?.textContent || "");
      }
    };
    makeImagesAccessible();
    new MutationObserver(makeImagesAccessible).observe(attachmentTray, { childList: true, subtree: true });
  }

  const originalBubble = window.bubble;
  if (typeof originalBubble !== "function") return;
  function decorateAttachments(element) {
    for (const details of element.querySelectorAll("details")) {
      const summary = details.querySelector("summary");
      const label = summary?.textContent || "Tệp đính kèm";
      const card = document.createElement("div");
      card.className = "attachment-card";
      const icon = document.createElement("span");
      icon.textContent = "📄";
      const name = document.createElement("span");
      name.className = "attachment-name";
      name.textContent = label.replace(/^📎\s*/, "").split(" · ")[0];
      const size = document.createElement("span");
      size.className = "attachment-size";
      const match = label.match(/·\s*([^·]+)\s*\(bấm để xem/);
      size.textContent = match ? match[1].trim() : "";
      card.append(icon, name, size);
      details.replaceWith(card);
    }
  }
  window.bubble = function (role, content, stamp, note, images, files) {
    const element = originalBubble(role, content, stamp, note, images, files);
    decorateAttachments(element);
    if (role === "assistant" && note) {
      if (typeof toast === "function") toast("AI đã trả lời xong.");
    }
    return element;
  };
  for (const element of document.querySelectorAll("#messages .bubble")) decorateAttachments(element);

  const previousFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const requestUrl = new URL(typeof input === "string" ? input : input.url, location.href);
    try {
      return await previousFetch(input, init);
    } catch (error) {
      if (requestUrl.pathname === "/api/chat" && error instanceof TypeError) {
        throw new Error("Mất kết nối trong lúc gửi. Yêu cầu có thể vẫn đang chạy trên máy chủ và sẽ được lưu vào lịch sử nếu bật lưu chat. Đừng gửi lại ngay để tránh tính token hai lần.");
      }
      throw error;
    }
  };
})();
