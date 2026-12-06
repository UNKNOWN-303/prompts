import React, { useEffect, useMemo, useState } from "react";
import {
  Activity, Archive, ArrowDownToLine, ArrowUpFromLine, Blocks, BookOpen,
  Check, ChevronDown, CircleHelp, Clock3, Code2, Copy, FileText, Filter,
  Folder, FolderPlus, Grid2X2, Heart, Layers, LayoutDashboard, List,
  Menu, Moon, MoreHorizontal, Pencil, Plus, Search, Settings, Sparkles,
  Star, Sun, Tag, Trash2, WandSparkles, X, Zap
} from "lucide-react";

const STORE = "promptvault.v1";
const THEME = "promptvault.theme";
const starterPrompts = [
  {
    id: crypto.randomUUID(), title: "Build a complete website",
    description: "A structured prompt for planning and building a polished website.",
    content: "Act as a senior product designer and frontend engineer. Help me build a website for {project_name}.\n\nTarget audience: {audience}\nVisual direction: {visual_style}\nCore features: {features}\nTechnology: {technology}\n\nFirst propose the information architecture and user flows. Then create a clean, responsive implementation. Explain important decisions and test the result.",
    category: "Coding", platform: "ChatGPT", tags: ["website", "development", "planning"],
    favorite: true, archived: false, collectionIds: [], createdAt: Date.now(), updatedAt: Date.now(),
    versions: []
  },
  {
    id: crypto.randomUUID(), title: "Startup idea evaluator",
    description: "Evaluate a business idea realistically before investing time.",
    content: "Act as a practical startup advisor. Evaluate this idea: {idea}\n\nTarget customer: {customer}\nAvailable budget: {budget}\nTime available per week: {time}\n\nAssess the problem, customer demand, competitors, monetization, risks, MVP and a 14-day validation plan. Be realistic and identify assumptions that need testing.",
    category: "Business", platform: "Claude", tags: ["startup", "validation", "strategy"],
    favorite: false, archived: false, collectionIds: [], createdAt: Date.now(), updatedAt: Date.now(),
    versions: []
  },
  {
    id: crypto.randomUUID(), title: "Learn a difficult topic",
    description: "Turn a complex subject into a clear learning path.",
    content: "Teach me {topic} at a {level} level. I can study for {study_time} each day.\n\nStart by checking my prerequisites. Explain concepts step by step with examples, ask me short questions, identify gaps in my understanding, and finish with a revision plan and practice problems.",
    category: "Education", platform: "Gemini", tags: ["learning", "study", "explainer"],
    favorite: false, archived: false, collectionIds: [], createdAt: Date.now(), updatedAt: Date.now(),
    versions: []
  }
];

const initialCollections = [
  { id: crypto.randomUUID(), name: "Website Projects", color: "#8b75e8" },
  { id: crypto.randomUUID(), name: "Business Research", color: "#299d83" }
];

function loadData() {
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { prompts: parsed.prompts || [], collections: parsed.collections || [] };
    }
  } catch (e) { console.warn("Could not load PromptVault data", e); }
  return { prompts: starterPrompts, collections: initialCollections };
}
function uid() { return crypto.randomUUID(); }
function parseVariables(text) { return [...new Set([...text.matchAll(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g)].map(m => m[1]))]; }
function dateLabel(value) {
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}
const navItems = [
  ["Dashboard", LayoutDashboard], ["All prompts", FileText], ["Favorites", Star],
  ["Collections", Folder], ["Templates", Blocks], ["Archive", Archive]
];
const categories = ["Coding", "Business", "AI & Research", "Education", "Image Generation", "Video Generation", "Writing", "Productivity", "Other"];
const platforms = ["Any platform", "ChatGPT", "Gemini", "Claude", "Midjourney", "Other"];

