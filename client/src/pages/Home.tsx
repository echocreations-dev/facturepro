
import { useEffect, useMemo, useRef, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Building2, FileText, LayoutDashboard, Plus, Printer, Save, Search, Trash2, Users, X, Copy, Check, ChevronLeft, ReceiptText, Eye, Download } from "lucide-react";

type Company = { name:string; tagline:string; address:string; phone:string; email:string; website:string; rc:string; nif:string; nis:string; ai:string; rib:string; logo:string };
type Client = { id:string; name:string; contact:string; address:string; phone:string; email:string; rc:string; nif:string };
type Line = { id:string; reference:string; description:string; subtitle:string; quantity:number; price:number };
type Invoice = { id:string; number:string; date:string; validity:string; currency:string; payment:string; clientId:string; clientName:string; clientAddress:string; clientPhone:string; clientRC:string; clientNIF:string; lines:Line[]; vat:number; discount:number; discountMode:"percent"|"amount"; notes:string; updatedAt:string };
type Workspace = { company:Company; clients:Client[]; invoices:Invoice[] };

const today = new Date().toISOString().slice(0,10);
const uid=()=>Math.random().toString(36).slice(2,10);

const seed:Workspace={
 company:{name:"TOM MACHINE",tagline:"Vente de machines et équipements pour menuiserie et industrie",address:"Oran, Algérie",phone:"+213 555 12 34 56",email:"contact@tommachine.dz",website:"www.tommachine.dz",rc:"",nif:"",nis:"",ai:"",rib:"",logo:""},
 clients:[{id:"client-example",name:"M. Abdelmadjid Tebboune",contact:"",address:"Algérie",phone:"",email:"",rc:"",nif:""}],
 invoices:[{id:"demo-invoice",number:"PF-2026-0001",date:today,validity:"30 jours",currency:"DA",payment:"À convenir",clientId:"client-example",clientName:"M. Abdelmadjid Tebboune",clientAddress:"Algérie",clientPhone:"",clientRC:"",clientNIF:"",lines:[{id:"l1",reference:"TM-SC-01",description:"Scie circulaire",subtitle:"Machine professionnelle pour atelier de menuiserie",quantity:1,price:25000000},{id:"l2",reference:"TM-CH-02",description:"Machine à charnières",subtitle:"Équipement industriel",quantity:1,price:26000000},{id:"l3",reference:"TM-TP-03",description:"Toupie",subtitle:"Modèle atelier",quantity:1,price:70000000},{id:"l4",reference:"TM-MT-04",description:"Dégorgeur / Mortaiseuse",subtitle:"Machine de précision",quantity:1,price:150000000},{id:"l5",reference:"TM-AU-05",description:"Autres machines et équipements",subtitle:"Selon le besoin du client",quantity:1,price:40000000}],vat:19,discount:0,discountMode:"percent",notes:"Les prix sont susceptibles d'être modifiés sans préavis.\nPaiement et conditions de livraison à convenir.",updatedAt:new Date().toISOString()}]
};

const money=(n:number,currency="DA")=>`${new Intl.NumberFormat("fr-DZ",{maximumFractionDigits:2}).format(Number(n)||0)} ${currency}`;

const normalize=(raw:any):Workspace=>({
 company:{...seed.company,...(raw?.company||{})},
 clients:Array.isArray(raw?.clients)?raw.clients.map((c:any)=>({...{rc:"",nif:"",contact:"",phone:"",email:""},...c})):seed.clients,
 invoices:Array.isArray(raw?.invoices)?raw.invoices.map((i:any)=>({...seed.invoices[0],...i,clientRC:i.clientRC||"",clientPhone:i.clientPhone||"",clientNIF:i.clientNIF||"",discount:Number(i.discount)||0,discountMode:i.discountMode||"percent",vat:i.vat===undefined?19:Number(i.vat),lines:Array.isArray(i.lines)?i.lines.map((l:any)=>({...{reference:"",subtitle:""},...l})):[]})):seed.invoices
});

const wordsUnder100=(n:number):string=>{
 const u=["zéro","un","deux","trois","quatre","cinq","six","sept","huit","neuf","dix","onze","douze","treize","quatorze","quinze","seize"];
 if(n<17)return u[n];
 if(n<20)return "dix-"+u[n-10];
 if(n<70){const t=Math.floor(n/10),r=n%10,ds=["","","vingt","trente","quarante","cinquante","soixante"][t];return r===0?ds:r===1?ds+" et un":ds+"-"+u[r]}
 if(n<80)return n===71?"soixante et onze":"soixante-"+wordsUnder100(n-60);
 return n===80?"quatre-vingts":"quatre-vingt-"+wordsUnder100(n-80);
};

const wordsFR=(value:number):string=>{
 let n=Math.floor(Math.abs(value));
 if(!n)return "zéro";
 const parts:string[]=[];
 const scales:[[number,string],[number,string],[number,string]]=[[1_000_000_000,"milliard"],[1_000_000,"million"],[1_000,"mille"]];
 for(const [size,label] of scales){
  const q=Math.floor(n/size);
  if(q){parts.push(size===1000?(q===1?"mille":wordsFR(q)+" mille"):(wordsFR(q)+" "+label+(q>1?"s":"")));n%=size}
 }
 if(n>=100){const h=Math.floor(n/100);parts.push(h===1?"cent":wordsUnder100(h)+" cent"+(n%100===0&&h>1?"s":""));n%=100}
 if(n)parts.push(wordsUnder100(n));
 return parts.join(" ");
};

