// Public website content loader. Static HTML remains as an offline/SEO fallback.
const SDK="https://www.gstatic.com/firebasejs/13.4.0";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
(async()=>{
 try{
  const configResponse=await fetch("/__/firebase/init.json");if(!configResponse.ok)return;
  const config=await configResponse.json();
  const [{initializeApp},{getFirestore,doc,getDoc,collection,getDocs,query,orderBy}]=await Promise.all([
   import(SDK+"/firebase-app.js"),import(SDK+"/firebase-firestore.js")
  ]);
  const app=initializeApp(config);const db=getFirestore(app);
  const [homeSnap,productsSnap]=await Promise.all([
   getDoc(doc(db,"siteContent","home")),
   getDocs(query(collection(db,"products"),orderBy("order")))
  ]);
  if(homeSnap.exists())renderHome(homeSnap.data());
  if(!productsSnap.empty){renderProducts(productsSnap.docs.map(d=>d.data()).filter(p=>p.visible!==false));initProductGalleries();refreshProductReleases();}
 }catch(err){console.warn("MYG CMS: static fallback active",err)}
 function renderHome(d){
  const hero=document.querySelector(".hero-copy");
  if(hero&&d.hero){
   const h=hero.querySelector("h1");if(h)h.innerHTML=esc(d.hero.title)+" <span class='gradient-text'>"+esc(d.hero.accent)+"</span> "+esc(d.hero.suffix);
   const lead=hero.querySelector(".hero-lead");if(lead)lead.textContent=d.hero.lead||"";
   const eyebrow=hero.querySelector(".eyebrow");if(eyebrow)eyebrow.innerHTML="<span class='pulse'></span> "+esc(d.hero.eyebrow);
   const meta=hero.querySelector(".hero-meta");if(meta)meta.innerHTML="<span><i></i> "+esc(d.hero.city)+"</span><span>"+esc(d.hero.role)+"</span>";
   const links=hero.querySelectorAll(".hero-actions a");if(links[0])links[0].textContent=d.hero.primaryLabel+" ↘";if(links[1]){links[1].textContent=d.hero.secondaryLabel+" ↗";links[1].href=d.hero.github}
  }
  const ticker=document.querySelector(".ticker-track");if(ticker&&Array.isArray(d.ticker))ticker.innerHTML=[...d.ticker,...d.ticker].map((x,i)=>"<span>"+esc(x)+"</span>"+(i%1===0?"<b>✳</b>":"")).join("");
  const about=document.querySelector("#about");
  if(about&&d.about){
   const h=about.querySelector(".about-grid h2");if(h)h.textContent=d.about.heading;
   const copy=about.querySelector(".about-copy");if(copy){const old=copy.querySelectorAll("p");(d.about.paragraphs||[]).forEach((t,i)=>{if(old[i])old[i].textContent=t});}
   const principles=about.querySelector(".principles");if(principles&&Array.isArray(d.principles))principles.innerHTML=d.principles.map((p,i)=>"<div><span>"+String(i+1).padStart(2,"0")+"</span><strong>"+esc(p.title)+"</strong><small>"+esc(p.description)+"</small></div>").join("");
  }
  const expertise=document.querySelector("#expertise");
  if(expertise&&Array.isArray(d.expertise)){const grid=expertise.querySelector(".expertise-grid");if(grid)grid.innerHTML=d.expertise.map((x,i)=>"<article class='skill-card'><div class='skill-icon'>"+esc(x.icon)+"</div><span class='card-no'>"+String(i+1).padStart(2,"0")+"</span><h3>"+esc(x.title)+"</h3><p>"+esc(x.description)+"</p><div class='tags'>"+(x.tags||[]).map(t=>"<span>"+esc(t)+"</span>").join("")+"</div></article>").join("")}
  const project=document.querySelector("#projects");if(project&&d.projectsHeading){const h=project.querySelector(".section-heading h2");if(h)h.textContent=d.projectsHeading;const p=project.querySelector(".section-heading p");if(p)p.textContent=d.projectsLead||""}
  const engineering=document.querySelector(".engineering-list");
  if(engineering&&Array.isArray(d.engineeringProjects))engineering.innerHTML=d.engineeringProjects.map(p=>"<article class='engineering-item'><div class='engineering-number'>"+esc(p.number)+"</div><div class='engineering-visual "+esc(p.kind||"")+"'><i>"+esc(p.type)+"</i></div><div class='engineering-copy'><div class='project-type'>"+esc(p.type)+"</div><h3>"+esc(p.title)+"</h3><p>"+esc(p.description)+"</p><div class='techline'>"+(p.tech||[]).map(esc).join(" <b>·</b> ")+"</div></div>"+(p.url?"<a class='project-state' href='"+esc(p.url)+"' target='_blank' rel='noreferrer'>"+esc(p.status)+"</a>":"<span class='project-state'>"+esc(p.status)+"</span>")+"</article>").join("");
  const stack=document.querySelector(".stack-band .stack-content");if(stack&&d.stackItems){const h=stack.querySelector("h2");if(h)h.textContent=d.stackTitle;const cloud=stack.querySelector(".stack-cloud");if(cloud)cloud.innerHTML=d.stackItems.map(x=>"<span>"+esc(x)+"</span>").join("")}
  const contact=document.querySelector("#contact");if(contact&&d.contact){const c=d.contact;const lead=contact.querySelector(".contact-content>p");if(lead)lead.textContent=c.lead;const h=contact.querySelector(".contact-content h2");if(h)h.textContent=c.heading;const btn=contact.querySelector(".contact-content>a");if(btn){btn.textContent=c.buttonLabel+" ↗";btn.href=c.github}const list=contact.querySelector(".contact-links");if(list){list.innerHTML=(c.emails||[]).map(e=>"<li><small>E-POSTA</small><a href='mailto:"+esc(e)+"'>"+esc(e)+"</a></li>").join("")+(c.phone?"<li><small>TELEFON</small><a href='tel:"+esc(c.phone.replace(/\s/g,""))+"'>"+esc(c.phone)+"</a></li>":"")}}
  if(d.seo){document.title=d.seo.title||document.title;const meta=document.querySelector('meta[name="description"]');if(meta&&d.seo.description)meta.content=d.seo.description}
 }
 function initProductGalleries(){\n  const items=[...document.querySelectorAll(".app-card-shots [data-gallery-item]")];\n  if(!items.length)return;\n  let index=0;\n  const dialog=document.createElement("dialog");dialog.className="shot-lightbox";dialog.setAttribute("aria-label","Uygulama ekran görüntüsü");\n  dialog.innerHTML="<figure><img alt=\u0022\u0022><figcaption></figcaption></figure><button class=\u0022lb-close\u0022 type=\u0022button\u0022>✕</button><button class=\u0022lb-prev\u0022 type=\u0022button\u0022>‹</button><button class=\u0022lb-next\u0022 type=\u0022button\u0022>›</button>";document.body.append(dialog);\n  const img=dialog.querySelector("img"),cap=dialog.querySelector("figcaption");\n  const show=i=>{index=(i+items.length)%items.length;img.src=items[index].href;img.alt=items[index].querySelector("img")?.alt||"";cap.textContent=items[index].dataset.caption||""};\n  items.forEach((a,i)=>a.addEventListener("click",e=>{e.preventDefault();show(i);dialog.showModal()}));\n  dialog.querySelector(".lb-close").onclick=()=>dialog.close();dialog.querySelector(".lb-prev").onclick=()=>show(index-1);dialog.querySelector(".lb-next").onclick=()=>show(index+1);dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")show(index-1);if(e.key==="ArrowRight")show(index+1)});\n }\n async function refreshProductReleases(){\n  const cards=[...document.querySelectorAll(".software-card[data-release-repo]")];\n  for(const card of cards){const repo=card.dataset.releaseRepo;try{const r=await fetch("https://api.github.com/repos/"+repo+"/releases/latest",{headers:{Accept:"application/vnd.github+json"},cache:"no-store"});if(!r.ok)continue;const d=await r.json();const tag=card.querySelector("[data-release-tag]");if(tag&&d.tag_name)tag.textContent=d.tag_name}catch{}}\n }\n function renderProducts(products){
  const grid=document.querySelector(".software-grid");if(!grid)return;
  grid.innerHTML=products.sort((a,b)=>(a.order||0)-(b.order||0)).map((p,i)=>{
   const shots=(p.shots||[]).slice(0,2).map(s=>"<a class='product-shot' href='"+esc("/assets/images/apps/"+(p.imageDir||p.slug)+"/"+s[0])+"' data-gallery-item data-caption='"+esc(p.name+" · "+s[1])+"'><img src='"+esc("/assets/images/apps/"+(p.imageDir||p.slug)+"/"+s[0])+"' alt='"+esc(p.name+" "+s[1])+"' loading='lazy'><span>"+esc(s[1])+"</span></a>").join("");
   const repo="https://github.com/"+p.repo;
   const actions="<a class='software-action software-primary' href='"+repo+"/releases/latest/download/"+encodeURIComponent(p.setup)+"'>Setup <b>↓</b></a>"+(p.portable?"<a class='software-action' href='"+repo+"/releases/latest/download/"+encodeURIComponent(p.portable)+"'>Portable <b>↓</b></a>":"")+(p.apk?"<a class='software-action' href='"+repo+"/releases/latest/download/"+encodeURIComponent(p.apk)+"'>Android APK <b>↓</b></a>":"")+"<a class='software-action' href='"+repo+"' target='_blank' rel='noreferrer'>GitHub <b>↗</b></a><a class='software-action software-detail' href='/apps/"+esc(p.slug)+"/'>Detaylar <b>↗</b></a>";
   return "<article class='software-card' id='"+esc(p.slug)+"' data-release-repo='"+esc(p.repo)+"'><div class='software-card-head'><img class='software-icon' src='"+esc(p.icon||"")+"' alt='"+esc(p.name)+"' width='64' height='64' loading='lazy'><div class='software-title'><div class='software-overline'>MYG PRODUCT / "+String(i+1).padStart(3,"0")+" <span class='software-free'>FREE</span></div><h3>"+esc(p.name)+"</h3><div class='software-version release-badge'>SON SÜRÜM <b data-release-tag>GitHub</b></div></div></div><p>"+esc(p.cardDescription||p.description)+"</p><div class='software-tags'>"+(p.cardTags||[]).map(t=>"<span>"+esc(t)+"</span>").join("")+"</div><div class='software-actions'>"+actions+"</div><div class='product-shots app-card-shots' data-gallery='"+esc(p.slug)+"'>"+shots+"</div></article>"
  }).join("");
 }
})();