const menu=document.querySelector(".menu");
const nav=document.querySelector("nav");
menu?.addEventListener("click",()=>nav.classList.toggle("open"));
nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
document.querySelector("#year").textContent=new Date().getFullYear();

const SUPABASE_URL="https://anrekbtanhppzdsicolx.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable_UKORMjUHtsCGzcN-FH5gGg_gGNpwuZg";

document.querySelector("#request")?.addEventListener("submit",async e=>{
  e.preventDefault();
  const form=e.currentTarget;
  const feedback=document.querySelector("#feedback");
  const button=form.querySelector('button[type="submit"]');
  const data=new FormData(form);
  const typeMap={
    "Téléphone":"phone",
    "Accessoire / produit électronique":"accessory",
    "Réparation":"repair",
    "Importation depuis la Chine":"china_import",
    "Autre demande":"other"
  };
  button.disabled=true;
  button.textContent="Envoi en cours…";
  feedback.textContent="Transmission sécurisée de votre demande…";
  try{
    const response=await fetch(SUPABASE_URL+"/rest/v1/customer_requests",{
      method:"POST",
      headers:{
        "Content-Type":"application/json",
        "apikey":SUPABASE_PUBLISHABLE_KEY,
        "Authorization":"Bearer "+SUPABASE_PUBLISHABLE_KEY,
        "Prefer":"return=minimal"
      },
      body:JSON.stringify({
        request_type:typeMap[data.get("type")]||"other",
        customer_name:String(data.get("name")||"").trim(),
        phone:String(data.get("phone")||"").trim(),
        message:String(data.get("message")||"").trim(),
        status:"new"
      })
    });
    if(!response.ok) throw new Error("HTTP "+response.status);
    form.reset();
    feedback.textContent="Votre demande a bien été reçue. L'équipe it's DOC pourra vous recontacter.";
  }catch(error){
    feedback.textContent="L'envoi n'a pas abouti. Réessayez plus tard ou contactez directement la boutique.";
  }finally{
    button.disabled=false;
    button.textContent="Préparer ma demande →";
  }
});