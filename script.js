const menu=document.querySelector(".menu");
const nav=document.querySelector("nav");
menu?.addEventListener("click",()=>nav.classList.toggle("open"));
nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
const year=document.querySelector("#year");
if(year) year.textContent=new Date().getFullYear();

const SUPABASE_URL="https://anrekbtanhppzdsicolx.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable_UKORMjUHtsCGzcN-FH5gGg_gGNpwuZg";
const form=document.querySelector("#request");
const typeSelect=form?.elements.namedItem("type");
const repairFields=document.querySelector("#repair-fields");

function toggleRepairFields(){
  const isRepair=typeSelect?.value==="Réparation";
  if(repairFields) repairFields.hidden=!isRepair;
  ["device_brand","device_model","preferred_date","preferred_time"].forEach(name=>{
    const field=form?.elements.namedItem(name);
    if(field) field.required=isRepair && ["device_brand","device_model"].includes(name);
  });
}
typeSelect?.addEventListener("change",toggleRepairFields);
toggleRepairFields();

form?.addEventListener("submit",async event=>{
  event.preventDefault();
  const feedback=document.querySelector("#feedback");
  const button=form.querySelector('button[type="submit"]');
  const data=new FormData(form);
  const isRepair=data.get("type")==="Réparation";
  const typeMap={"Téléphone":"phone","Accessoire / produit électronique":"accessory","Réparation":"repair","Importation depuis la Chine":"china_import","Autre demande":"other"};
  const clean=name=>String(data.get(name)||"").trim();
  const payload=isRepair ? {
    customer_name:clean("name"),
    phone:clean("phone"),
    device_brand:clean("device_brand"),
    device_model:clean("device_model"),
    issue_description:clean("message"),
    preferred_date:clean("preferred_date")||null,
    preferred_time:clean("preferred_time")||null
  } : {
    request_type:typeMap[clean("type")]||"other",
    customer_name:clean("name"),
    phone:clean("phone"),
    message:clean("message"),
    status:"new"
  };
  const table=isRepair?"repair_appointments":"customer_requests";
  button.disabled=true;
  button.textContent="Envoi en cours…";
  feedback.textContent="Transmission sécurisée de votre demande…";
  try{
    const response=await fetch(SUPABASE_URL+"/rest/v1/"+table,{
      method:"POST",
      headers:{"Content-Type":"application/json","apikey":SUPABASE_PUBLISHABLE_KEY,"Authorization":"Bearer "+SUPABASE_PUBLISHABLE_KEY,"Prefer":"return=minimal"},
      body:JSON.stringify(payload)
    });
    if(!response.ok) throw new Error("HTTP "+response.status+" "+await response.text());
    form.reset();
    toggleRepairFields();
    feedback.textContent=isRepair
      ?"Votre demande de réparation a bien été reçue. L'équipe vous contactera pour confirmer le rendez-vous."
      :"Votre demande a bien été reçue. L'équipe it's DOC pourra vous recontacter.";
  }catch(error){
    console.error("Erreur d'envoi it's DOC:",error);
    feedback.textContent="L'envoi n'a pas abouti. Réessayez plus tard ou contactez la boutique sur WhatsApp au +228 79 74 36 54.";
  }finally{
    button.disabled=false;
    button.textContent="Envoyer ma demande →";
  }
});
