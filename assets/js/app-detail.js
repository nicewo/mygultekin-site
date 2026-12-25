/* Uygulama detay sayfalari statik HTML olarak uretilir (scripts/build-app-pages.py).
   Bu betik icerigi yeniden cizmez: yalnizca ekran goruntusu galerisini acar ve
   GitHub'daki son kararli surumu (etiket, tarih, notlar, indirme linkleri) doldurur. */
(() => {
const content=document.getElementById("app-content");
const modal=document.querySelector(".image-modal");
if(!content)return;

function initGallery(){
const images=[...content.querySelectorAll("[data-shot]")];
if(!modal||!images.length)return;
const stage=modal.querySelector(".modal-stage img"),thumbs=modal.querySelector(".modal-thumbs"),counter=modal.querySelector(".modal-counter");
let current=0;thumbs.innerHTML="";
function show(i){current=(i+images.length)%images.length;stage.src=images[current].href;stage.alt=images[current].dataset.alt||"";counter.textContent=(current+1)+" / "+images.length;[...thumbs.children].forEach((b,n)=>b.classList.toggle("active",n===current))}
images.forEach((a,i)=>{a.addEventListener("click",ev=>{ev.preventDefault();show(i);modal.hidden=false});const b=document.createElement("button");b.type="button";b.setAttribute("aria-label",(i+1)+". görsel");b.innerHTML='<img src="'+a.href+'" alt="">';b.addEventListener("click",()=>show(i));thumbs.append(b)});
function close(){modal.hidden=true;stage.removeAttribute("src")}
modal.querySelector(".modal-close").onclick=close;
modal.querySelector(".modal-prev").onclick=()=>show(current-1);
modal.querySelector(".modal-next").onclick=()=>show(current+1);
modal.onclick=ev=>{if(ev.target===modal)close()};
document.addEventListener("keydown",ev=>{if(modal.hidden)return;if(ev.key==="Escape")close();if(ev.key==="ArrowLeft")show(current-1);if(ev.key==="ArrowRight")show(current+1)});
}

function loadRelease(){
const repo=content.dataset.repo;if(!repo)return;
const setupName=(content.dataset.setup||"").toLowerCase(),apkName=(content.dataset.apk||"").toLowerCase();
const $=s=>content.querySelector(s);
fetch("https://api.github.com/repos/"+repo+"/releases/latest",{headers:{Accept:"application/vnd.github+json"},cache:"no-store"})
.then(r=>{if(!r.ok)throw new Error("GitHub API "+r.status);return r.json()})
.then(d=>{if(d.draft||d.prerelease||!d.tag_name)throw new Error("No stable release");
const set=(s,v)=>{const el=$(s);if(el)el.textContent=v};
const title=/\b\d+(?:\.\d+){2,3}\b/.exec(d.name||"");set("[data-version]",/^v?\d+\./.test(d.tag_name)||!title?d.tag_name:"v"+title[0]);
set("[data-release-date]",d.published_at?new Intl.DateTimeFormat("tr-TR",{day:"2-digit",month:"long",year:"numeric"}).format(new Date(d.published_at)):"—");
const notes=$("[data-release-notes]");if(notes){notes.textContent=(d.body||"Bu sürüm için yayın notu eklenmemiş.").trim();notes.hidden=false}
const link=$("[data-release-link]");if(link&&d.html_url)link.href=d.html_url;
const assets=d.assets||[];
const setup=assets.find(a=>a.name.toLowerCase()===setupName)||assets.find(a=>/win-setup\.exe$/i.test(a.name));
if(setup)content.querySelectorAll("[data-setup-download]").forEach(a=>a.href=setup.browser_download_url);
if(apkName){const apk=assets.find(a=>a.name.toLowerCase()===apkName)||assets.find(a=>/\.apk$/i.test(a.name));
content.querySelectorAll("[data-apk-download]").forEach(a=>{if(apk){a.href=apk.browser_download_url;a.hidden=false}else a.hidden=true})}
set("[data-release-status]","GitHub Releases üzerinden doğrulandı.");
}).catch(()=>{});
}

initGallery();
loadRelease();
})();
