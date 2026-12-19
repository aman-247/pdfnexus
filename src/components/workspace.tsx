"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { FileText, Combine, Scissors, RotateCw, ShieldCheck, LockKeyhole, ArrowUpRight, UploadCloud, X, Plus, CheckCircle2, AlertCircle, Download, Menu, Zap, ChevronDown } from "lucide-react";
import { downloadPdf, mergePdfs, rotatePdf, splitPdf } from "@/lib/pdf";

type ToolId = "merge" | "split" | "rotate";
type Tool = { id: ToolId; name: string; description: string; detail: string; icon: typeof Combine; tag?: string };
const tools: Tool[] = [
  { id:"merge", name:"Merge PDF", description:"Combine multiple files into one document.", detail:"Join files in the order you choose.", icon:Combine, tag:"Popular" },
  { id:"split", name:"Split PDF", description:"Extract only the pages you need.", detail:"Choose individual pages or page ranges.", icon:Scissors },
  { id:"rotate", name:"Rotate PDF", description:"Correct page orientation in seconds.", detail:"Rotate every page by 90, 180 or 270 degrees.", icon:RotateCw }
];

export default function Workspace() {
  const [active, setActive] = useState<ToolId>("merge");
  const [files, setFiles] = useState<File[]>([]);
  const [pageRange, setPageRange] = useState("1");
  const [angle, setAngle] = useState(90);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{type:"success"|"error";text:string}|null>(null);
  const [dragging, setDragging] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const current = useMemo(() => tools.find(t => t.id === active)!, [active]);

  const addFiles = useCallback((incoming: FileList | File[]) => {
    const valid = Array.from(incoming).filter(file => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
    if (valid.length !== incoming.length) setMessage({type:"error",text:"Only PDF files are supported."});
    setFiles(previous => [...previous, ...valid].slice(0, 12));
  }, []);

  const chooseTool = (id: ToolId) => { setActive(id); setFiles([]); setMessage(null); };
  const run = async () => {
    setMessage(null);
    if (!files.length) { setMessage({type:"error",text:"Add a PDF file to continue."}); return; }
    if (active === "merge" && files.length < 2) { setMessage({type:"error",text:"Merge needs at least two PDF files."}); return; }
    setBusy(true);
    try {
      let result: Uint8Array;
      let filename: string;
      if (active === "merge") { result = await mergePdfs(files); filename = "pdfnexus-merged.pdf"; }
      else if (active === "split") { result = await splitPdf(files[0], pageRange); filename = "pdfnexus-pages.pdf"; }
      else { result = await rotatePdf(files[0], angle); filename = "pdfnexus-rotated.pdf"; }
      downloadPdf(result, filename);
      setMessage({type:"success",text:"Your PDF is ready. The download should begin automatically."});
    } catch (error) {
      setMessage({type:"error",text:error instanceof Error ? error.message : "Something went wrong while processing the PDF."});
    } finally { setBusy(false); }
  };

  return <main>
    <header style={{background:"#fff",borderBottom:"1px solid #e9ebf1"}}>
      <div className="shell" style={{height:76,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <a href="#" aria-label="PDFNEXUS home" style={{display:"flex",alignItems:"center",gap:11,textDecoration:"none",color:"#172033"}}>
          <span style={{width:38,height:38,borderRadius:11,background:"#6654d8",display:"grid",placeItems:"center",color:"#fff"}}><FileText size={21}/></span>
          <span style={{fontWeight:800,fontSize:19,letterSpacing:"-.7px"}}>PDF<span style={{color:"#6855d9"}}>NEXUS</span></span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation" style={{display:"flex",alignItems:"center",gap:30,fontSize:13,fontWeight:600,color:"#697386"}}>
          <a href="#tools" style={{color:"inherit",textDecoration:"none"}}>All tools</a>
          <a href="#workspace" style={{color:"inherit",textDecoration:"none"}}>Workspace</a>
          <a href="#privacy" style={{color:"inherit",textDecoration:"none"}}>Privacy</a>
        </nav>
        <button onClick={()=>setMobileMenu(v=>!v)} aria-label="Toggle navigation" style={{display:"none",border:0,background:"transparent"}} className="mobile-toggle"><Menu/></button>
        <div className="desktop-nav" style={{display:"flex",alignItems:"center",gap:7,color:"#6b7280",fontSize:12,fontWeight:600}}><ShieldCheck size={16} color="#2f9a70"/> Files stay on your device</div>
      </div>
      {mobileMenu && <nav className="shell" style={{paddingBottom:16,display:"flex",gap:18,fontSize:14}}><a href="#tools">All tools</a><a href="#workspace">Workspace</a><a href="#privacy">Privacy</a></nav>}
    </header>

    <section className="shell" style={{paddingTop:76,paddingBottom:48}}>
      <div style={{maxWidth:760,margin:"0 auto",textAlign:"center"}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:8,padding:"7px 12px",border:"1px solid #e7e3fb",borderRadius:99,background:"#f1efff",color:"#5949c1",fontSize:11,fontWeight:800,letterSpacing:".7px"}}><Zap size={13}/> YOUR PDF WORKSPACE</div>
        <h1 className="hero-title" style={{fontSize:56,lineHeight:1.06,letterSpacing:-2.8,margin:"22px 0 16px",fontWeight:800}}>Every PDF task.<br/><span style={{color:"#6855d9"}}>One calm workspace.</span></h1>
        <p style={{fontSize:16,lineHeight:1.7,color:"#687386",maxWidth:570,margin:"0 auto"}}>Merge, split and rotate documents with a clean, secure workflow. No account needed to get started.</p>
      </div>
    </section>

    <section id="tools" className="shell" style={{paddingBottom:34}}>
      <div style={{display:"flex",alignItems:"end",justifyContent:"space-between",marginBottom:17}}>
        <div><div style={{fontSize:11,fontWeight:800,color:"#8b83b8",letterSpacing:1.2,textTransform:"uppercase"}}>PDF essentials</div><h2 style={{fontSize:22,letterSpacing:-.7,margin:"5px 0 0"}}>Choose a tool</h2></div>
        <span style={{fontSize:12,color:"#8992a2"}}>3 tools available</span>
      </div>
      <div className="tool-grid" style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",gap:14}}>
        {tools.map(tool => <button key={tool.id} onClick={()=>chooseTool(tool.id)} className="panel tool-card" aria-pressed={active===tool.id} style={{padding:19,textAlign:"left",cursor:"pointer",border:active===tool.id?"1.5px solid #8a7ce4":"1px solid #e8ebf1",background:active===tool.id?"#fbfaff":"#fff",position:"relative"}}>
          {tool.tag && <span style={{position:"absolute",right:14,top:14,fontSize:9,fontWeight:800,color:"#6958cf",background:"#efedff",padding:"5px 7px",borderRadius:5}}>{tool.tag}</span>}
          <span style={{width:42,height:42,borderRadius:12,display:"grid",placeItems:"center",background:active===tool.id?"#e9e5ff":"#f1f2f7",color:"#6755d6"}}><tool.icon size={20}/></span>
          <div style={{fontSize:15,fontWeight:750,marginTop:15}}>{tool.name}</div>
          <div style={{fontSize:12,lineHeight:1.55,color:"#788294",marginTop:6,minHeight:38}}>{tool.description}</div>
          <div style={{fontSize:11,fontWeight:750,color:"#6655d2",marginTop:12,display:"flex",alignItems:"center",gap:5}}>Open tool <ArrowUpRight size={13}/></div>
        </button>)}
      </div>
    </section>

    <section id="workspace" className="shell" style={{paddingBottom:78}}>
      <div className="panel" style={{padding:24}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"start",gap:12,marginBottom:22}}>
          <div><div style={{fontSize:11,fontWeight:800,color:"#8b83b8",letterSpacing:1.1,textTransform:"uppercase"}}>Your workspace</div><h2 style={{fontSize:23,letterSpacing:-.7,margin:"5px 0"}}>{current.name}</h2><p style={{fontSize:13,color:"#788294",margin:0}}>{current.detail}</p></div>
          <span style={{fontSize:11,fontWeight:700,color:"#39936f",background:"#eaf7f1",padding:"7px 10px",borderRadius:99,whiteSpace:"nowrap"}}>Browser-based</span>
        </div>
        <div className={`dropzone ${dragging?"dragging":""}`} onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);addFiles(e.dataTransfer.files)}} onClick={()=>inputRef.current?.click()} role="button" tabIndex={0} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();inputRef.current?.click()}}} style={{minHeight:178,borderRadius:13,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:24,cursor:"pointer",textAlign:"center"}}>
          <span style={{width:48,height:48,borderRadius:14,background:"#efedff",color:"#6855d9",display:"grid",placeItems:"center"}}><UploadCloud size={23}/></span>
          <div style={{fontWeight:750,fontSize:15,marginTop:13}}>Drop your PDF files here</div>
          <div style={{fontSize:12,color:"#818a9a",marginTop:5}}>or <span style={{color:"#6855d9",fontWeight:750}}>browse files</span> from your device</div>
          <div style={{fontSize:10,color:"#9aa2af",marginTop:12}}>PDF files only · Up to 12 files · Processed locally in your browser</div>
          <input ref={inputRef} type="file" accept="application/pdf,.pdf" multiple={active==="merge"} onChange={e=>{if(e.target.files)addFiles(e.target.files);e.currentTarget.value=""}} hidden/>
        </div>
        {files.length>0 && <div style={{marginTop:17}}>
          <div style={{fontSize:12,fontWeight:750,marginBottom:9,display:"flex",justifyContent:"space-between"}}><span>Selected files ({files.length})</span><button onClick={()=>setFiles([])} style={{border:0,background:"none",color:"#7668cf",fontSize:11,fontWeight:700,cursor:"pointer"}}>Remove all</button></div>
          {files.map((file,index)=><div key={`${file.name}-${index}`} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",border:"1px solid #edf0f4",borderRadius:9,marginTop:7}}>
            <FileText size={18} color="#7465d4"/><div style={{flex:1,minWidth:0}}><div style={{fontSize:12,fontWeight:650,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{file.name}</div><div style={{fontSize:10,color:"#8992a2",marginTop:2}}>{(file.size/1024/1024).toFixed(2)} MB</div></div>
            <button aria-label={`Remove ${file.name}`} onClick={()=>setFiles(old=>old.filter((_,i)=>i!==index))} style={{border:0,background:"transparent",color:"#9299a6",cursor:"pointer"}}><X size={16}/></button>
          </div>)}
        </div>}
        {active==="split" && <div style={{marginTop:17}}><label htmlFor="pages" style={{fontSize:12,fontWeight:750,display:"block",marginBottom:7}}>Pages to extract</label><input id="pages" value={pageRange} onChange={e=>setPageRange(e.target.value)} placeholder="Example: 1, 3-5, 8" style={{width:"100%",maxWidth:360,border:"1px solid #dfe3eb",borderRadius:8,padding:"11px 12px",fontSize:13}}/><p style={{fontSize:11,color:"#8790a0",marginTop:6}}>Use commas for separate pages and hyphens for ranges.</p></div>}
        {active==="rotate" && <div style={{marginTop:17}}><label htmlFor="angle" style={{fontSize:12,fontWeight:750,display:"block",marginBottom:7}}>Rotation angle</label><select id="angle" value={angle} onChange={e=>setAngle(Number(e.target.value))} style={{border:"1px solid #dfe3eb",borderRadius:8,padding:"10px 12px",background:"#fff",fontSize:13}}><option value={90}>90° clockwise</option><option value={180}>180°</option><option value={270}>270° clockwise</option></select></div>}
        {message && <div role="status" aria-live="polite" style={{marginTop:15,padding:"11px 13px",borderRadius:9,display:"flex",gap:9,alignItems:"center",background:message.type==="success"?"#edf8f2":"#fff1f0",color:message.type==="success"?"#287a55":"#b5473e",fontSize:12}}>{message.type==="success"?<CheckCircle2 size={16}/>:<AlertCircle size={16}/>}<span>{message.text}</span></div>}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,marginTop:22,flexWrap:"wrap"}}>
          <div style={{fontSize:11,color:"#8b93a1",display:"flex",alignItems:"center",gap:6}}><ShieldCheck size={14} color="#39936f"/> Your files are processed on this device.</div>
          <button onClick={run} disabled={busy||files.length===0} style={{border:0,borderRadius:9,background:busy||!files.length?"#aaa5c8":"#6855d9",color:"#fff",padding:"12px 19px",fontWeight:750,fontSize:12,cursor:busy||!files.length?"not-allowed":"pointer",display:"flex",alignItems:"center",gap:9}}>{busy?"Processing…":<>Process PDF <ArrowUpRight size={15}/></>}</button>
        </div>
      </div>
    </section>

    <section id="privacy" style={{background:"#f0eff8",borderTop:"1px solid #e7e5f1",borderBottom:"1px solid #e7e5f1"}}>
      <div className="shell" style={{paddingTop:34,paddingBottom:34,display:"flex",alignItems:"center",gap:17}}>
        <span style={{width:43,height:43,flexShrink:0,borderRadius:12,background:"#e2defb",color:"#6655d5",display:"grid",placeItems:"center"}}><LockKeyhole size={20}/></span>
        <div><div style={{fontWeight:750,fontSize:14}}>Privacy-first by design</div><p style={{fontSize:12,color:"#737c8d",lineHeight:1.6,margin:"4px 0 0"}}>The included tools run in your browser. Your selected files are not sent to a PDFNEXUS server. Avoid uploading documents to any online tool unless you trust its privacy practices.</p></div>
      </div>
    </section>
    <footer className="shell" style={{paddingTop:25,paddingBottom:30,display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap",fontSize:11,color:"#9299a6"}}><span>© {new Date().getFullYear()} PDFNEXUS</span><span>Made for documents that matter.</span></footer>
    <style jsx>{`.mobile-toggle{display:none}@media(max-width:640px){.mobile-toggle{display:block}.desktop-nav{display:none!important}}`}</style>
  </main>;
}