export default function App() {
  const [data, setData] = useState(loadData);
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME) || "dark");
  const [page, setPage] = useState("Dashboard");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All categories");
  const [platformFilter, setPlatformFilter] = useState("Any platform");
  const [selectedCollection, setSelectedCollection] = useState(null);
  const [modal, setModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => { localStorage.setItem(STORE, JSON.stringify(data)); }, [data]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME, theme);
  }, [theme]);

  const notify = (message) => { setToast(message); window.clearTimeout(notify.timer); notify.timer = window.setTimeout(() => setToast(""), 2200); };
  const activePrompts = data.prompts.filter(p => !p.archived);
  const filtered = useMemo(() => {
    let list = data.prompts;
    if (page !== "Archive") list = list.filter(p => !p.archived);
    else list = list.filter(p => p.archived);
    if (page === "Favorites") list = list.filter(p => p.favorite);
    if (page === "Templates") list = list.filter(p => p.isTemplate);
    if (page === "Collection" && selectedCollection) list = list.filter(p => (p.collectionIds || []).includes(selectedCollection.id));
    if (categoryFilter !== "All categories") list = list.filter(p => p.category === categoryFilter);
    if (platformFilter !== "Any platform") list = list.filter(p => p.platform === platformFilter);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(p => [p.title, p.description, p.content, p.category, p.platform, ...(p.tags || [])].join(" ").toLowerCase().includes(q));
    }
    return [...list].sort((a,b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }, [data, page, selectedCollection, categoryFilter, platformFilter, query]);

  function savePrompt(form) {
    const now = Date.now();
    if (editing) {
      setData(d => ({ ...d, prompts: d.prompts.map(p => p.id === editing.id ? {
        ...p, ...form, updatedAt: now,
        versions: [...(p.versions || []), { id: uid(), content: p.content, savedAt: now, label: "Before edit" }]
      } : p) }));
      notify("Prompt updated");
    } else {
      setData(d => ({ ...d, prompts: [{ ...form, id: uid(), favorite: false, archived: false, createdAt: now, updatedAt: now, versions: [] }, ...d.prompts] }));
      notify("Prompt saved");
    }
    setEditing(null); setModal(null);
  }
  function copyText(text) {
    navigator.clipboard?.writeText(text).then(() => notify("Copied to clipboard")).catch(() => notify("Clipboard access unavailable"));
  }
  function toggleFavorite(id) {
    setData(d => ({ ...d, prompts: d.prompts.map(p => p.id === id ? { ...p, favorite: !p.favorite, updatedAt: Date.now() } : p) }));
  }
  function archivePrompt(id) {
    setData(d => ({ ...d, prompts: d.prompts.map(p => p.id === id ? { ...p, archived: !p.archived } : p) }));
    notify("Prompt moved");
  }
  function deletePrompt(id) {
    if (!window.confirm("Permanently delete this prompt?")) return;
    setData(d => ({ ...d, prompts: d.prompts.filter(p => p.id !== id) })); notify("Prompt deleted");
  }
  function exportData() {
    const blob = new Blob([JSON.stringify({ ...data, exportedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "promptvault-backup.json"; a.click(); URL.revokeObjectURL(url); notify("Backup exported");
  }
  function importData(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed.prompts) || !Array.isArray(parsed.collections)) throw new Error("Invalid backup");
        if (window.confirm("Replace your current PromptVault data with this backup?")) {
          setData({ prompts: parsed.prompts, collections: parsed.collections }); notify("Backup imported");
        }
      } catch { notify("That file is not a valid PromptVault backup"); }
    };
    reader.readAsText(file);
  }
  function addCollection(name) {
    if (!name.trim()) return;
    setData(d => ({ ...d, collections: [...d.collections, { id: uid(), name: name.trim(), color: "#8b75e8" }] }));
    setModal(null); notify("Collection created");
  }

  const title = page === "Collection" ? selectedCollection?.name || "Collection" : page;
  const showPrompts = ["All prompts", "Favorites", "Templates", "Archive", "Collection"].includes(page);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
        <div className="brand"><div className="brand-mark"><Layers size={19}/></div><span>Prompt<span className="brand-light">Vault</span></span><button className="icon-btn mobile-close" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
        <button className="new-prompt-btn" onClick={() => { setEditing(null); setModal("prompt"); setMobileNav(false); }}><Plus size={17}/> New prompt <span>⌘ K</span></button>
        <div className="nav-label">WORKSPACE</div>
        <nav className="nav-list">
          {navItems.map(([name, Icon]) => <button key={name} className={`nav-item ${page === name ? "active" : ""}`} onClick={() => { setPage(name); setSelectedCollection(null); setMobileNav(false); }}><Icon size={17}/><span>{name}</span>{name === "All prompts" && <small>{activePrompts.length}</small>}</button>)}
        </nav>
        <div className="nav-label collection-heading"><span>COLLECTIONS</span><button className="tiny-icon" onClick={() => setModal("collection")} title="New collection"><Plus size={15}/></button></div>
        <nav className="nav-list">
          {data.collections.map(c => <button key={c.id} className={`nav-item ${page === "Collection" && selectedCollection?.id === c.id ? "active" : ""}`} onClick={() => { setPage("Collection"); setSelectedCollection(c); setMobileNav(false); }}><span className="collection-dot" style={{background:c.color}}/><span>{c.name}</span></button>)}
          {data.collections.length === 0 && <p className="empty-sidebar">No collections yet</p>}
        </nav>
        <div className="sidebar-bottom">
          <div className="storage-card"><div className="storage-icon"><Zap size={15}/></div><div><b>Stored locally</b><span>Your browser is your vault</span></div><span className="online-dot"/></div>
          <button className={`nav-item ${page === "Settings" ? "active" : ""}`} onClick={() => setPage("Settings")}><Settings size={17}/>Settings</button>
          <div className="profile-row"><div className="avatar">P</div><div><b>Personal workspace</b><span>Local account</span></div><MoreHorizontal size={18}/></div>
        </div>
      </aside>

      {mobileNav && <div className="mobile-scrim" onClick={() => setMobileNav(false)}/>}
      <main className="main-area">
        <header className="topbar">
          <button className="icon-btn mobile-menu" onClick={() => setMobileNav(true)}><Menu size={19}/></button>
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><b>{title}</b></div>
          <div className="top-actions">
            <label className="global-search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search prompts..."/><kbd>⌘ K</kbd></label>
            <button className="icon-btn theme-btn" title="Toggle theme" onClick={() => setTheme(t => t === "dark" ? "light" : "dark")}>{theme === "dark" ? <Sun size={18}/> : <Moon size={18}/>}</button>
            <button className="primary-btn top-add" onClick={() => {setEditing(null);setModal("prompt");}}><Plus size={16}/> Add prompt</button>
          </div>
        </header>

        {page === "Dashboard" && <Dashboard data={data} activePrompts={activePrompts} setPage={setPage} setModal={setModal} setSelectedCollection={setSelectedCollection} onCreate={() => {setEditing(null);setModal("prompt");}} onOpen={p => {setEditing(p);setModal("detail");}} />}
        {showPrompts && <section className="content">
          <div className="page-heading"><div><div className="eyebrow">YOUR LIBRARY</div><h1>{title}</h1><p>{page === "Favorites" ? "Your most useful prompts, all in one place." : page === "Archive" ? "Prompts you've put away for later." : "Browse, organize and reuse your AI prompts."}</p></div><button className="primary-btn" onClick={() => {setEditing(null);setModal("prompt");}}><Plus size={16}/> New prompt</button></div>
          <div className="filter-row"><div className="filter-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by title, content or tag..."/></div><select value={categoryFilter} onChange={e=>setCategoryFilter(e.target.value)}><option>All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select><select value={platformFilter} onChange={e=>setPlatformFilter(e.target.value)}>{platforms.map(p=><option key={p}>{p}</option>)}</select><span className="result-count">{filtered.length} prompts</span></div>
          {filtered.length ? <div className="prompt-grid">{filtered.map(p=><PromptCard key={p.id} prompt={p} onOpen={()=>{setEditing(p);setModal("detail");}} onEdit={()=>{setEditing(p);setModal("prompt");}} onCopy={()=>copyText(p.content)} onFavorite={()=>toggleFavorite(p.id)} onArchive={()=>archivePrompt(p.id)} onDelete={()=>deletePrompt(p.id)} />)}</div> : <EmptyState onCreate={()=>{setEditing(null);setModal("prompt");}} />}
        </section>}
        {page === "Settings" && <SettingsPage theme={theme} setTheme={setTheme} onExport={exportData} onImport={importData} promptCount={data.prompts.length}/>}
      </main>

      {modal === "prompt" && <PromptModal prompt={editing} collections={data.collections} onClose={()=>{setModal(null);setEditing(null);}} onSave={savePrompt}/>}
      {modal === "detail" && editing && <DetailModal prompt={data.prompts.find(p=>p.id===editing.id) || editing} collections={data.collections} onClose={()=>{setModal(null);setEditing(null);}} onCopy={copyText} onEdit={()=>setModal("prompt")} onSave={(updated)=>savePrompt(updated)} />}
      {modal === "collection" && <CollectionModal onClose={()=>setModal(null)} onSave={addCollection}/>}
      {toast && <div className="toast"><Check size={16}/>{toast}</div>}
    </div>
  );
}

