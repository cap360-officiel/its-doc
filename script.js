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