const amountWords=(n:number,currency:string)=>{
 const rounded=Math.round(n);
 const unit=currency==="EUR"?"euro":"dinar algérien";
 const plural=rounded>1?"s":"";
 return `${wordsFR(rounded)} ${unit}${plural} et zéro centime`;
};

const nextNumber=(invoices:Invoice[])=>{
 const y=new Date().getFullYear();
 const max=invoices.reduce((m,i)=>{const x=i.number.match(new RegExp(`PF-${y}-(\\d+)`));return x?Math.max(m,Number(x[1])):m},0);
 return `PF-${y}-${String(max+1).padStart(4,"0")}`;
};

const makeInvoice=(ws:Workspace):Invoice=>({
 id:uid(),number:nextNumber(ws.invoices),date:today,validity:"30 jours",currency:"DA",payment:"À convenir",clientId:"",clientName:"",clientAddress:"",clientPhone:"",clientRC:"",clientNIF:"",
 lines:[{id:uid(),reference:"",description:"",subtitle:"",quantity:1,price:0}],
 vat:19,discount:0,discountMode:"percent",
 notes:"Les prix sont susceptibles d'être modifiés sans préavis.\nPaiement et conditions de livraison à convenir.",
 updatedAt:new Date().toISOString()
});

function Input({label,value,onChange,type="text",placeholder=""}:{label:string;value:string|number;onChange:(v:string)=>void;type?:string;placeholder?:string}){
 return <label className="field"><span>{label}</span><input type={type} value={value} placeholder={placeholder} onChange={e=>onChange(e.target.value)}/></label>;
}

function PageInput({label,value,onChange,type="text"}:{label:string;value:string|number;onChange:(v:string)=>void;type?:string}){
 return <label className="field"><span>{label}</span><input type={type} value={value} onChange={e=>onChange(e.target.value)}/></label>;
}

