(() => {
 const root=document.querySelector("[data-app-page]"); if(!root)return;
 const repo=root.dataset.releaseRepo, slug=root.dataset.slug;
 const $=s=>document.querySelector(s);
 const dateFmt=v=>{if(!v)return "—";const d=new Date(v);return isNaN(d)?"—":new Intl.DateTimeFormat("tr-TR",{day:"2-digit",month:"long",year:"numeric"}).format(d)};
 const notes=v=>(v||"Bu sürüm için yayın notu eklenmemiş.").trim();
 fetch("https://api.github.com/repos/"+repo+"/releases/latest",{headers:{Accept:"application/vnd.github+json"},cache:"no-store"})
 .then(r=>{if(!r.ok)throw new Error("GitHub API "+r.status);return r.json()})
 .then(d=>{
  if(d.draft||d.prerelease||!d.tag_name)return;
  const version=$("[data-version]"),date=$("[data-release-date]"),notesEl=$("[data-release-notes]"),link=$("[data-release-link]");
  if(version)version.textContent=d.tag_name;
  if(date)date.textContent=dateFmt(d.published_at||d.created_at);
  if(notesEl)notesEl.textContent=notes(d.body);
  if(link)link.href=d.html_url;
  const win=(d.assets||[]).find(a=>/win-Setup\.exe$/i.test(a.name));
  const apk=(d.assets||[]).find(a=>/\.apk$/i.test(a.name));
  const setup=$("[data-setup-download]"); if(setup&&win)setup.href=win.browser_download_url;
  const apkLink=$("[data-apk-download]");if(apkLink){if(apk){apkLink.href=apk.browser_download_url;apkLink.hidden=false}else apkLink.hidden=true}
  const updated=$("[data-last-updated]");if(updated)updated.textContent="GitHub Releases üzerinden doğrulandı";
 }).catch(()=>{const s=$("[data-release-status]");if(s)s.textContent="Sürüm bilgisi şu anda alınamadı. GitHub Releases sayfasını açarak kontrol edebilirsin."});
 const modal=$(".image-modal");if(!modal)return;
 const images=[...document.querySelectorAll("[data-shot]")];if(!images.length)return;
 let current=0;
 const stage=modal.querySelector(".modal-stage img"),thumbs=modal.querySelector(".modal-thumbs"),counter=modal.querySelector(".modal-counter");
 images.forEach((a,i)=>{const b=document.createElement("button");b.type="button";const im=document.createElement("img");im.src=a.href;im.alt="";b.append(im);b.addEventListener("click",()=>show(i));thumbs.append(b);a.addEventListener("click",e=>{e.preventDefault();show(i);modal.hidden=false;document.body.style.overflow="hidden"})});
 function show(i){current=(i+images.length)%images.length;stage.src=images[current].href;stage.alt=images[current].dataset.alt||"";counter.textContent=(current+1)+" / "+images.length;[...thumbs.children].forEach((b,n)=>b.classList.toggle("active",n===current))}
 function close(){modal.hidden=true;document.body.style.overflow="";stage.removeAttribute("src")}
 modal.querySelector(".modal-close").addEventListener("click",close);modal.querySelector(".modal-prev").addEventListener("click",()=>show(current-1));modal.querySelector(".modal-next").addEventListener("click",()=>show(current+1));modal.addEventListener("click",e=>{if(e.target===modal)close()});document.addEventListener("keydown",e=>{if(modal.hidden)return;if(e.key==="Escape")close();if(e.key==="ArrowLeft")show(current-1);if(e.key==="ArrowRight")show(current+1)});
})();