function Dashboard({data, activePrompts, setPage, setModal, setSelectedCollection, onCreate, onOpen}) {
  const favorites = activePrompts.filter(p=>p.favorite);
  const recent = [...activePrompts].sort((a,b)=>b.updatedAt-a.updatedAt).slice(0,4);
  const categoryCounts = categories.map(c=>({name:c,count:activePrompts.filter(p=>p.category===c).length})).filter(x=>x.count).slice(0,5);
  return <section className="content dashboard-content">
    <div className="welcome-row"><div><div className="eyebrow">YOUR PERSONAL WORKSPACE</div><h1>Good to see you <span className="wave">✦</span></h1><p>Your ideas, prompts and workflows — neatly organized.</p></div><button className="primary-btn" onClick={onCreate}><Plus size={16}/> Create a prompt</button></div>
    <div className="hero-panel"><div className="hero-copy"><div className="hero-kicker"><Sparkles size={14}/> YOUR AI KNOWLEDGE BASE</div><h2>Every great result<br/>starts with a <em>great prompt.</em></h2><p>Keep your best instructions organized, reusable and ready whenever inspiration strikes.</p><button className="hero-button" onClick={()=>setPage("All prompts")}>Explore your library <span>→</span></button></div><div className="hero-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="floating-card card-back"><span className="mini-dot purple"/><span className="skeleton s1"/><span className="skeleton s2"/></div><div className="floating-card card-front"><div className="prompt-glyph"><WandSparkles size={22}/></div><span className="skeleton s3"/><span className="skeleton s4"/><span className="skeleton s5"/><div className="mini-tags"><i/><i/><i/></div></div><div className="sparkle sparkle-a">✳</div><div className="sparkle sparkle-b">✧</div></div></div>
    <div className="stats-grid"><Stat icon={FileText} label="Total prompts" value={activePrompts.length} hint="In your library"/><Stat icon={Star} label="Favorites" value={favorites.length} hint="Saved for quick access"/><Stat icon={Folder} label="Collections" value={data.collections.length} hint="Your organized spaces"/><Stat icon={Activity} label="Categories used" value={categoryCounts.length} hint="Areas of interest"/></div>
    <div className="dashboard-columns"><div className="panel recent-panel"><div className="section-title"><div><h3>Recently updated</h3><p>Pick up where you left off</p></div><button className="text-btn" onClick={()=>setPage("All prompts")}>View all <span>→</span></button></div>{recent.length ? <div className="recent-list">{recent.map(p=><button className="recent-item" key={p.id} onClick={()=>onOpen(p)}><div className="recent-icon"><FileText size={17}/></div><div className="recent-info"><b>{p.title}</b><span>{p.category} · {dateLabel(p.updatedAt)}</span></div><ChevronDown className="recent-arrow" size={16}/></button>)}</div> : <p className="muted small-pad">Your saved prompts will appear here.</p>}</div>
    <div className="panel categories-panel"><div className="section-title"><div><h3>Explore categories</h3><p>Your prompt topics</p></div><Grid2X2 size={18} className="muted-icon"/></div>{categoryCounts.length ? categoryCounts.map(c=><button className="category-line" key={c.name} onClick={()=>{setPage("All prompts");}}><span className="category-name"><span className="category-bullet"/>{c.name}</span><span>{c.count}</span></button>) : <p className="muted small-pad">Add prompts to see category insights.</p>}</div></div>
    <div className="bottom-collections"><div className="section-title"><div><h3>Your collections</h3><p>Keep related prompts together</p></div><button className="text-btn" onClick={()=>setModal("collection")}>New collection <Plus size={14}/></button></div><div className="collection-grid">{data.collections.slice(0,4).map(c=><button className="collection-tile" key={c.id} onClick={()=>{setSelectedCollection(c);setPage("Collection");}}><div className="collection-tile-icon" style={{color:c.color,background:`${c.color}18`}}><Folder size={19}/></div><b>{c.name}</b><span>{activePrompts.filter(p=>(p.collectionIds||[]).includes(c.id)).length} prompts</span><span className="tile-arrow">↗</span></button>)}<button className="collection-tile add-collection" onClick={()=>setModal("collection")}><div className="add-circle"><Plus size={19}/></div><b>Create collection</b><span>Start a new space</span></button></div></div>
  </section>;
}
function Stat({icon:Icon,label,value,hint}) { return <div className="stat-card"><div className="stat-top"><span>{label}</span><Icon size={17}/></div><strong>{value}</strong><small>{hint}</small></div>; }

