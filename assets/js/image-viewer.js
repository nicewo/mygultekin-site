(() => {
  const galleries = {
    "myg-electrical": [
      ["assets/images/apps/myg-electrical/eplan-gorunum.webp","Elektrik şeması düzenleme"],
      ["assets/images/apps/myg-electrical/pdf-sema.webp","PDF şema çıktısı"],
      ["assets/images/apps/myg-electrical/pdf-kapak.webp","Proje PDF kapağı"]
    ],
    "myg-com-manager": [
      ["assets/images/apps/myg-com-manager/01-seri-terminal.webp","Seri terminal"],
      ["assets/images/apps/myg-com-manager/02-modbus-rtu.webp","Modbus RTU"]
    ],
    "myg-hmi-vnc-panel": [
      ["assets/images/apps/myg-hmi-vnc-panel/01-hmi-yonlendirme.webp","HMI yönlendirme"],
      ["assets/images/apps/myg-hmi-vnc-panel/02-pencere-paylasimi.webp","Pencere paylaşımı"]
    ],
    "myg-siparis-form": [
      ["assets/images/apps/myg-siparis-form/01-genel-bakis.webp","Genel bakış"],
      ["assets/images/apps/myg-siparis-form/02-liste-duzenleme.webp","Liste düzenleme"],
      ["assets/images/apps/myg-siparis-form/03-malzeme-katalogu.webp","Malzeme kataloğu"]
    ],
    "myg-mobilemonitor": [
      ["assets/images/myg-mobilemonitor-icon.svg","MyG MobileMonitor"]
    ]
  };

  let modal, currentItems = [], currentIndex = 0, lastFocus = null;
  const createModal = () => {
    if (modal) return modal;
    modal = document.createElement("div");
    modal.className = "image-viewer";
    modal.hidden = true;
    modal.setAttribute("role","dialog");
    modal.setAttribute("aria-modal","true");
    modal.setAttribute("aria-label","Uygulama görsel görüntüleyici");
    modal.innerHTML = `
      <div class="viewer-panel">
        <div class="viewer-top"><span class="viewer-counter"></span><button class="viewer-close" type="button" aria-label="Kapat">×</button></div>
        <button class="viewer-arrow viewer-prev" type="button" aria-label="Önceki görsel">‹</button>
        <div class="viewer-stage"><img class="viewer-image" alt=""><div class="viewer-caption"></div></div>
        <button class="viewer-arrow viewer-next" type="button" aria-label="Sonraki görsel">›</button>
        <div class="viewer-thumbs" aria-label="Görsel küçük resimleri"></div>
      </div>`;
    document.body.appendChild(modal);
    modal.addEventListener("click", e => { if (e.target === modal) close(); });
    modal.querySelector(".viewer-close").addEventListener("click", close);
    modal.querySelector(".viewer-prev").addEventListener("click", () => show(currentIndex - 1));
    modal.querySelector(".viewer-next").addEventListener("click", () => show(currentIndex + 1));
    document.addEventListener("keydown", e => {
      if (modal.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(currentIndex - 1);
      if (e.key === "ArrowRight") show(currentIndex + 1);
    });
    return modal;
  };
  const show = index => {
    currentIndex = (index + currentItems.length) % currentItems.length;
    const img = modal.querySelector(".viewer-image");
    const item = currentItems[currentIndex];
    img.src = item[0]; img.alt = item[1];
    modal.querySelector(".viewer-caption").textContent = item[1];
    modal.querySelector(".viewer-counter").textContent = String(currentIndex + 1).padStart(2,"0") + " / " + String(currentItems.length).padStart(2,"0");
    modal.querySelector(".viewer-prev").hidden = currentItems.length < 2;
    modal.querySelector(".viewer-next").hidden = currentItems.length < 2;
    modal.querySelector(".viewer-thumbs").hidden = currentItems.length < 2;
    modal.querySelectorAll(".viewer-thumb").forEach((b,i) => {
      b.classList.toggle("active",i===currentIndex);
      b.setAttribute("aria-current",i===currentIndex ? "true" : "false");
    });
    const active = modal.querySelector(".viewer-thumb.active");
    if (active) active.scrollIntoView({block:"nearest",inline:"center"});
  };
  const open = (items,index=0) => {
    createModal(); currentItems=items; lastFocus=document.activeElement;
    const thumbs=modal.querySelector(".viewer-thumbs");
    thumbs.replaceChildren();
    items.forEach((item,i) => {
      const b=document.createElement("button");
      b.type="button"; b.className="viewer-thumb"; b.setAttribute("aria-label",item[1]);
      const im=document.createElement("img"); im.src=item[0]; im.alt="";
      b.appendChild(im); b.addEventListener("click",()=>show(i)); thumbs.appendChild(b);
    });
    modal.hidden=false; document.body.classList.add("viewer-open"); show(index);
    modal.querySelector(".viewer-close").focus();
  };
  const close = () => {
    if (!modal || modal.hidden) return;
    modal.hidden=true; document.body.classList.remove("viewer-open");
    modal.querySelector(".viewer-image").removeAttribute("src");
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  };

  document.addEventListener("click", e => {
    const link=e.target.closest("a.product-image, a.tile-image, a.other-product-image");
    if(!link) return;
    const article=link.closest("article[id]");
    if(!article || !galleries[article.id]) return;
    e.preventDefault();
    const items=galleries[article.id];
    const clicked=link.querySelector("img")?.getAttribute("src") || link.getAttribute("href");
    const full=clicked && clicked.replace(/-800(?=\.)/,"");
    let idx=items.findIndex(x=>x[0]===link.getAttribute("href") || x[0]===full);
    if(idx<0) idx=0;
    open(items,idx);
  });
})();