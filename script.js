const menu=document.querySelector(".menu");
const nav=document.querySelector("nav");
menu?.addEventListener("click",()=>nav.classList.toggle("open"));
nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
const year=document.querySelector("#year");
if(year) year.textContent=new Date().getFullYear();

const cards=[...document.querySelectorAll(".product-card")];
const search=document.querySelector("#product-search");
const filters=[...document.querySelectorAll(".filter")];
let activeFilter="all";
function filterProducts(){
  const q=(search?.value||"").trim().toLowerCase();
  cards.forEach(card=>{
    const category=card.dataset.category||"";
    const terms=(card.dataset.search||"")+" "+card.textContent;
    const matchesCategory=activeFilter==="all"||category===activeFilter;
    const matchesText=!q||terms.toLowerCase().includes(q);
    card.hidden=!(matchesCategory&&matchesText);
  });
}
filters.forEach(button=>button.addEventListener("click",()=>{
  filters.forEach(item=>item.classList.remove("active"));
  button.classList.add("active");
  activeFilter=button.dataset.filter;
  filterProducts();
}));
search?.addEventListener("input",filterProducts);

const SUPABASE_URL="https://anrekbtanhppzdsicolx.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable_UKORMjUHtsCGzcN-FH5gGg_gGNpwuZg";
const form=document.querySelector("#request");
const typeSelect=form?.elements.namedItem("type");
const repairFields=document.querySelector("#repair-fields");
function toggleRepairFields(){
  const isRepair=["repair","software_service"].includes(typeSelect?.value);
  if(repairFields) repairFields.hidden=!isRepair;
  ["device_brand","device_model","preferred_date","preferred_time"].forEach(name=>{
    const field=form?.elements.namedItem(name);
    if(field) field.required=isRepair&&["device_brand","device_model"].includes(name);
  });
}
typeSelect?.addEventListener("change",toggleRepairFields);
toggleRepairFields();
form?.addEventListener("submit",async event=>{
  event.preventDefault();
  const feedback=document.querySelector("#feedback");
  const button=form.querySelector('button[type="submit"]');
  const data=new FormData(form);
  const type=String(data.get("type")||"");
  const isRepair=["repair","software_service"].includes(type);
  const clean=name=>String(data.get(name)||"").trim();
  const payload=isRepair?{
    customer_name:clean("name"),phone:clean("phone"),
    device_brand:clean("device_brand"),device_model:clean("device_model"),
    issue_description:(type==="software_service"?"[FLASHAGE / DÉBLOCAGE] ":"")+clean("message"),
    preferred_date:clean("preferred_date")||null,
    preferred_time:clean("preferred_time")||null
  }:{
    request_type:type||"other",customer_name:clean("name"),
    phone:clean("phone"),message:clean("message"),status:"new"
  };
  const table=isRepair?"repair_appointments":"customer_requests";
  button.disabled=true;button.textContent="Envoi en cours…";
  feedback.textContent="Transmission de votre demande…";
  try{
    const response=await fetch(SUPABASE_URL+"/rest/v1/"+table,{
      method:"POST",
      headers:{"Content-Type":"application/json","apikey":SUPABASE_PUBLISHABLE_KEY,"Authorization":"Bearer "+SUPABASE_PUBLISHABLE_KEY,"Prefer":"return=minimal"},
      body:JSON.stringify(payload)
    });
    if(!response.ok) throw new Error("HTTP "+response.status+" "+await response.text());
    form.reset();toggleRepairFields();
    feedback.textContent=isRepair
      ?"Votre demande a bien été reçue. L'équipe vous contactera pour confirmer le diagnostic ou le rendez-vous."
      :"Votre demande a bien été reçue. L'équipe it's DOC vous recontactera pour confirmer le prix et la disponibilité.";
  }catch(error){
    console.error("Erreur d'envoi it's DOC:",error);
    feedback.textContent="L'envoi n'a pas abouti. Réessayez ou contactez la boutique sur WhatsApp au +228 79 74 36 54.";
  }finally{
    button.disabled=false;button.textContent="Envoyer ma demande →";
  }
});