function PromptCard({prompt:p,onOpen,onEdit,onCopy,onFavorite,onArchive,onDelete}) {
  const [menu,setMenu]=useState(false);
  return <article className="prompt-card">
    <div className="prompt-card-top"><span className="category-pill">{p.category || "Uncategorized"}</span><button className={`icon-btn favorite-btn ${p.favorite?"favorited":""}`} onClick={onFavorite} title="Favorite"><Star size={17} fill={p.favorite?"currentColor":"none"}/></button></div>
    <button className="prompt-card-main" onClick={onOpen}><h3>{p.title}</h3><p>{p.description || p.content.slice(0,110)}</p></button>
    <div className="tag-row">{(p.tags||[]).slice(0,3).map(t=><span className="tag" key={t}>#{t}</span>)}{parseVariables(p.content).length>0&&<span className="tag variable-tag">{parseVariables(p.content).length} variables</span>}</div>
    <div className="prompt-card-footer"><span className="platform-label">{p.platform || "Any platform"}</span><span className="card-date">{dateLabel(p.updatedAt)}</span><div className="card-actions"><button className="icon-btn" onClick={onCopy} title="Copy"><Copy size={15}/></button><div className="menu-wrap"><button className="icon-btn" onClick={()=>setMenu(v=>!v)}><MoreHorizontal size={17}/></button>{menu&&<div className="dropdown-menu"><button onClick={()=>{setMenu(false);onEdit();}}><Pencil size={14}/> Edit</button><button onClick={()=>{setMenu(false);onArchive();}}><Archive size={14}/> {p.archived?"Restore":"Archive"}</button><button className="danger-item" onClick={()=>{setMenu(false);onDelete();}}><Trash2 size={14}/> Delete</button></div>}</div></div></div>
  </article>;
}
function EmptyState({onCreate}) { return <div className="empty-state"><div className="empty-icon"><FileText size={25}/></div><h3>No prompts found</h3><p>Try another search or create your first prompt.</p><button className="primary-btn" onClick={onCreate}><Plus size={16}/> Create prompt</button></div>; }

function PromptModal({prompt,collections,onClose,onSave}) {
  const [form,setForm]=useState(()=>prompt ? {...prompt,tagsText:(prompt.tags||[]).join(",")} : {title:"",description:"",content:"",category:"Coding",platform:"ChatGPT",tagsText:"",collectionIds:[],isTemplate:false});
  const set=(key,value)=>setForm(f=>({...f,[key]:value}));
  const variables=parseVariables(form.content||"");
  function submit(e) { e.preventDefault(); if(!form.title.trim()||!form.content.trim()) return; onSave({...form,tags:form.tagsText.split(",").map(t=>t.trim()).filter(Boolean),collectionIds:form.collectionIds||[]}); }
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal prompt-editor-modal" onMouseDown={e=>e.stopPropagation()}><div className="modal-header"><div><div className="eyebrow">PROMPT EDITOR</div><h2>{prompt?"Edit prompt":"Create a prompt"}</h2></div><button className="icon-btn" onClick={onClose}><X size={19}/></button></div>
    <form onSubmit={submit} className="modal-form"><label>Prompt title<input autoFocus value={form.title} onChange={e=>set("title",e.target.value)} placeholder="e.g. Product launch strategy" required/></label><label>Description <span className="optional">Optional</span><input value={form.description} onChange={e=>set("description",e.target.value)} placeholder="What does this prompt help you do?"/></label><div className="form-two"><label>Category<select value={form.category} onChange={e=>set("category",e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label>AI platform<select value={form.platform} onChange={e=>set("platform",e.target.value)}>{platforms.filter(p=>p!=="Any platform").map(p=><option key={p}>{p}</option>)}</select></label></div><label>Prompt content <span className="optional">Use {"{variable_name}"} for reusable fields</span><textarea className="prompt-textarea" value={form.content} onChange={e=>set("content",e.target.value)} placeholder="Write your prompt here..." required/></label>{variables.length>0&&<div className="detected-vars"><WandSparkles size={14}/><span>Detected variables:</span>{variables.map(v=><code key={v}>{`{${v}}`}</code>)}</div>}<label>Tags <span className="optional">Comma separated</span><input value={form.tagsText} onChange={e=>set("tagsText",e.target.value)} placeholder="research, strategy, writing"/></label><label>Collections</label><div className="collection-checks">{collections.length?collections.map(c=><label className="check-label" key={c.id}><input type="checkbox" checked={(form.collectionIds||[]).includes(c.id)} onChange={e=>set("collectionIds",e.target.checked?[...(form.collectionIds||[]),c.id]:(form.collectionIds||[]).filter(x=>x!==c.id))}/>{c.name}</label>):<span className="muted">Create a collection from the sidebar first.</span>}</div><label className="check-label template-check"><input type="checkbox" checked={!!form.isTemplate} onChange={e=>set("isTemplate",e.target.checked)}/> Save as a reusable template</label><div className="modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button type="submit" className="primary-btn"><Check size={16}/>{prompt?"Save changes":"Save prompt"}</button></div></form>
  </div></div>;
}

function DetailModal({prompt:p,collections,onClose,onCopy,onEdit,onSave}) {
  const [values,setValues]=useState({});
  const [tab,setTab]=useState("Use prompt");
  const [restored,setRestored]=useState(false);
  const variables=parseVariables(p.content);
  const rendered=p.content.replace(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g,(match,key)=>values[key]?.trim()||match);
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal detail-modal" onMouseDown={e=>e.stopPropagation()}><div className="modal-header"><div><div className="eyebrow">{p.category} · {p.platform}</div><h2>{p.title}</h2><p>{p.description}</p></div><button className="icon-btn" onClick={onClose}><X size={19}/></button></div><div className="detail-tabs"><button className={tab==="Use prompt"?"selected":""} onClick={()=>setTab("Use prompt")}>Use prompt</button><button className={tab==="Versions"?"selected":""} onClick={()=>setTab("Versions")}>Versions ({(p.versions||[]).length})</button><button className={tab==="Details"?"selected":""} onClick={()=>setTab("Details")}>Details</button></div>
    {tab==="Use prompt"&&<div className="detail-body">{variables.length>0&&<div className="variable-panel"><div className="variable-heading"><WandSparkles size={16}/><b>Customize your prompt</b><span>{variables.length} variables</span></div><div className="variable-grid">{variables.map(v=><label key={v}>{v.replaceAll("_"," ")}<input value={values[v]||""} onChange={e=>setValues(x=>({...x,[v]:e.target.value}))} placeholder={`Enter ${v.replaceAll("_"," ")}...`}/></label>)}</div></div>}<div className="content-preview"><div className="preview-head"><span>PROMPT PREVIEW</span><button className="text-btn" onClick={()=>onCopy(rendered)}><Copy size={14}/> Copy prompt</button></div><pre>{rendered}</pre></div><div className="detail-footer"><span>{p.tags?.map(t=>`#${t}`).join("  ")}</span><button className="primary-btn" onClick={()=>onCopy(rendered)}><Copy size={16}/> Copy ready-to-use prompt</button></div></div>}
    {tab==="Versions"&&<div className="detail-body">{(p.versions||[]).length===0?<div className="empty-state compact"><Clock3 size={24}/><h3>No previous versions</h3><p>When you edit and save this prompt, its previous content will be preserved here.</p></div>:<div className="version-list">{[...p.versions].reverse().map(v=><div className="version-row" key={v.id}><div><b>{v.label||"Previous version"}</b><span>{dateLabel(v.savedAt)}</span></div><button className="secondary-btn small-btn" onClick={()=>onCopy(v.content)}><Copy size={14}/> Copy</button></div>)}</div>}</div>}
    {tab==="Details"&&<div className="detail-body details-list"><div><span>Created</span><b>{dateLabel(p.createdAt)}</b></div><div><span>Last updated</span><b>{dateLabel(p.updatedAt)}</b></div><div><span>Platform</span><b>{p.platform}</b></div><div><span>Category</span><b>{p.category}</b></div><div><span>Tags</span><b>{p.tags?.join(", ")||"None"}</b></div><div><span>Collections</span><b>{collections.filter(c=>(p.collectionIds||[]).includes(c.id)).map(c=>c.name).join(", ")||"None"}</b></div></div>}
    <div className="modal-actions detail-actions"><button className="secondary-btn" onClick={onClose}>Close</button><button className="primary-btn" onClick={onEdit}><Pencil size={15}/> Edit prompt</button></div>
  </div></div>;
}
function CollectionModal({onClose,onSave}) { const [name,setName]=useState("");return <div className="modal-backdrop" onMouseDown={onClose}><form className="modal small-modal" onSubmit={e=>{e.preventDefault();onSave(name);}} onMouseDown={e=>e.stopPropagation()}><div className="modal-header"><div><div className="eyebrow">ORGANIZE YOUR LIBRARY</div><h2>New collection</h2></div><button type="button" className="icon-btn" onClick={onClose}><X size={19}/></button></div><label>Collection name<input autoFocus value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. SaaS ideas" required/></label><div className="modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button className="primary-btn"><Plus size={15}/> Create collection</button></div></form></div>; }
function SettingsPage({theme,setTheme,onExport,onImport,promptCount}) { return <section className="content settings-content"><div className="page-heading"><div><div className="eyebrow">PREFERENCES</div><h1>Settings</h1><p>Manage your PromptVault experience and data.</p></div></div><div className="settings-panel"><div className="settings-section"><div className="settings-icon"><Sun size={19}/></div><div className="settings-copy"><b>Appearance</b><span>Choose how PromptVault looks.</span></div><div className="theme-options"><button className={theme==="light"?"chosen":""} onClick={()=>setTheme("light")}><Sun size={15}/> Light</button><button className={theme==="dark"?"chosen":""} onClick={()=>setTheme("dark")}><Moon size={15}/> Dark</button></div></div><div className="settings-section"><div className="settings-icon"><Layers size={19}/></div><div className="settings-copy"><b>Local storage</b><span>Your {promptCount} prompts are saved in this browser on this device.</span></div><span className="status-chip"><i/> Active</span></div><div className="settings-section"><div className="settings-icon"><ArrowDownToLine size={19}/></div><div className="settings-copy"><b>Export backup</b><span>Download your prompts and collections as a JSON file.</span></div><button className="secondary-btn" onClick={onExport}><ArrowDownToLine size={15}/> Export data</button></div><div className="settings-section"><div className="settings-icon"><ArrowUpFromLine size={19}/></div><div className="settings-copy"><b>Import backup</b><span>Restore a previously exported PromptVault JSON backup.</span></div><label className="secondary-btn file-button"><ArrowUpFromLine size={15}/> Choose file<input type="file" accept="application/json,.json" onChange={e=>onImport(e.target.files?.[0])}/></label></div></div><div className="notice-card"><CircleHelp size={18}/><div><b>About your data</b><p>PromptVault currently uses browser storage. Clearing browser data can erase your prompts. Export backups regularly. Cloud sync and account sign-in can be added in a later version.</p></div></div></section>; }