export default function Home(){
 const load=trpc.workspace.load.useQuery(undefined,{retry:1});
 const saveMutation=trpc.workspace.save.useMutation();
 const [workspace,setWorkspace]=useState<Workspace>(seed);
 const [view,setView]=useState("dashboard");
 const [draft,setDraft]=useState<Invoice>(seed.invoices[0]);
 const [search,setSearch]=useState("");
 const [toast,setToast]=useState("");
 const [saveError,setSaveError]=useState("");
 const [saveKey,setSaveKey]=useState(()=>{try{return localStorage.getItem("proforma.saveKey")||""}catch{return ""}});
 const [keyDraft,setKeyDraft]=useState("");
 const [locked,setLocked]=useState<{next:Workspace;msg:string}|null>(null);
 const pdfRoot=useRef<HTMLDivElement>(null);
 const logoInput=useRef<HTMLInputElement>(null);

 useEffect(()=>{if(load.data&&typeof load.data==="object"){const w=normalize(load.data);setWorkspace(w);if(w.invoices.length)setDraft(w.invoices[0])}},[load.data]);
 useEffect(()=>{if(toast){const t=setTimeout(()=>setToast(""),3200);return()=>clearTimeout(t)}},[toast]);

 useEffect(()=>{
  let printCopy:HTMLElement|null=null;
  const beforePrint=()=>{
   const source=pdfRoot.current;
   if(!source)return;
   printCopy?.remove();
   const clone=source.cloneNode(true) as HTMLElement;
   clone.className="print-copy";
   clone.removeAttribute("aria-hidden");
   flattenFields(clone);
   document.body.appendChild(clone);
   printCopy=clone;
  };
  const afterPrint=()=>{printCopy?.remove();printCopy=null};
  window.addEventListener("beforeprint",beforePrint);
  window.addEventListener("afterprint",afterPrint);
  return()=>{window.removeEventListener("beforeprint",beforePrint);window.removeEventListener("afterprint",afterPrint);afterPrint()};
 },[]);

 const subtotal=useMemo(()=>draft.lines.reduce((s,l)=>s+(Number(l.quantity)||0)*(Number(l.price)||0),0),[draft.lines]);
 const discountAmount=draft.discountMode==="amount"?Math.min(subtotal,Number(draft.discount)||0):subtotal*(Number(draft.discount)||0)/100;
 const taxable=Math.max(0,subtotal-discountAmount);
 const vatAmount=taxable*(Number(draft.vat)||0)/100;
 const total=taxable+vatAmount;
 const filtered=workspace.invoices.filter(i=>`${i.number} ${i.clientName}`.toLowerCase().includes(search.toLowerCase()));

 const persist=async(next:Workspace,msg:string)=>{
  if(!saveKey){setLocked({next,msg});return}
  setSaveError("");
  try{
   await saveMutation.mutateAsync({key:saveKey,data:JSON.stringify(next)});
   setWorkspace(next);setToast(msg);await load.refetch();
  }catch(e:any){
   console.error("Workspace save failed",e);
   const code=e?.data?.code;
   if(code==="UNAUTHORIZED"){setSaveError("Clé d'enregistrement incorrecte : rien n'a été modifié.");setLocked({next,msg})}
   else if(code==="PRECONDITION_FAILED"){setSaveError("Enregistrement protégé : WORKSPACE_SAVE_KEY n'est pas configuré sur le serveur.")}
   else setSaveError("Échec de l'enregistrement. Vérifiez la connexion puis réessayez.");
  }
 };

 const unlock=async()=>{
  const value=keyDraft.trim();const pending=locked;
  if(!value||!pending||saveMutation.isPending)return;
  try{
   await saveMutation.mutateAsync({key:value,data:JSON.stringify(pending.next)});
   try{localStorage.setItem("proforma.saveKey",value)}catch{}
   setSaveKey(value);setWorkspace(pending.next);setLocked(null);setKeyDraft("");setSaveError("");setToast(pending.msg);await load.refetch();
  }catch(e:any){
   console.error("Workspace unlock failed",e);
   setSaveError(e?.data?.code==="PRECONDITION_FAILED"?"WORKSPACE_SAVE_KEY n'est pas configuré sur le serveur.":"Clé d'enregistrement incorrecte.");
  }
 };

 const saveInvoice=()=>{
  if(!draft.clientName.trim()){setToast("Veuillez saisir le nom du client.");return}
  if(!draft.lines.some(l=>l.description.trim())){setToast("Ajoutez au moins un article.");return}
  const inv={...draft,updatedAt:new Date().toISOString()};
  const invoices=workspace.invoices.some(i=>i.id===inv.id)?workspace.invoices.map(i=>i.id===inv.id?inv:i):[inv,...workspace.invoices];
  void persist({...workspace,invoices},"Facture enregistrée.");
 };

 const uploadLogo=(file?:File)=>{
  if(!file)return;
  if(!["image/png","image/jpeg","image/svg+xml"].includes(file.type)){setToast("Choisissez un fichier PNG, JPG ou SVG.");return}
  if(file.size>1200000){setToast("Logo trop volumineux (maximum 1,2 Mo).");return}
  const reader=new FileReader();
  reader.onload=()=>{setWorkspace(w=>({...w,company:{...w.company,logo:String(reader.result||"")}}));setToast("Logo ajouté. Enregistrez l'entreprise pour le conserver.")};
  reader.readAsDataURL(file);
 };

 const create=()=>{setDraft(makeInvoice(workspace));setView("invoice")};
 const edit=(i:Invoice)=>{setDraft(JSON.parse(JSON.stringify(i)));setView("invoice")};
 const patch=(p:Partial<Invoice>)=>setDraft(x=>({...x,...p}));
 const updateLine=(id:string,p:Partial<Line>)=>patch({lines:draft.lines.map(l=>l.id===id?{...l,...p}:l)});

 const printInvoice=async()=>{
  const src=pdfRoot.current;
  if(!src){void document.fonts.ready.then(()=>window.print());return}
  setToast("Génération du PDF en cours…");
  const exportRoot=src.cloneNode(true) as HTMLElement;
  exportRoot.removeAttribute("aria-hidden");
  flattenFields(exportRoot);
  document.body.classList.add("exporting");
  document.body.appendChild(exportRoot);
  try{
   await document.fonts.ready;
   const {default:html2canvas}=await import("html2canvas");
   const {default:jsPDF}=await import("jspdf");
   const sheets=[...exportRoot.querySelectorAll<HTMLElement>(".invoice-sheet")];
   const pdf=new jsPDF({unit:"mm",format:"a4",orientation:"portrait"});
   for(const [i,sheet] of sheets.entries()){
    const canvas=await html2canvas(sheet,{scale:3,useCORS:true,backgroundColor:"#fff"});
    if(i>0)pdf.addPage();
    pdf.addImage(canvas.toDataURL("image/jpeg",0.97),"JPEG",0,0,210,297);
   }
   pdf.save(`facture-${draft.number||"proforma"}.pdf`);
   setToast("PDF téléchargé ✓");
  }catch(e){
   console.error("PDF export failed",e);
   setToast("Échec de la génération du PDF.");
  }finally{
   exportRoot.remove();
   document.body.classList.remove("exporting");
  }
 };

 const nav=[{id:"dashboard",name:"Tableau de bord",icon:LayoutDashboard},{id:"invoices",name:"Factures",icon:FileText},{id:"clients",name:"Clients",icon:Users},{id:"company",name:"Entreprise",icon:Building2}];
 const company=workspace.company;
 const pages=makePages(draft.lines);

 return <div className="app-shell" dir="ltr">
  <aside className="sidebar">
   <div className="brand"><div className="brand-mark"><ReceiptText size={22}/></div><div><strong>Proforma</strong><span>STUDIO · DZ</span></div></div>
   <div className="workspace-label">ESPACE DE TRAVAIL</div>
   <nav>{nav.map(n=>{const I=n.icon;return <button key={n.id} className={`nav-link ${view===n.id?"active":""}`} onClick={()=>setView(n.id)}><I size={17}/><span>{n.name}</span>{n.id==="invoices"&&<b>{workspace.invoices.length}</b>}</button>})}</nav>
   <div className="sidebar-bottom"><div className="help-chip"><span className="help-dot"/><div><b>Facturation prête</b><small>Devise par défaut : DA</small></div></div><small className="version">PROFORMA STUDIO · 1.0</small></div>
  </aside>

  <main className="main-area">
   <header className="topbar"><div className="breadcrumb">Proforma Studio <ChevronLeft size={14}/><span>{view==="invoice"?"Éditeur de facture":nav.find(n=>n.id===view)?.name}</span></div><div className="top-actions"><span className="user-initial">{company.name.slice(0,1)||"T"}</span><span className="company-short">{company.name}</span></div></header>
   <div className="content-wrap">
    {load.isError&&<div className="error-banner">Impossible de charger les données enregistrées.</div>}
    {saveError&&<div className="error-banner">{saveError}</div>}

    {view==="dashboard"&&<>
     <section className="welcome-row"><div><div className="eyebrow">GESTION COMMERCIALE</div><h1>Vos offres, parfaitement présentées.</h1><p>Créez des factures proforma et retrouvez vos documents enregistrés.</p></div><button className="button primary" onClick={create}><Plus size={17}/> Nouvelle facture</button></section>
     <section className="stats-grid">
      <div className="stat-card"><span className="stat-icon orange"><FileText size={18}/></span><div><small>Factures enregistrées</small><strong>{workspace.invoices.length}</strong><em>documents proforma</em></div></div>
      <div className="stat-card"><span className="stat-icon ink"><Users size={18}/></span><div><small>Clients</small><strong>{workspace.clients.length}</strong><em>contacts sauvegardés</em></div></div>
      <div className="stat-card total-stat"><span className="stat-icon orange"><ReceiptText size={18}/></span><div><small>Montant des offres</small><strong>{money(workspace.invoices.reduce((a,i)=>a+i.lines.reduce((s,l)=>s+l.quantity*l.price,0),0))}</strong><em>Total hors taxes</em></div></div>
     </section>
     <section className="panel invoice-list-panel"><div className="panel-heading"><div><h2>Dernières factures</h2><p>Modifiez, dupliquez ou recherchez un document.</p></div><button className="button subtle" onClick={()=>setView("invoices")}>Voir tout <ChevronLeft size={15}/></button></div><SearchBox search={search} setSearch={setSearch}/><InvoiceTable invoices={filtered.slice(0,8)} onOpen={edit} onDelete={id=>void persist({...workspace,invoices:workspace.invoices.filter(i=>i.id!==id)},"Facture supprimée.")}/></section>
    </>}

    {view==="invoices"&&<>
     <section className="welcome-row"><div><div className="eyebrow">ARCHIVES</div><h1>Factures proforma</h1><p>Consultez et gérez tous vos devis.</p></div><button className="button primary" onClick={create}><Plus size={17}/> Nouvelle facture</button></section>
     <section className="panel invoice-list-panel"><SearchBox search={search} setSearch={setSearch}/><InvoiceTable invoices={filtered} onOpen={edit} onDelete={id=>void persist({...workspace,invoices:workspace.invoices.filter(i=>i.id!==id)},"Facture supprimée.")}/></section>
    </>}

    {view==="invoice"&&<>
     <section className="welcome-row"><div><div className="eyebrow">FACTURE PROFORMA</div><h1>Éditeur de facture</h1><p>Saisissez les coordonnées, les articles et les conditions de l'offre.</p></div><div className="title-actions"><button className="button outline" onClick={()=>void document.fonts.ready.then(()=>window.print())}><Printer size={16}/> Imprimer A4</button><button className="button outline" onClick={printInvoice}><Download size={16}/> PDF</button><button className="button primary" disabled={saveMutation.isPending} onClick={saveInvoice}><Save size={16}/> Enregistrer</button></div></section>

     <div className="editor-layout with-preview">
      <div className="editor-column">
       <section className="panel form-panel"><div className="section-heading"><span className="step-num">01</span><div><h2>Informations de l'offre</h2><p>Référence, date et conditions</p></div></div><div className="form-grid three"><Input label="N° facture" value={draft.number} onChange={v=>patch({number:v})}/><Input label="Date" type="date" value={draft.date} onChange={v=>patch({date:v})}/><Input label="Validité de l'offre" value={draft.validity} onChange={v=>patch({validity:v})}/><label className="field"><span>Devise</span><select value={draft.currency} onChange={e=>patch({currency:e.target.value})}><option>DA</option><option>EUR</option><option>USD</option></select></label><Input label="Conditions de paiement" value={draft.payment} onChange={v=>patch({payment:v})}/><Input label="TVA (%)" type="number" value={draft.vat} onChange={v=>patch({vat:Number(v)||0})}/><label className="field"><span>Type de remise</span><select value={draft.discountMode} onChange={e=>patch({discountMode:e.target.value as "percent"|"amount"})}><option value="percent">Pourcentage</option><option value="amount">Montant fixe</option></select></label><Input label={draft.discountMode==="percent"?"Remise (%)":"Remise (DA)"} type="number" value={draft.discount} onChange={v=>patch({discount:Number(v)||0})}/></div></section>

       <section className="panel form-panel"><div className="section-heading"><span className="step-num">02</span><div><h2>Client</h2><p>Coordonnées et identifiants légaux</p></div></div><div className="form-grid two"><Input label="Nom / raison sociale" value={draft.clientName} onChange={v=>patch({clientName:v})}/><Input label="Adresse" value={draft.clientAddress} onChange={v=>patch({clientAddress:v})}/><Input label="Tél client" value={draft.clientPhone} onChange={v=>patch({clientPhone:v})}/><Input label="RC client" value={draft.clientRC} onChange={v=>patch({clientRC:v})}/><Input label="NIF client" value={draft.clientNIF} onChange={v=>patch({clientNIF:v})}/></div></section>

       <section className="panel form-panel">
        <div className="section-heading section-between"><div className="heading-left"><span className="step-num">03</span><div><h2>Articles et équipements</h2><p>Référence, désignation, quantité et tarif</p></div></div><button className="button small outline" onClick={()=>patch({lines:[...draft.lines,{id:uid(),reference:"",description:"",subtitle:"",quantity:1,price:0}]})}><Plus size={15}/> Ajouter un article</button></div>
        <div className="line-editor"><div className="line-labels product-labels"><span>Référence</span><span>Désignation</span><span>Qté</span><span>Prix unitaire</span><span>Montant</span><i/></div>
         {draft.lines.map((l,i)=><div className="line-row product-row" key={l.id}><input aria-label="Référence" placeholder={`REF-${i+1}`} value={l.reference} onChange={e=>updateLine(l.id,{reference:e.target.value})}/><div className="designation-input"><input aria-label="Désignation" placeholder="Nom du produit" value={l.description} onChange={e=>updateLine(l.id,{description:e.target.value})}/><input aria-label="Description" placeholder="Description complémentaire" value={l.subtitle} onChange={e=>updateLine(l.id,{subtitle:e.target.value})}/></div><input aria-label="Quantité" type="number" min="0" value={l.quantity} onChange={e=>updateLine(l.id,{quantity:Number(e.target.value)})}/><input aria-label="Prix unitaire" type="number" min="0" value={l.price} onChange={e=>updateLine(l.id,{price:Number(e.target.value)})}/><strong>{money(l.quantity*l.price,draft.currency)}</strong><button className="icon-button danger" aria-label="Supprimer" onClick={()=>patch({lines:draft.lines.length>1?draft.lines.filter(x=>x.id!==l.id):[]})}><Trash2 size={15}/></button></div>)}
         {draft.lines.length===0&&<p className="empty-lines">Aucun article. Cliquez sur « Ajouter un article ».</p>}
        </div>
       </section>

       <section className="panel form-panel"><div className="section-heading"><span className="step-num">04</span><div><h2>Émetteur et pied de page</h2><p>Complétez ces informations dans Paramètres entreprise.</p></div></div><p className="note-callout">Les coordonnées légales, le RIB et la signature sont reprises de vos paramètres d'entreprise.</p><label className="field"><span>Remarques / conditions</span><textarea rows={3} value={draft.notes} onChange={e=>patch({notes:e.target.value})}/></label></section>

       <div className="bottom-actions"><button className="button primary" onClick={saveInvoice}><Save size={16}/> Enregistrer</button><button className="button outline" onClick={()=>void document.fonts.ready.then(()=>window.print())}><Printer size={16}/> Imprimer A4</button><button className="button outline" onClick={printInvoice}><Download size={16}/> PDF</button></div>
      </div>

      <div className="preview-column">
       <div className="preview-caption"><span><Eye size={15}/> Aperçu A4 · {pages.length} page(s)</span><button className="print-btn" onClick={()=>logoInput.current?.click()}>Logo</button><button className="print-btn" onClick={printInvoice}><Download size={15}/> PDF</button></div>
       <InvoicePages company={company} invoice={draft} pages={pages} subtotal={subtotal} discountAmount={discountAmount} vatAmount={vatAmount} total={total} onLogoClick={()=>logoInput.current?.click()} onInvoiceChange={patch} onCompanyChange={p=>setWorkspace(w=>({...w,company:{...w.company,...p}}))} onLineChange={updateLine}/>
      </div>
     </div>
    </>}

    {view==="company"&&<>
     <section className="welcome-row"><div><div className="eyebrow">PARAMÈTRES</div><h1>Informations de l'entreprise</h1><p>Ces informations sont insérées automatiquement dans chaque facture.</p></div><button className="button primary" onClick={()=>void persist(workspace,"Informations enregistrées.")}><Save size={16}/> Enregistrer</button></section>
     <section className="panel form-panel company-form"><div className="form-grid two">
      <Input label="Raison sociale" value={company.name} onChange={v=>setWorkspace({...workspace,company:{...company,name:v}})}/>
      <Input label="Activité" value={company.tagline} onChange={v=>setWorkspace({...workspace,company:{...company,tagline:v}})}/>
      <Input label="Adresse" value={company.address} onChange={v=>setWorkspace({...workspace,company:{...company,address:v}})}/>
      <Input label="Téléphone" value={company.phone} onChange={v=>setWorkspace({...workspace,company:{...company,phone:v}})}/>
      <Input label="E-mail" value={company.email} onChange={v=>setWorkspace({...workspace,company:{...company,email:v}})}/>
      <Input label="Site web" value={company.website} onChange={v=>setWorkspace({...workspace,company:{...company,website:v}})}/>
      <Input label="RC fournisseur" value={company.rc} onChange={v=>setWorkspace({...workspace,company:{...company,rc:v}})}/>
      <Input label="NIF fournisseur" value={company.nif} onChange={v=>setWorkspace({...workspace,company:{...company,nif:v}})}/>
      <Input label="NIS fournisseur" value={company.nis} onChange={v=>setWorkspace({...workspace,company:{...company,nis:v}})}/>
      <Input label="AI fournisseur" value={company.ai} onChange={v=>setWorkspace({...workspace,company:{...company,ai:v}})}/>
      <Input label="RIB" value={company.rib} onChange={v=>setWorkspace({...workspace,company:{...company,rib:v}})}/>
      <Input label="URL du logo (facultatif)" value={company.logo.startsWith("data:")?"Logo importé":company.logo} onChange={v=>setWorkspace({...workspace,company:{...company,logo:v}})}/>
      <div className="logo-setting"><button className="button outline" onClick={()=>logoInput.current?.click()}>Téléverser le logo (PNG, JPG, SVG)</button>{company.logo&&<img src={company.logo} alt="Aperçu du logo"/>}</div>
     </div></section>
    </>}

    {view==="clients"&&<section className="panel clients-panel"><div className="panel-heading"><div><h2>Clients enregistrés</h2><p>Les clients sont conservés avec leurs références RC et NIF.</p></div></div>{workspace.clients.map(c=><div className="client-card" key={c.id}><div className="client-avatar">{c.name.slice(0,1)}</div><div className="client-info"><b>{c.name}</b><span>{c.address}</span><small>RC {c.rc||"—"} · NIF {c.nif||"—"}</small></div></div>)}</section>}
   </div>
  </main>

  <input ref={logoInput} className="logo-file-input" type="file" accept="image/png,image/jpeg,image/svg+xml" onChange={e=>uploadLogo(e.target.files?.[0])}/>
  <div className="pdf-source" ref={pdfRoot} aria-hidden="true"><InvoicePages company={company} invoice={draft} pages={pages} subtotal={subtotal} discountAmount={discountAmount} vatAmount={vatAmount} total={total}/></div>

  {locked&&<div className="modal-backdrop"><form className="modal" onSubmit={e=>{e.preventDefault();void unlock()}}><div className="modal-heading"><h2>Enregistrement protégé</h2></div><p className="note-callout">Les données sont en lecture seule. Saisissez la clé d'enregistrement pour modifier les factures, les clients et l'entreprise.</p><label className="field"><span>Clé d'enregistrement</span><input type="password" autoFocus autoComplete="current-password" value={keyDraft} onChange={e=>setKeyDraft(e.target.value)} placeholder="••••••••"/></label><div className="modal-actions"><button className="button primary" type="submit" disabled={saveMutation.isPending}>Déverrouiller</button><button className="button outline" type="button" onClick={()=>{setLocked(null);setKeyDraft("")}}>Annuler</button></div></form></div>}
  {toast&&<div className="toast"><Check size={17}/>{toast}</div>}
 </div>;
}

function makePages(lines:Line[]){
 const first=6,continuation=15,last=6;
 const all=lines.length?lines:[];
 if(all.length<=first)return [{lines:all,first:true,last:true}];
 const out=[{lines:all.slice(0,first),first:true,last:false}];
 let pos=first;
 while(all.length-pos>last){
  let n=Math.min(continuation,all.length-pos-last);
  if(n<1)n=Math.min(continuation,all.length-pos);
  out.push({lines:all.slice(pos,pos+n),first:false,last:false});
  pos+=n;
 }
 out.push({lines:all.slice(pos),first:false,last:true});
 return out;
}

function InlineValue({value,onChange,type="text",className="",dataMoney}:{value:string|number;onChange?:(value:string)=>void;type?:string;className?:string;dataMoney?:boolean}){
 return <input className={`paper-edit-input ${className}`} type={type} value={value??""} data-money={dataMoney?"true":undefined} readOnly={!onChange} onChange={e=>onChange?.(e.target.value)}/>;
}

/* Transforme les champs éditables en texte figé pour l'impression et l'export PDF. */
function flattenFields(root:HTMLElement){
 root.querySelectorAll<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>("input,textarea,select").forEach(field=>{
  let value=field instanceof HTMLSelectElement?(field.selectedOptions[0]?.textContent||""):field.value;
  if(field instanceof HTMLInputElement&&field.type==="date"&&value){const [y,m,d]=value.split("-");if(y&&m&&d)value=`${d}/${m}/${y}`}
  if(field instanceof HTMLInputElement&&field.dataset.money)value=new Intl.NumberFormat("fr-DZ",{maximumFractionDigits:2}).format(Number(value)||0);
  const span=document.createElement("span");
  span.className=`${field.className} print-field-value`;
  span.textContent=value;
  const style=getComputedStyle(field);
  span.style.cssText=`display:${field instanceof HTMLTextAreaElement?"block":style.display};min-height:${style.minHeight};font:${style.font};line-height:${style.lineHeight};text-align:${style.textAlign};white-space:pre-wrap;overflow-wrap:anywhere;`;
  field.replaceWith(span);
 });
}

function InvoicePages({company,invoice,pages,subtotal,discountAmount,vatAmount,total,onLogoClick,onInvoiceChange,onCompanyChange,onLineChange}:{company:Company;invoice:Invoice;pages:{lines:Line[];first:boolean;last:boolean}[];subtotal:number;discountAmount:number;vatAmount:number;total:number;onLogoClick?:()=>void;onInvoiceChange?:(p:Partial<Invoice>)=>void;onCompanyChange?:(p:Partial<Company>)=>void;onLineChange?:(id:string,p:Partial<Line>)=>void}){
 return <div className="invoice-pages">
  {pages.map((page,index)=><section className="invoice-sheet" key={index} dir="ltr">
   <div className="sheet-content">
    {page.first&&<>
     <div className="paper-head">
      <div className="paper-logo">
       {company.logo?<img src={company.logo} crossOrigin="anonymous" alt="Logo"/>:<div className="paper-logo-mark"><ReceiptText size={27}/></div>}
       <div>
        <InlineValue className="paper-company-name" value={company.name||"Entreprise"} onChange={onCompanyChange?v=>onCompanyChange({name:v}):undefined}/>
        <InlineValue className="paper-company-tagline" value={company.tagline} onChange={onCompanyChange?v=>onCompanyChange({tagline:v}):undefined}/>
       </div>
       {onLogoClick&&<button className="logo-dropzone" type="button" onClick={onLogoClick}>＋ Logo</button>}
      </div>
      <div className="paper-title"><h2>FACTURE<br/><em>PROFORMA</em></h2><InlineValue className="paper-number-edit" value={invoice.number} onChange={onInvoiceChange?v=>onInvoiceChange({number:v}):undefined}/></div>
     </div>
     <div className="paper-rule"/>
     <div className="paper-parties">
      <div>
       <b className="party-label">FOURNISSEUR</b>
       <InlineValue className="party-name-edit" value={company.name} onChange={onCompanyChange?v=>onCompanyChange({name:v}):undefined}/>
       <InlineValue value={company.address} onChange={onCompanyChange?v=>onCompanyChange({address:v}):undefined}/>
       <span data-empty={!company.phone&&!company.email?"true":undefined}>Tél : <InlineValue value={company.phone} onChange={onCompanyChange?v=>onCompanyChange({phone:v}):undefined}/> · <InlineValue value={company.email} onChange={onCompanyChange?v=>onCompanyChange({email:v}):undefined}/></span>
       <span data-empty={!company.website?"true":undefined}>Web : <InlineValue value={company.website} onChange={onCompanyChange?v=>onCompanyChange({website:v}):undefined}/></span>
       <span data-empty={!company.rc&&!company.nif?"true":undefined}>RC : <InlineValue value={company.rc} onChange={onCompanyChange?v=>onCompanyChange({rc:v}):undefined}/> · NIF : <InlineValue value={company.nif} onChange={onCompanyChange?v=>onCompanyChange({nif:v}):undefined}/></span>
       <span data-empty={!company.nis&&!company.ai?"true":undefined}>NIS : <InlineValue value={company.nis} onChange={onCompanyChange?v=>onCompanyChange({nis:v}):undefined}/> · AI : <InlineValue value={company.ai} onChange={onCompanyChange?v=>onCompanyChange({ai:v}):undefined}/></span>
      </div>
      <div>
       <b className="party-label">CLIENT</b>
       <InlineValue className="party-name-edit" value={invoice.clientName||"Nom du client"} onChange={onInvoiceChange?v=>onInvoiceChange({clientName:v}):undefined}/>
       <InlineValue value={invoice.clientAddress||"Adresse du client"} onChange={onInvoiceChange?v=>onInvoiceChange({clientAddress:v}):undefined}/>
       <span data-empty={!invoice.clientPhone?"true":undefined}>Tél : <InlineValue value={invoice.clientPhone} onChange={onInvoiceChange?v=>onInvoiceChange({clientPhone:v}):undefined}/></span>
       <span data-empty={!invoice.clientRC&&!invoice.clientNIF?"true":undefined}>RC : <InlineValue value={invoice.clientRC} onChange={onInvoiceChange?v=>onInvoiceChange({clientRC:v}):undefined}/> · NIF : <InlineValue value={invoice.clientNIF} onChange={onInvoiceChange?v=>onInvoiceChange({clientNIF:v}):undefined}/></span>
      </div>
     </div>
     <div className="paper-meta">
      <div><small>DATE</small><InlineValue type="date" value={invoice.date} onChange={onInvoiceChange?v=>onInvoiceChange({date:v}):undefined}/></div>
      <div><small>VALIDITÉ DE L'OFFRE</small><InlineValue value={invoice.validity} onChange={onInvoiceChange?v=>onInvoiceChange({validity:v}):undefined}/></div>
      <div><small>DEVISE</small><InlineValue value={invoice.currency} onChange={onInvoiceChange?v=>onInvoiceChange({currency:v}):undefined}/></div>
      <div><small>CONDITIONS DE PAIEMENT</small><InlineValue value={invoice.payment} onChange={onInvoiceChange?v=>onInvoiceChange({payment:v}):undefined}/></div>
     </div>
    </>}

    <div className="table-caption">{page.first?"DÉTAIL DES PRODUITS":"DÉTAIL DES PRODUITS — SUITE"} <span>Page {index+1}/{pages.length}</span></div>
    <table className="paper-table">
     <thead><tr><th>N°</th><th>RÉFÉRENCE</th><th>DÉSIGNATION</th><th>QTÉ</th><th>PRIX UNITAIRE</th><th>MONTANT</th></tr></thead>
     <tbody>
      {page.lines.map((l,j)=>{
       const globalIndex=pages.slice(0,index).reduce((s,p)=>s+p.lines.length,0)+j;
       return <tr key={l.id}>
        <td data-label="N°">{String(globalIndex+1).padStart(2,"0")}</td>
        <td data-label="Référence"><InlineValue value={l.reference||"—"} onChange={onLineChange?v=>onLineChange(l.id,{reference:v}):undefined}/></td>
        <td data-label="Désignation"><InlineValue className="line-description-edit" value={l.description||"—"} onChange={onLineChange?v=>onLineChange(l.id,{description:v}):undefined}/><InlineValue className="line-subtitle-edit" value={l.subtitle||""} onChange={onLineChange?v=>onLineChange(l.id,{subtitle:v}):undefined}/></td>
        <td><InlineValue type="number" value={l.quantity} onChange={onLineChange?v=>onLineChange(l.id,{quantity:Number(v)||0}):undefined}/></td>
        <td><InlineValue type="number" dataMoney value={l.price} onChange={onLineChange?v=>onLineChange(l.id,{price:Number(v)||0}):undefined}/></td>
        <td>{money(l.price*l.quantity,invoice.currency)}</td>
       </tr>;
      })}
     </tbody>
    </table>

    {page.last&&<>
     <div className="paper-sums">
      <div><span>TOTAL HT</span><b>{money(subtotal,invoice.currency)}</b></div>
      {(discountAmount>0||Number(invoice.discount)>0)&&<div><span>REMISE {onInvoiceChange&&<><select className="paper-edit-select" value={invoice.discountMode} onChange={e=>onInvoiceChange({discountMode:e.target.value as "percent"|"amount"})}><option value="percent">%</option><option value="amount">{invoice.currency}</option></select><InlineValue type="number" value={invoice.discount} onChange={v=>onInvoiceChange({discount:Number(v)||0})}/></>}</span><b>- {money(discountAmount,invoice.currency)}</b></div>}
      <div><span>TVA ({onInvoiceChange?<InlineValue type="number" value={invoice.vat} onChange={v=>onInvoiceChange({vat:Number(v)||0})}/>:invoice.vat}%)</span><b>{money(vatAmount,invoice.currency)}</b></div>
      <div className="paper-grand"><span>TOTAL TTC</span><b>{money(total,invoice.currency)}</b></div>
     </div>
     <div className="amount-words"><b>ARRÊTÉE LA PRÉSENTE FACTURE À LA SOMME DE :</b><span>{amountWords(total,invoice.currency)}</span></div>
    </>}

    <div className="last-page-spacer"/>

    <footer className="paper-footer">
     <div className="footer-remarks">
      <b>REMARQUES & CONDITIONS</b>
      <textarea className="paper-edit-input footer-notes-edit" value={invoice.notes||""} readOnly={!onInvoiceChange} onChange={e=>onInvoiceChange?.({notes:e.target.value})}/>
      <b className="rib-label" data-empty={!company.rib?"true":undefined}>RIB : <InlineValue value={company.rib||"À renseigner"} onChange={onCompanyChange?v=>onCompanyChange({rib:v}):undefined}/></b>
     </div>
     <div className="footer-signature"><b>Cachet et signature</b><div className="signature-box"/></div>
     <div className="footer-contact">{[company.phone,company.email,company.website].filter(Boolean).join("   ·   ")}</div>
    </footer>
   </div>
  </section>)}
 </div>;
}

function SearchBox({search,setSearch}:{search:string;setSearch:(v:string)=>void}){
 return <div className="searchbox"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher par numéro ou client"/></div>;
}

function InvoiceTable({invoices,onOpen,onDelete}:{invoices:Invoice[];onOpen:(i:Invoice)=>void;onDelete:(id:string)=>void}){
 return <div className="table-wrap"><table className="invoices-table"><thead><tr><th>N° facture</th><th>Client</th><th>Date</th><th>Montant TTC</th><th/></tr></thead><tbody>{invoices.map(i=><tr key={i.id}><td><button className="invoice-link" onClick={()=>onOpen(i)}>{i.number}</button></td><td>{i.clientName}</td><td>{i.date}</td><td className="amount-cell">{money(i.lines.reduce((s,l)=>s+l.quantity*l.price,0)*(1+(i.vat||0)/100))}</td><td><button className="icon-button" onClick={()=>onOpen(i)}><Copy size={15}/></button><button className="icon-button danger" onClick={()=>onDelete(i.id)}><Trash2 size={15}/></button></td></tr>)}</tbody></table></div>;
}