// PANIER it's DOC — panier persistant et commande envoyée sur WhatsApp Business
(()=>{
  const STORE_KEY="itsdoc_cart_v1";
  const WHATSAPP_NUMBER="22879743654";
  let cart=[];
  try{cart=JSON.parse(localStorage.getItem(STORE_KEY)||"[]");if(!Array.isArray(cart))cart=[];}catch(_){cart=[];}
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const save=()=>{try{localStorage.setItem(STORE_KEY,JSON.stringify(cart));}catch(_){}render();};

  // Ajouter un bouton panier à chaque fiche, y compris les préservatifs.
  document.querySelectorAll(".product-card").forEach(card=>{
    const info=card.querySelector(".product-info");
    const title=card.querySelector("h3")?.textContent?.trim();
    if(!info||!title||info.querySelector(".add-cart"))return;
    const button=document.createElement("button");
    button.type="button";button.className="add-cart";button.textContent="Ajouter au panier +";
    button.setAttribute("aria-label","Ajouter "+title+" au panier");
    info.appendChild(button);
  });
  document.addEventListener("click",event=>{
    const button=event.target.closest(".add-cart");
    if(!button)return;
    const title=button.closest(".product-card")?.querySelector("h3")?.textContent?.trim();
    if(!title)return;
    const found=cart.find(x=>x.name===title);
    if(found)found.quantity=Math.min(99,found.quantity+1);else cart.push({name:title,quantity:1});
    save();button.textContent="Ajouté ✓";
    window.setTimeout(()=>{button.textContent="Ajouter au panier +";},1200);
  });

  const bar=document.createElement("button");
  bar.type="button";bar.className="cart-float";bar.setAttribute("aria-label","Ouvrir le panier");
  bar.addEventListener("click",openCart);document.body.appendChild(bar);
  const overlay=document.createElement("div");overlay.className="cart-overlay";overlay.hidden=true;
  overlay.innerHTML=`<section class="cart-panel" role="dialog" aria-modal="true" aria-labelledby="cart-title">
    <button class="cart-close" type="button" aria-label="Fermer">×</button>
    <span class="kicker">VOTRE SÉLECTION</span><h2 id="cart-title">Mon panier</h2>
    <div class="cart-lines"></div><p class="cart-explain">Votre sélection sera envoyée directement à it's DOC sur WhatsApp. Vous pourrez discuter avec la boutique, confirmer les prix et choisir le paiement Mobile Money ou à la livraison.</p>
    <form class="checkout-form">
      <label>Nom complet<input name="customer_name" required maxlength="120" autocomplete="name"></label>
      <label>Téléphone / WhatsApp<input name="phone" required maxlength="30" autocomplete="tel" placeholder="+228…"></label>
      <label>Adresse de livraison à Lomé<input name="address" required maxlength="500" autocomplete="street-address" placeholder="Quartier, rue, repère…"></label>
      <label>Précisions pour la livraison<textarea name="notes" rows="2" maxlength="500" placeholder="Repère, disponibilité…"></textarea></label>
      <label>Comment souhaitez-vous payer ?<select name="payment" required><option value="Paiement à la livraison">Paiement à la livraison</option><option value="Mobile Money (Flooz ou T-Money), après échange WhatsApp">Mobile Money (Flooz / T-Money)</option><option value="À discuter avec la boutique">Je souhaite en discuter avec la boutique</option></select></label>
      <button class="btn primary cart-submit" type="submit">Continuer sur WhatsApp</button>
      <p class="cart-feedback" role="status"></p>
    </form>
  </section>`;
  document.body.appendChild(overlay);
  const lines=overlay.querySelector(".cart-lines"),form=overlay.querySelector(".checkout-form"),feedback=overlay.querySelector(".cart-feedback");
  const close=()=>{overlay.hidden=true;document.body.classList.remove("cart-open");};
  overlay.querySelector(".cart-close").addEventListener("click",close);
  overlay.addEventListener("click",e=>{if(e.target===overlay)close();});
  function render(){
    const count=cart.reduce((n,x)=>n+x.quantity,0);
    bar.textContent="Panier · "+count+" article"+(count>1?"s":"");
    if(!cart.length){lines.innerHTML="<p>Votre panier est vide. Ajoutez des articles depuis la boutique.</p>";return;}
    lines.innerHTML=cart.map((x,i)=>`<div class="cart-line"><div><b>${esc(x.name)}</b><small>Prix à confirmer sur WhatsApp</small></div><div class="cart-qty"><button type="button" data-dec="${i}" aria-label="Diminuer">−</button><span>${x.quantity}</span><button type="button" data-inc="${i}" aria-label="Augmenter">+</button><button type="button" data-del="${i}" aria-label="Retirer">×</button></div></div>`).join("");
    lines.querySelectorAll("[data-dec]").forEach(b=>b.addEventListener("click",()=>{const i=+b.dataset.dec;cart[i].quantity--;if(cart[i].quantity<=0)cart.splice(i,1);save();}));
    lines.querySelectorAll("[data-inc]").forEach(b=>b.addEventListener("click",()=>{cart[+b.dataset.inc].quantity=Math.min(99,cart[+b.dataset.inc].quantity+1);save();}));
    lines.querySelectorAll("[data-del]").forEach(b=>b.addEventListener("click",()=>{cart.splice(+b.dataset.del,1);save();}));
  }
  function openCart(){overlay.hidden=false;document.body.classList.add("cart-open");render();}
  form.addEventListener("submit",e=>{
    e.preventDefault();
    if(!cart.length){feedback.textContent="Ajoutez au moins un article.";return;}
    const fd=new FormData(form);
    const items=cart.map((x,i)=>(i+1)+". "+x.name+" — quantité : "+x.quantity).join("\\n");
    const message=[
      "Bonjour it's DOC, je souhaite passer une commande.","","ARTICLES :",items,"",
      "Nom : "+String(fd.get("customer_name")).trim(),
      "Téléphone : "+String(fd.get("phone")).trim(),
      "Adresse de livraison : "+String(fd.get("address")).trim(),
      "Précisions : "+(String(fd.get("notes")||"").trim()||"Aucune"),
      "Mode de paiement souhaité : "+String(fd.get("payment")),"",
      "Merci de me confirmer la disponibilité, les prix et les frais de livraison."
    ].join("\\n");
    const url="https://wa.me/"+WHATSAPP_NUMBER+"?text="+encodeURIComponent(message);
    feedback.textContent="Ouverture de WhatsApp avec votre commande préremplie…";
    window.location.href=url;
  });
  render();
})();

// Installable app support
(()=>{
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(err => console.warn('Service worker:', err)));
  }
  const button = document.querySelector('#install-app');
  let promptEvent = null;
  const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (!button || standalone) return;
  button.hidden = false;
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); promptEvent = event; button.hidden = false; });
  button.addEventListener('click', async () => {
    if (!promptEvent) { alert('Sur iPhone : ouvrez Partager dans Safari puis Sur l’écran d’accueil. Sur Android : menu du navigateur puis Installer l’application.'); return; }
    promptEvent.prompt(); await promptEvent.userChoice; promptEvent = null; button.hidden = true;
  });
  window.addEventListener('appinstalled', () => { button.hidden = true; promptEvent = null; });
})();