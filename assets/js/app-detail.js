(() => {
const content=document.getElementById("app-content");
const modal=document.querySelector(".image-modal");
const escapeHtml=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const asset=(path)=>path.startsWith("/")?path:"/assets/images/apps/"+path;
const slug=location.pathname.split("/").filter(Boolean)[1];
const list=(items)=>items.map(x=>"<li>"+escapeHtml(x)+"</li>").join("");
function render(app){
document.title=app.name+" | MYG Tech";
document.querySelector('meta[name="description"]').content=app.description;
document.getElementById("app-github").href="https://github.com/"+app.repo;
const shots=app.shots.map((shot,i)=>'<a class="screen" href="'+asset((app.imageDir||app.slug)+"/"+shot[0])+'" data-shot data-alt="'+escapeHtml(shot[1])+'"><img src="'+asset(app.slug+"/"+shot[0])+'" alt="'+escapeHtml(app.name+" — "+shot[1])+'" loading="'+(i<2?"eager":"lazy")+'"><span><b>'+escapeHtml(shot[1])+'</b><i>'+escapeHtml(shot[2])+' ↗</i></span></a>').join("");
const features=app.features.map((f,i)=>'<article class="feature"><small>'+String(i+1).padStart(2,"0")+' / FEATURE</small><h3>'+escapeHtml(f[0])+'</h3><p>'+escapeHtml(f[1])+'</p></article>').join("");
content.innerHTML=
'<div class="crumb"><a href="/">MYG TECH</a> / <a href="/#work">UYGULAMALAR</a> / '+escapeHtml(app.category)+'</div>'+
'<section class="app-hero"><div><div class="app-kicker">'+escapeHtml(app.kicker)+'</div><h1>'+app.title+'<em>.</em></h1><p class="app-lead">'+escapeHtml(app.description)+'</p>'+
'<div class="app-actions"><a class="app-btn" data-setup-download href="https://github.com/'+app.repo+'/releases/latest/download/'+encodeURIComponent(app.setup)+'">Windows kurulumunu indir ↓</a>'+
(app.apk?'<a class="app-btn secondary" data-apk-download href="https://github.com/'+app.repo+'/releases/latest/download/'+encodeURIComponent(app.apk)+'">Android APK indir ↓</a>':'')+
'<a class="app-btn secondary" href="https://github.com/'+app.repo+'" target="_blank" rel="noreferrer">Kaynak kodu / GitHub ↗</a></div>'+
'<div class="trust-row"><span class="trust-chip"><b>ÜCRETSİZ</b> İNDİRME</span>'+app.tags.map(t=>'<span class="trust-chip">'+escapeHtml(t)+'</span>').join("")+'</div></div>'+
'<div class="app-visual"><img src="'+asset(app.hero)+'" alt="'+escapeHtml(app.heroAlt)+'"><div class="visual-label"><span>'+escapeHtml(app.visualLabel)+'</span><span>MYG TECH / PRODUCT</span></div></div></section>'+
'<section class="section"><div class="section-head"><div><div class="eyebrow">01 / CAPABILITIES</div><h2>Hangi işi kolaylaştırır?</h2></div><p>'+escapeHtml(app.notice)+'</p></div><div class="feature-grid">'+features+'</div></section>'+
'<section class="section"><div class="section-head"><div><div class="eyebrow">02 / IN THE APP</div><h2>Ekran görüntüleri</h2></div><p>Uygulamanın gerçek ekranları. Görsele tıklayarak büyütebilir, sağ-sol oklarıyla diğer görüntülere geçebilirsin.</p></div><div class="screens">'+shots+'</div></section>'+
'<section class="section"><div class="section-head"><div><div class="eyebrow">03 / USE CASES</div><h2>Kimler için?</h2></div><p>Örnek kullanım alanları ve gerekli sistem koşulları.</p></div><div class="details-grid"><div class="detail-block"><h3>Örnek kullanım alanları</h3><ul>'+list(app.audience)+'</ul></div><div class="detail-block"><h3>Sistem gereksinimleri</h3><ul>'+list(app.requirements)+'</ul></div></div></section>'+
'<section class="section"><div class="section-head"><div><div class="eyebrow">04 / RELEASE</div><h2>Güncel sürüm</h2></div><p data-release-status>GitHub Releases üzerinden doğrulanıyor…</p></div><div class="release-box"><div><div class="eyebrow">LATEST STABLE RELEASE</div><h3>'+escapeHtml(app.name)+'</h3><p>Yayın tarihi: <span data-release-date>Yükleniyor…</span></p><pre class="release-notes" data-release-notes>Yayın notları yükleniyor…</pre><a class="app-btn secondary" data-release-link href="https://github.com/'+app.repo+'/releases/latest" target="_blank" rel="noreferrer">Tüm sürümleri gör ↗</a></div><div><div class="release-version" data-version>—</div><div class="release-date">LATEST VERSION</div></div></div></section>'+
'<section class="section"><div class="section-head"><div><div class="eyebrow">05 / TRANSPARENCY</div><h2>İndirme ve güven</h2></div><p>Kurulum dosyası, kaynak kodu ve lisans bilgileri doğrudan ilgili GitHub deposuna bağlıdır.</p></div><div class="trust-panel"><article class="trust-card"><b>Ücretsiz indirme</b><p>Bu sayfadan sunulan son yayın paketi ücretsiz olarak indirilebilir.</p></article><article class="trust-card"><b>Lisans bilgisi</b><p>'+escapeHtml(app.license)+'</p></article><article class="trust-card"><b>Kaynak ve sürüm geçmişi</b><p>Kaynak kodu, yayın dosyaları ve sürüm geçmişi GitHub deposunda incelenebilir.</p><a href="https://github.com/'+app.repo+'" target="_blank" rel="noreferrer">Depoyu aç ↗</a></article></div></section>'+
'<section class="section"><div class="release-box"><div><div class="eyebrow">DOWNLOAD / '+escapeHtml(app.category)+'</div><h3>Kullanmaya başla.</h3><p>Kurulum dosyasını son yayın sayfasından indir. Kurulum ve sürüm notları için GitHub deposunu inceleyebilirsin.</p></div><div class="app-actions"><a class="app-btn" data-setup-download href="https://github.com/'+app.repo+'/releases/latest/download/'+encodeURIComponent(app.setup)+'">Windows kurulumunu indir ↓</a>'+(app.apk?'<a class="app-btn secondary" data-apk-download href="https://github.com/'+app.repo+'/releases/latest/download/'+encodeURIComponent(app.apk)+'">Android APK indir ↓</a>':'')+'</div></div></section>';
initGallery();
loadRelease(app);
}
function initGallery(){
const images=[...content.querySelectorAll("[data-shot]")];
const stage=modal.querySelector(".modal-stage img"),thumbs=modal.querySelector(".modal-thumbs"),counter=modal.querySelector(".modal-counter");
let current=0;thumbs.innerHTML="";
function show(i){current=(i+images.length)%images.length;stage.src=images[current].href;stage.alt=images[current].dataset.alt||"";counter.textContent=(current+1)+" / "+images.length;[...thumbs.children].forEach((b,n)=>b.classList.toggle("active",n===current))}
images.forEach((a,i)=>{a.addEventListener("click",e=>{e.preventDefault();show(i);modal.hidden=false});const b=document.createElement("button");b.type="button";b.innerHTML='<img src="'+a.href+'" alt="">';b.addEventListener("click",()=>show(i));thumbs.append(b)});
function close(){modal.hidden=true;stage.removeAttribute("src")}
modal.querySelector(".modal-close").onclick=close;
modal.querySelector(".modal-prev").onclick=()=>show(current-1);
modal.querySelector(".modal-next").onclick=()=>show(current+1);
modal.onclick=e=>{if(e.target===modal)close()};
document.onkeydown=e=>{if(modal.hidden)return;if(e.key==="Escape")close();if(e.key==="ArrowLeft")show(current-1);if(e.key==="ArrowRight")show(current+1)};
}
function loadRelease(app){
const $=s=>content.querySelector(s);
fetch("https://api.github.com/repos/"+app.repo+"/releases/latest",{headers:{Accept:"application/vnd.github+json"},cache:"no-store"})
.then(r=>{if(!r.ok)throw new Error("GitHub API "+r.status);return r.json()})
.then(d=>{if(d.draft||d.prerelease||!d.tag_name)throw new Error("No stable release");
$("[data-version]").textContent=d.tag_name;
$("[data-release-date]").textContent=d.published_at?new Intl.DateTimeFormat("tr-TR",{day:"2-digit",month:"long",year:"numeric"}).format(new Date(d.published_at)):"—";
$("[data-release-notes]").textContent=(d.body||"Bu sürüm için yayın notu eklenmemiş.").trim();
$("[data-release-link]").href=d.html_url;
const assets=d.assets||[];
const setup=assets.find(a=>a.name.toLowerCase()===app.setup.toLowerCase())||assets.find(a=>/win-setup\.exe$/i.test(a.name));
if(setup)content.querySelectorAll("[data-setup-download]").forEach(a=>a.href=setup.browser_download_url);
const apk=assets.find(a=>a.name.toLowerCase()===(app.apk||"").toLowerCase())||assets.find(a=>/\.apk$/i.test(a.name));
if(app.apk){const apkLinks=content.querySelectorAll("[data-apk-download]");apkLinks.forEach(a=>{if(apk){a.href=apk.browser_download_url;a.hidden=false}else a.hidden=true})}
const status=$("[data-release-status]");if(status)status.textContent="GitHub Releases üzerinden doğrulandı";
}).catch(()=>{const s=$("[data-release-status]");if(s)s.textContent="Sürüm bilgisi alınamadı. GitHub Releases sayfasını açarak kontrol edebilirsin."});
}
async function loadApp(){
 try{
  const c=await fetch("/__/firebase/init.json");if(c.ok){
   const config=await c.json();
   const [{initializeApp},{getFirestore,doc,getDoc}]=await Promise.all([import("https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js"),import("https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js")]);
   const app=initializeApp(config);const snap=await getDoc(doc(getFirestore(app),"products",slug));
   if(snap.exists()){render(snap.data());return}
  }
 }catch(e){console.warn("Firestore product fallback",e)}
 const r=await fetch("/assets/data/apps.json",{cache:"no-cache"});if(!r.ok)throw new Error("JSON "+r.status);
 const db=await r.json();const product=db.apps.find(x=>x.slug===slug);
 if(!product)throw new Error("Product not found");render(product);
}
loadApp().catch(()=>{content.innerHTML='<div class="section"><h1>Uygulama yüklenemedi.</h1><p>Uygulama verileri şu anda alınamıyor.</p><a href="/">Ana sayfaya dön</a></div>'});
})();