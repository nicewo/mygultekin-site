// MYG TECH — Firestore CMS dashboard. Admin authorization is enforced by firestore.rules.
const SDK="https://www.gstatic.com/firebasejs/13.4.0";
export function initCms({db,fs,status}){
 const root=document.getElementById("cms-root");
 if(!root)return {show(){}};
 let activeKey="home", activeType="siteContent", activeId="home", docs=[];
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
 const button=(txt,cls,fn)=>{const b=el("button",cls,txt);b.type="button";b.addEventListener("click",fn);return b};
 const panel=el("div","cms-layout");
 const side=el("aside","cms-side");
 const main=el("section","cms-editor");
 const title=el("h2","cms-title","Site içeriği");
 const sub=el("p","cms-sub","Yayınlanan içerikleri Firestore üzerinden yönet.");
 const toolbar=el("div","cms-toolbar");
 const select=el("select","cms-select");
 const editor=el("textarea","cms-json");
 editor.spellcheck=false;editor.setAttribute("aria-label","JSON içerik editörü");editor.hidden=true;
 const fields=el("div","cms-fields");let formMode=true;let originalData=null;
 const statusLine=el("p","cms-note","Değişiklik yapmadan önce kayıt seç.");
 const metrics=el("div","cms-metrics");
 const seedBtn=button("İlk içeriği veritabanına aktar","cms-primary",seed);
 const saveBtn=button("Değişiklikleri kaydet","cms-primary",save);
 const reloadBtn=button("Yenile","cms-ghost",load);
 const modeBtn=button("JSON görünümü","cms-ghost",toggleMode);
 const downloadBtn=button("JSON dışa aktar","cms-ghost",download);
 const newBtn=button("+ Yeni kayıt","cms-ghost",createNew);
 toolbar.append(select,seedBtn,newBtn,reloadBtn,modeBtn);
 const actions=el("div","cms-actions");actions.append(downloadBtn,saveBtn);
 main.append(title,sub,metrics,toolbar,fields,editor,statusLine,actions);
 panel.append(side,main);root.replaceChildren(panel);
 const css=el("style","");
 css.textContent=`
 #cms-root{color:var(--text);display:grid;gap:18px}
 .cms-layout{display:grid;grid-template-columns:230px minmax(0,1fr);gap:18px}
 .cms-side,.cms-editor{background:var(--panel);border:1px solid var(--line);padding:20px;min-width:0}
 .cms-side{display:grid;align-content:start;gap:8px}
 .cms-side h3{font-size:12px;color:var(--soft);letter-spacing:.12em;margin:12px 0 5px}
 .cms-nav{background:transparent;border:1px solid transparent;color:var(--body);padding:12px;text-align:left;cursor:pointer;font:600 13px var(--sans)}
 .cms-nav.active,.cms-nav:hover{background:var(--ink);border-color:var(--line);color:var(--text)}
 .cms-title{margin:0;font-size:25px}.cms-sub{color:var(--body);font-size:14px;margin:8px 0 18px}
 .cms-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:12px 0 18px}
 .cms-metric{background:var(--ink);border:1px solid var(--line);padding:14px}.cms-metric b{font-size:25px;display:block}.cms-metric span{font-size:11px;color:var(--soft)}
 .cms-toolbar,.cms-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 0}
 .cms-select{background:var(--ink);color:var(--text);border:1px solid var(--line);padding:12px;min-height:44px;flex:1;min-width:180px}
 .cms-fields{display:grid;gap:12px}
 .cms-field-group{border:1px solid var(--line);padding:15px;display:grid;gap:12px}
 .cms-field-group h3{margin:0;font-size:13px;color:var(--accent-light)}
 .cms-field{display:grid;gap:6px;min-width:0}
 .cms-field label{font:600 11px var(--mono);letter-spacing:.08em;color:var(--soft)}
 .cms-field input,.cms-field textarea{width:100%;min-height:42px;box-sizing:border-box;background:var(--ink);color:var(--text);border:1px solid var(--line);padding:10px 12px;font:14px/1.55 var(--sans)}
 .cms-field textarea{min-height:78px;resize:vertical}
 .cms-field .cms-check{width:20px;min-height:20px}
 .cms-field small{color:var(--soft);font-size:11px}
 .cms-json{width:100%;min-height:480px;resize:vertical;background:#111216;color:#e9e5e8;border:1px solid var(--line);padding:16px;font:13px/1.65 ui-monospace,monospace;tab-size:2;white-space:pre;overflow:auto}
 .cms-primary,.cms-ghost{min-height:42px;padding:0 15px;border:1px solid var(--line);cursor:pointer;font:600 13px var(--sans)}
 .cms-primary{background:var(--accent);border-color:var(--accent);color:#fff}.cms-ghost{background:transparent;color:var(--text)}
 .cms-note{font:12px var(--mono);color:var(--soft);min-height:18px}.cms-note.error{color:var(--accent-light)}
 @media(max-width:760px){.cms-layout{grid-template-columns:1fr}.cms-side{grid-template-columns:repeat(2,minmax(0,1fr))}.cms-side h3{grid-column:1/-1}.cms-metrics{grid-template-columns:1fr 1fr}.cms-json{min-height:380px}}
 `;
 root.prepend(css);
 function nav(label,type,id){const b=button(label,"cms-nav",()=>{activeType=type;activeId=id;selectRecord();[...side.querySelectorAll(".cms-nav")].forEach(x=>x.classList.toggle("active",x===b))});b.dataset.type=type;b.dataset.id=id;side.append(b);return b}
 side.append(el("h3","","GENEL"));
 const homeNav=nav("Ana sayfa","siteContent","home");homeNav.classList.add("active");
 nav("Site ayarları","siteSettings","global");
 side.append(el("h3","","İÇERİK"));
 nav("Uygulamalar / Ürünler","_products","all");
 nav("Mühendislik projeleri","siteContent","home");
 side.append(el("h3","","YARDIM"));
 const help=el("p","cms-note","Kayıtlar JSON biçiminde düzenlenir. Dizi sırası sitedeki sıralamayı belirler. Görsel adresleri /assets/images/... biçiminde olmalıdır.");side.append(help);
 async function load(){
  statusLine.textContent="Firestore kayıtları yükleniyor…";statusLine.classList.remove("error");
  try{
   const [homeSnap,settingsSnap,productsSnap]=await Promise.all([
    fs.getDoc(fs.doc(db,"siteContent","home")),
    fs.getDoc(fs.doc(db,"siteSettings","global")),
    fs.getDocs(fs.query(fs.collection(db,"products"),fs.orderBy("order")))
   ]);
   docs=[];
   if(homeSnap.exists())docs.push({type:"siteContent",id:"home",label:"Ana sayfa",data:homeSnap.data()});
   if(settingsSnap.exists())docs.push({type:"siteSettings",id:"global",label:"Site ayarları",data:settingsSnap.data()});
   productsSnap.forEach(d=>docs.push({type:"products",id:d.id,label:"Ürün · "+(d.data().name||d.id),data:d.data()}));
   metrics.replaceChildren(
    metric(docs.length,"Veritabanı kaydı"),
    metric(productsSnap.size,"Uygulama / ürün"),
    metric(homeSnap.exists()?"Aktif":"Bekliyor","Ana sayfa içeriği")
   );
   selectRecord();
   statusLine.textContent=docs.length?"Firestore bağlantısı hazır.":"Henüz içerik kaydı yok. İlk aktarımı başlat.";
  }catch(err){statusLine.textContent="Firestore okunamadı: "+(err.code||err.message);statusLine.classList.add("error")}
 }
 function metric(value,label){const m=el("div","cms-metric");m.append(el("b","",String(value)),el("span","",label));return m}
 function selectRecord(){
  select.replaceChildren();
  const options=activeType==="_products"?docs.filter(d=>d.type==="products"):docs.filter(d=>d.type===activeType);
  options.forEach(d=>{const o=el("option","",d.label);o.value=d.id;select.append(o)});
  if(activeType==="_products"&&!options.length){editor.value="";return}
  if(!options.length){editor.value="";return}
  if(!options.some(d=>d.id===activeId))activeId=options[0].id;
  select.value=activeId;
  const current=options.find(d=>d.id===activeId);
  originalData=JSON.parse(JSON.stringify(current.data));editor.value=JSON.stringify(current.data,null,2);renderFields(originalData);fields.hidden=!formMode;editor.hidden=formMode;
  title.textContent=current.label;
 }
 select.addEventListener("change",()=>{activeId=select.value;selectRecord()});
 function docRef(type,id){return fs.doc(db,type,id)}
 function fieldLabel(key){return ({hero:"Üst alan",eyebrow:"Üst etiket",title:"Başlık",accent:"Vurgulu başlık",suffix:"Başlık devamı",lead:"Açıklama",city:"Konum",role:"Rol",about:"Hakkımda",paragraphs:"Paragraflar",principles:"İlkeler",expertise:"Uzmanlık kartları",projectsHeading:"Projeler başlığı",projectsLead:"Projeler açıklaması",engineeringProjects:"Mühendislik projeleri",stackTitle:"Teknoloji başlığı",stackItems:"Teknoloji etiketleri",contact:"İletişim",seo:"SEO",description:"Açıklama",name:"Ad",order:"Sıra",visible:"Yayında",repo:"GitHub deposu",heroAlt:"Ana görsel açıklaması",visualLabel:"Görsel etiketi",features:"Özellikler",shots:"Ekran görüntüleri",audience:"Kullanım alanları",requirements:"Sistem gereksinimleri",license:"Lisans",setup:"Kurulum dosyası",portable:"Portable dosyası",apk:"Android APK",cardDescription:"Kart açıklaması",cardTags:"Kart etiketleri",tags:"Etiketler",icon:"Simge",imageDir:"Görsel klasörü",github:"GitHub adresi",emails:"E-posta adresleri",phone:"Telefon",buttonLabel:"Buton metni",availability:"Durum",ticker:"Hareketli şerit"}[key]||key)};
 function renderFields(value){
  fields.replaceChildren();
  const walk=(obj,path=[],group=null)=>{
   if(Array.isArray(obj)){
    const wrap=el("div","cms-field"),label=el("label","",fieldLabel(path[path.length-1]||"Liste"));
    const area=el("textarea","");area.dataset.path=JSON.stringify(path);
    const simple=obj.every(x=>typeof x==="string"||typeof x==="number"||typeof x==="boolean");
    area.dataset.kind=simple?"lines":"json";area.value=simple?obj.join("\\n"):JSON.stringify(obj,null,2);
    wrap.append(label,area);if(!simple)wrap.append(el("small","","Nesne dizisi: JSON biçiminde düzenlenir."));(group||fields).append(wrap);return;
   }
   if(obj&&typeof obj==="object"){
    const box=el("div","cms-field-group");if(path.length)box.append(el("h3","",fieldLabel(path[path.length-1])));
    for(const [key,val] of Object.entries(obj)){if(key==="updatedAt")continue;walk(val,[...path,key],box)}
    (group||fields).append(box);return;
   }
   const wrap=el("div","cms-field"),label=el("label","",fieldLabel(path[path.length-1]));
   let input;
   if(typeof obj==="boolean"){input=el("input","cms-check");input.type="checkbox";input.checked=obj}
   else if(typeof obj==="number"){input=el("input","");input.type="number";input.value=obj}
   else {input=el("textarea","");input.value=obj??"";if(String(obj??"").length<90){const single=el("input","");single.type="text";single.value=obj??"";input=single}}
   input.dataset.path=JSON.stringify(path);input.dataset.kind=typeof obj;
   wrap.append(label,input);(group||fields).append(wrap);
  };
  walk(value);
 }
 function collectForm(){
  const value=JSON.parse(JSON.stringify(originalData||{}));
  for(const input of fields.querySelectorAll("[data-path]")){
   const path=JSON.parse(input.dataset.path);let v;
   if(input.dataset.kind==="boolean")v=input.checked;
   else if(input.dataset.kind==="number")v=input.value===""?0:Number(input.value);
   else if(input.dataset.kind==="lines")v=input.value.split(/\\r?\\n/).map(x=>x.trim()).filter(Boolean);
   else if(input.dataset.kind==="json"){try{v=JSON.parse(input.value)}catch{throw new Error("JSON dizi alanlarından biri hatalı: "+path.join("."))}}
   else v=input.value;
   let target=value;for(let i=0;i<path.length-1;i++)target=target[path[i]];
   target[path[path.length-1]]=v;
  }
  return value;
 }
 function toggleMode(){
  if(formMode){try{editor.value=JSON.stringify(collectForm(),null,2)}catch(err){statusLine.textContent=err.message;statusLine.classList.add("error");return}formMode=false;fields.hidden=true;editor.hidden=false;modeBtn.textContent="Form görünümü"}
  else{try{originalData=JSON.parse(editor.value);renderFields(originalData);formMode=true;fields.hidden=false;editor.hidden=true;modeBtn.textContent="JSON görünümü"}catch(err){statusLine.textContent="JSON biçimi hatalı: "+err.message;statusLine.classList.add("error")}}
 }
 async function save(){
  let value;try{value=formMode?collectForm():JSON.parse(editor.value)}catch(err){statusLine.textContent="JSON biçimi hatalı: "+err.message;statusLine.classList.add("error");return}
  if(!value||Array.isArray(value)||typeof value!=="object"){statusLine.textContent="Kök değer bir JSON nesnesi olmalı.";statusLine.classList.add("error");return}
  try{
   const collectionName=activeType==="_products"?"products":activeType;\n   await fs.setDoc(docRef(collectionName,activeId),{...value,updatedAt:fs.serverTimestamp()},{merge:false});
   status("İçerik Firestore'a kaydedildi.");
   await load();
  }catch(err){statusLine.textContent="Kaydedilemedi: "+(err.code||err.message);statusLine.classList.add("error")}
 }
 async function seed(){
  if(!confirm("Mevcut site içeriği Firestore'a aktarılacak. Var olan home ve ürün kayıtları üzerine yazılsın mı?"))return;
  try{
   const response=await fetch("/assets/data/site-cms-seed.json",{cache:"no-store"});if(!response.ok)throw new Error("Seed JSON alınamadı");
   const data=await response.json();
   await fs.setDoc(fs.doc(db,"siteContent","home"),{...data.home,updatedAt:fs.serverTimestamp()});
   await fs.setDoc(fs.doc(db,"siteSettings","global"),{...data.home.seo,siteName:"MYG TECH",updatedAt:fs.serverTimestamp()});
   for(const product of data.products)await fs.setDoc(fs.doc(db,"products",product.slug),{...product,updatedAt:fs.serverTimestamp()});
   status("İlk aktarım tamamlandı: ana sayfa ve "+data.products.length+" ürün kaydedildi.");
   activeType="siteContent";activeId="home";await load();
  }catch(err){statusLine.textContent="Aktarım başarısız: "+(err.code||err.message);statusLine.classList.add("error")}
 }
 function createNew(){
  if(activeType!=="_products"){statusLine.textContent="Yeni ürün eklemek için ürünler bölümünü seç.";return}
  const id=prompt("Yeni ürün için URL kodu (slug):");if(!id||!/^[a-z0-9-]{2,60}$/.test(id)){statusLine.textContent="Geçerli bir slug gir.";return}
  activeType="products";activeId=id;originalData={slug:id,name:"Yeni ürün",description:"",order:100,visible:false,repo:"",hero:"",shots:[],features:[],tags:[],cardTags:[],cardDescription:"",setup:"",portable:""};editor.value=JSON.stringify(originalData,null,2);renderFields(originalData);fields.hidden=!formMode;editor.hidden=formMode;
  title.textContent="Yeni ürün · "+id;statusLine.textContent="Yeni kayıt taslağı. Kaydet ile oluştur.";
 }
 function download(){
  let output=editor.value;try{if(formMode)output=JSON.stringify(collectForm(),null,2)}catch(err){statusLine.textContent=err.message;return}
  const blob=new Blob([output],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=activeId+".json";a.click();URL.revokeObjectURL(url);
 }
 newBtn.addEventListener("click",createNew);saveBtn.addEventListener("click",save);reloadBtn.addEventListener("click",load);downloadBtn.addEventListener("click",download);
 seedBtn.addEventListener("click",seed);
 load();
 return {show:load};
}
