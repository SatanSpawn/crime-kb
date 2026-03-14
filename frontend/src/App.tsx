import React, { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom'

const BASE = (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_URL) || 'http://localhost:8000'

async function apiFetch(path: string) {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new Error(`API error ${res.status}`)
  return res.json()
}

const STATUS_COLOR: Record<string,string> = { open:'#ef4444', closed:'#22c55e', cold:'#6b7280' }
const CRIME_COLOR: Record<string,string> = { robbery:'#f97316', assault:'#ef4444', burglary:'#a855f7', cybercrime:'#3b82f6', homicide:'#dc2626', fraud:'#eab308' }
const INJURY_COLOR: Record<string,string> = { none:'#22c55e', minor:'#f59e0b', serious:'#ef4444', fatal:'#7f1d1d' }
const fmt = (d:string) => d ? new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) : '—'
const cc = (s:string) => s ? s.charAt(0).toUpperCase()+s.slice(1) : s

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{background:#0a0a0f;color:#e2e8f0;font-family:'Segoe UI',system-ui,sans-serif;min-height:100vh}
a{color:inherit;text-decoration:none}
.sidebar{position:fixed;top:0;left:0;width:220px;height:100vh;background:#0d0d17;border-right:1px solid #1a1a2e;display:flex;flex-direction:column;z-index:100}
.sidebar-logo{padding:1.5rem 1.25rem 1rem;border-bottom:1px solid #1a1a2e}
.sidebar-logo h1{font-size:1.05rem;font-weight:700;color:#f8fafc}
.sidebar-logo p{font-size:0.65rem;color:#475569;margin-top:0.2rem}
.sidebar-nav{padding:0.75rem 0;flex:1}
.nav-item{display:flex;align-items:center;gap:0.6rem;padding:0.65rem 1.25rem;font-size:0.82rem;color:#64748b;cursor:pointer;transition:all 0.15s;border-left:3px solid transparent}
.nav-item:hover{color:#f8fafc;background:#13131f}
.nav-item.active-link{color:#f8fafc;background:#13131f;border-left-color:#ef4444}
.sidebar-footer{padding:1rem 1.25rem;border-top:1px solid #1a1a2e;font-size:0.65rem;color:#334155}
.main{margin-left:220px;padding:2rem;min-height:100vh}
.page-title{font-size:1.55rem;font-weight:700;margin-bottom:0.2rem}
.page-sub{font-size:0.8rem;color:#64748b;margin-bottom:1.75rem}
.stat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin-bottom:1.75rem}
.stat-card{background:#0d0d17;border:1px solid #1a1a2e;border-radius:8px;padding:1.25rem}
.stat-label{font-size:0.65rem;color:#64748b;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:0.5rem}
.stat-val{font-size:2rem;font-weight:700;line-height:1}
.stat-sub{font-size:0.7rem;color:#334155;margin-top:0.3rem}
.card{background:#0d0d17;border:1px solid #1a1a2e;border-radius:8px;overflow:hidden;margin-bottom:1.25rem}
.card-header{padding:1rem 1.25rem;border-bottom:1px solid #1a1a2e;display:flex;align-items:center;justify-content:space-between}
.card-header h2{font-size:0.88rem;font-weight:600}
.filters{display:flex;gap:0.6rem;margin-bottom:1.25rem;flex-wrap:wrap;align-items:center}
.filter-btn{padding:0.35rem 0.85rem;border-radius:20px;font-size:0.72rem;border:1px solid #1a1a2e;background:transparent;color:#64748b;cursor:pointer;transition:all 0.15s}
.filter-btn:hover,.filter-btn.act{background:#1a1a2e;color:#f8fafc}
.search-input{padding:0.45rem 0.85rem;border-radius:6px;border:1px solid #1a1a2e;background:#0a0a0f;color:#e2e8f0;font-size:0.8rem;width:250px;outline:none}
.search-input:focus{border-color:#334155}
table{width:100%;border-collapse:collapse}
th{font-size:0.65rem;color:#475569;letter-spacing:0.1em;text-transform:uppercase;padding:0.7rem 1rem;border-bottom:1px solid #1a1a2e;text-align:left}
td{padding:0.7rem 1rem;border-bottom:1px solid #0d0d17;font-size:0.8rem;vertical-align:middle}
tr:last-child td{border-bottom:none}
tr:hover td{background:#0f0f1a}
.badge{display:inline-flex;align-items:center;padding:0.18rem 0.5rem;border-radius:4px;font-size:0.62rem;font-weight:600;letter-spacing:0.05em;text-transform:uppercase}
.tag{display:inline-flex;padding:0.12rem 0.4rem;border-radius:3px;font-size:0.6rem;background:#1a1a2e;color:#64748b;margin:0.1rem}
.detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:1.25rem;margin-bottom:1.25rem}
.detail-section{background:#0d0d17;border:1px solid #1a1a2e;border-radius:8px;padding:1.25rem}
.detail-section h3{font-size:0.65rem;color:#475569;letter-spacing:0.12em;text-transform:uppercase;margin-bottom:1rem;border-bottom:1px solid #1a1a2e;padding-bottom:0.5rem}
.detail-row{display:flex;justify-content:space-between;align-items:flex-start;padding:0.4rem 0;font-size:0.8rem;gap:1rem}
.dk{color:#475569;flex-shrink:0}
.dv{color:#e2e8f0;text-align:right;word-break:break-word}
.back-btn{display:inline-flex;align-items:center;gap:0.4rem;font-size:0.78rem;color:#475569;margin-bottom:1.25rem;cursor:pointer;transition:color 0.15s;background:none;border:none;padding:0}
.back-btn:hover{color:#e2e8f0}
.empty{padding:3rem;text-align:center;color:#334155;font-size:0.82rem}
.loading{padding:3rem;text-align:center;color:#334155;font-size:0.82rem}
.summary-box{background:#0d0d17;border:1px solid #1a1a2e;border-radius:8px;padding:1.25rem;margin-bottom:1.25rem}
.summary-label{font-size:0.65rem;color:#475569;text-transform:uppercase;letter-spacing:0.1em;margin-bottom:0.6rem}
.bar-bg{background:#1a1a2e;border-radius:4px;height:5px;overflow:hidden;margin-top:0.3rem}
.bar-fill{height:100%;border-radius:4px}
@media(max-width:768px){.sidebar{display:none}.main{margin-left:0;padding:1rem}.stat-grid{grid-template-columns:1fr 1fr}.detail-grid{grid-template-columns:1fr}}
`

function Badge({label,color}:{label:string,color:string}) {
  return <span className="badge" style={{color,background:color+'22',border:`1px solid ${color}33`}}>{label}</span>
}

function Sidebar() {
  const path = window.location.pathname
  const links = [{to:'/',icon:'📊',l:'Dashboard'},{to:'/cases',icon:'📋',l:'Cases'},{to:'/suspects',icon:'🕵️',l:'Suspects'},{to:'/evidence',icon:'🔬',l:'Evidence'},{to:'/investigators',icon:'🔍',l:'Investigators'}]
  return (
    <div className="sidebar">
      <div className="sidebar-logo"><h1>🚔 Crime KB</h1><p>Knowledge Base · MongoDB</p></div>
      <nav className="sidebar-nav">
        {links.map(l=>(
          <Link key={l.to} to={l.to} className={`nav-item${(l.to==='/'?path===l.to:path.startsWith(l.to))?' active-link':''}`}>
            <span>{l.icon}</span><span>{l.l}</span>
          </Link>
        ))}
      </nav>
      <div className="sidebar-footer">DBMS Project · 2024</div>
    </div>
  )
}

function Dashboard() {
  const [stats, setStats] = useState<any>(null)
  const [recent, setRecent] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(()=>{
    Promise.all([apiFetch('/cases/stats'),apiFetch('/cases?limit=5')])
      .then(([s,c])=>{setStats(s);setRecent(c.cases)}).finally(()=>setLoading(false))
  },[])
  if(loading) return <div className="main"><div className="loading">Loading…</div></div>
  return (
    <div className="main">
      <div className="page-title">Dashboard</div>
      <div className="page-sub">Overview of all crime cases in the knowledge base</div>
      {stats && <div className="stat-grid">
        <div className="stat-card"><div className="stat-label">Total Cases</div><div className="stat-val">{stats.total}</div><div className="stat-sub">All time</div></div>
        <div className="stat-card"><div className="stat-label">Open</div><div className="stat-val" style={{color:'#ef4444'}}>{stats.open}</div><div className="stat-sub">Active investigations</div></div>
        <div className="stat-card"><div className="stat-label">Closed</div><div className="stat-val" style={{color:'#22c55e'}}>{stats.closed}</div><div className="stat-sub">Resolved</div></div>
        <div className="stat-card"><div className="stat-label">Cold</div><div className="stat-val" style={{color:'#6b7280'}}>{stats.cold}</div><div className="stat-sub">Inactive</div></div>
      </div>}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1.25rem'}}>
        <div className="card">
          <div className="card-header"><h2>Recent Cases</h2><Link to="/cases" style={{fontSize:'0.72rem',color:'#475569'}}>View all →</Link></div>
          <table><thead><tr><th>Case</th><th>Type</th><th>Status</th></tr></thead><tbody>
            {recent.map(c=>(
              <tr key={c._id}>
                <td><Link to={`/cases/${c._id}`} style={{color:'#93c5fd',fontSize:'0.75rem',fontFamily:'monospace'}}>{c.caseNumber}</Link><br/><span style={{color:'#94a3b8',fontSize:'0.75rem'}}>{c.title}</span></td>
                <td><Badge label={c.crimeType} color={CRIME_COLOR[c.crimeType]||'#64748b'}/></td>
                <td><Badge label={c.status} color={STATUS_COLOR[c.status]}/></td>
              </tr>
            ))}
          </tbody></table>
        </div>
        {stats && <div className="card">
          <div className="card-header"><h2>Cases by Type</h2></div>
          <div style={{padding:'1rem'}}>
            {stats.byType.map((t:any)=>(
              <div key={t._id} style={{marginBottom:'0.9rem'}}>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.78rem',marginBottom:'0.25rem'}}>
                  <span style={{color:CRIME_COLOR[t._id]||'#64748b'}}>{cc(t._id)}</span>
                  <span style={{color:'#475569'}}>{t.count} · {t.open} open</span>
                </div>
                <div className="bar-bg"><div className="bar-fill" style={{width:`${(t.count/stats.total)*100}%`,background:CRIME_COLOR[t._id]||'#64748b'}}/></div>
              </div>
            ))}
          </div>
        </div>}
      </div>
    </div>
  )
}

function CasesList() {
  const [cases, setCases] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [crimeType, setCrimeType] = useState('')
  const load = (s=status,ct=crimeType,sr=search) => {
    setLoading(true)
    const p = new URLSearchParams()
    if(s) p.set('status',s); if(ct) p.set('crimeType',ct); if(sr) p.set('search',sr)
    apiFetch(`/cases?${p}`).then(d=>{setCases(d.cases);setTotal(d.total)}).finally(()=>setLoading(false))
  }
  useEffect(()=>{load()},[status,crimeType])
  useEffect(()=>{const t=setTimeout(()=>load(status,crimeType,search),400);return()=>clearTimeout(t)},[search])
  return (
    <div className="main">
      <div className="page-title">Cases</div>
      <div className="page-sub">{total} cases total</div>
      <div className="filters">
        <input className="search-input" placeholder="Search cases…" value={search} onChange={e=>setSearch(e.target.value)}/>
        {['','open','closed','cold'].map(s=><button key={s} className={`filter-btn${status===s?' act':''}`} onClick={()=>setStatus(s)}>{s?cc(s):'All Status'}</button>)}
        {['','robbery','assault','burglary','cybercrime','fraud'].map(t=><button key={t} className={`filter-btn${crimeType===t?' act':''}`} onClick={()=>setCrimeType(t)}>{t?cc(t):'All Types'}</button>)}
      </div>
      <div className="card">
        {loading?<div className="loading">Loading…</div>:cases.length===0?<div className="empty">No cases found</div>:(
          <table><thead><tr><th>Case #</th><th>Title</th><th>Type</th><th>Status</th><th>Opened</th><th>Tags</th></tr></thead><tbody>
            {cases.map(c=>(
              <tr key={c._id}>
                <td><Link to={`/cases/${c._id}`} style={{color:'#93c5fd',fontFamily:'monospace',fontSize:'0.72rem'}}>{c.caseNumber}</Link></td>
                <td><Link to={`/cases/${c._id}`}>{c.title}</Link></td>
                <td><Badge label={c.crimeType} color={CRIME_COLOR[c.crimeType]||'#64748b'}/></td>
                <td><Badge label={c.status} color={STATUS_COLOR[c.status]}/></td>
                <td style={{color:'#475569',whiteSpace:'nowrap'}}>{fmt(c.dateOpened)}</td>
                <td>{c.tags?.slice(0,3).map((t:string)=><span key={t} className="tag">{t}</span>)}</td>
              </tr>
            ))}
          </tbody></table>
        )}
      </div>
    </div>
  )
}

function CaseDetail() {
  const {id} = useParams()
  const navigate = useNavigate()
  const [c, setC] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  useEffect(()=>{ apiFetch(`/cases/${id}`).then(setC).catch(()=>setC(null)).finally(()=>setLoading(false)) },[id])
  if(loading) return <div className="main"><div className="loading">Loading…</div></div>
  if(!c) return <div className="main"><div className="empty">Case not found.</div></div>
  return (
    <div className="main">
      <button className="back-btn" onClick={()=>navigate(-1)}>← Back</button>
      <div style={{marginBottom:'1.5rem'}}>
        <div style={{fontFamily:'monospace',fontSize:'0.75rem',color:'#475569',marginBottom:'0.3rem'}}>{c.caseNumber}</div>
        <div className="page-title" style={{marginBottom:'0.6rem'}}>{c.title}</div>
        <div style={{display:'flex',gap:'0.5rem',flexWrap:'wrap'}}>
          <Badge label={c.status} color={STATUS_COLOR[c.status]}/>
          <Badge label={c.crimeType} color={CRIME_COLOR[c.crimeType]||'#64748b'}/>
          {c.tags?.map((t:string)=><span key={t} className="tag">{t}</span>)}
        </div>
      </div>
      <div className="summary-box">
        <div className="summary-label">Summary</div>
        <p style={{fontSize:'0.85rem',lineHeight:1.7,color:'#94a3b8'}}>{c.summary}</p>
      </div>
      <div className="detail-grid">
        <div className="detail-section">
          <h3>Case Info</h3>
          {[['Opened',fmt(c.dateOpened)],['Closed',c.dateClosed?fmt(c.dateClosed):'Still open'],['Location',c.location?.name||'—'],['Lead Investigator',c.leadInvestigator?.name||'—']].map(([k,v])=>(
            <div key={k} className="detail-row"><span className="dk">{k}</span><span className="dv">{v}</span></div>
          ))}
        </div>
        <div className="detail-section">
          <h3>Linked Records</h3>
          {[['Suspects',c.suspects?.length||0],['Victims',c.victims?.length||0],['Evidence Items',c.evidence?.length||0]].map(([k,v])=>(
            <div key={k} className="detail-row"><span className="dk">{k}</span><span className="dv" style={{fontWeight:700,fontSize:'1.1rem'}}>{v}</span></div>
          ))}
        </div>
      </div>
      {c.suspects?.length>0 && <div className="card">
        <div className="card-header"><h2>🕵️ Suspects ({c.suspects.length})</h2></div>
        <table><thead><tr><th>Name</th><th>Alias</th><th>Status</th><th>Prior Convictions</th><th>Notes</th></tr></thead><tbody>
          {c.suspects.map((s:any)=>(
            <tr key={s._id}>
              <td style={{fontWeight:500}}>{s.name}</td>
              <td style={{color:'#64748b',fontSize:'0.72rem'}}>{s.alias?.join(', ')||'—'}</td>
              <td><Badge label={s.status} color={s.status==='arrested'?'#22c55e':s.status==='cleared'?'#6b7280':'#f97316'}/></td>
              <td style={{color:'#64748b'}}>{s.priorConvictions?.length||0}</td>
              <td style={{color:'#64748b',maxWidth:200,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{s.notes||'—'}</td>
            </tr>
          ))}
        </tbody></table>
      </div>}
      {c.victims?.length>0 && <div className="card">
        <div className="card-header"><h2>🧍 Victims ({c.victims.length})</h2></div>
        <table><thead><tr><th>Name</th><th>Injury</th><th>Statement</th></tr></thead><tbody>
          {c.victims.map((v:any)=>(
            <tr key={v._id}>
              <td style={{fontWeight:500}}>{v.name}</td>
              <td><Badge label={v.injuryLevel} color={INJURY_COLOR[v.injuryLevel]||'#64748b'}/></td>
              <td style={{color:'#64748b',maxWidth:400,fontSize:'0.75rem',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{v.statement||'—'}</td>
            </tr>
          ))}
        </tbody></table>
      </div>}
      {c.evidence?.length>0 && <div className="card">
        <div className="card-header"><h2>🔬 Evidence ({c.evidence.length})</h2></div>
        <table><thead><tr><th>ID</th><th>Type</th><th>Description</th><th>Tags</th></tr></thead><tbody>
          {c.evidence.map((e:any)=>(
            <tr key={e._id}>
              <td style={{fontFamily:'monospace',fontSize:'0.7rem',color:'#475569'}}>{e.evidenceNumber}</td>
              <td><Badge label={e.type} color={e.type==='weapon'?'#ef4444':e.type==='digital'?'#3b82f6':e.type==='forensic'?'#a855f7':'#64748b'}/></td>
              <td style={{fontSize:'0.78rem'}}>{e.description}</td>
              <td>{e.tags?.map((t:string)=><span key={t} className="tag">{t}</span>)}</td>
            </tr>
          ))}
        </tbody></table>
      </div>}
    </div>
  )
}

function SuspectsList() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(()=>{ apiFetch('/suspects').then(setData).finally(()=>setLoading(false)) },[])
  return (
    <div className="main">
      <div className="page-title">Suspects</div>
      <div className="page-sub">{data.length} persons of interest</div>
      <div className="card">
        {loading?<div className="loading">Loading…</div>:(
          <table><thead><tr><th>Name</th><th>Alias</th><th>Status</th><th>Prior Convictions</th><th>Notes</th></tr></thead><tbody>
            {data.map(s=>(
              <tr key={s._id}>
                <td style={{fontWeight:500}}>{s.name}</td>
                <td style={{color:'#64748b',fontSize:'0.72rem'}}>{s.alias?.join(', ')||'—'}</td>
                <td><Badge label={s.status} color={s.status==='arrested'?'#22c55e':s.status==='cleared'?'#6b7280':'#f97316'}/></td>
                <td style={{color:'#64748b'}}>{s.priorConvictions?.length||0}</td>
                <td style={{color:'#64748b',maxWidth:240,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{s.notes||'—'}</td>
              </tr>
            ))}
          </tbody></table>
        )}
      </div>
    </div>
  )
}

function EvidenceList() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(()=>{ apiFetch('/evidence').then(setData).finally(()=>setLoading(false)) },[])
  return (
    <div className="main">
      <div className="page-title">Evidence</div>
      <div className="page-sub">{data.length} items logged</div>
      <div className="card">
        {loading?<div className="loading">Loading…</div>:(
          <table><thead><tr><th>Evidence #</th><th>Type</th><th>Description</th><th>Collected</th><th>Tags</th></tr></thead><tbody>
            {data.map(e=>(
              <tr key={e._id}>
                <td style={{fontFamily:'monospace',fontSize:'0.7rem',color:'#475569'}}>{e.evidenceNumber}</td>
                <td><Badge label={e.type} color={e.type==='weapon'?'#ef4444':e.type==='digital'?'#3b82f6':e.type==='forensic'?'#a855f7':'#64748b'}/></td>
                <td style={{fontSize:'0.78rem'}}>{e.description}</td>
                <td style={{color:'#475569',whiteSpace:'nowrap'}}>{fmt(e.collectedAt)}</td>
                <td>{e.tags?.map((t:string)=><span key={t} className="tag">{t}</span>)}</td>
              </tr>
            ))}
          </tbody></table>
        )}
      </div>
    </div>
  )
}

function InvestigatorsList() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(()=>{ apiFetch('/investigators').then(setData).finally(()=>setLoading(false)) },[])
  return (
    <div className="main">
      <div className="page-title">Investigators</div>
      <div className="page-sub">{data.length} detectives & forensic staff</div>
      <div className="card">
        {loading?<div className="loading">Loading…</div>:(
          <table><thead><tr><th>Badge</th><th>Name</th><th>Rank</th><th>Department</th><th>Cases</th><th>Status</th></tr></thead><tbody>
            {data.map(i=>(
              <tr key={i._id}>
                <td style={{fontFamily:'monospace',fontSize:'0.7rem',color:'#475569'}}>{i.badgeNumber}</td>
                <td style={{fontWeight:500}}>{i.name}</td>
                <td style={{color:'#64748b'}}>{cc(i.rank)}</td>
                <td style={{color:'#64748b'}}>{i.department}</td>
                <td style={{color:'#64748b'}}>{i.assignedCaseIds?.length||0}</td>
                <td><Badge label={i.activeStatus?'Active':'Inactive'} color={i.activeStatus?'#22c55e':'#6b7280'}/></td>
              </tr>
            ))}
          </tbody></table>
        )}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <>
      <style>{CSS}</style>
      <BrowserRouter>
        <Sidebar/>
        <Routes>
          <Route path="/" element={<Dashboard/>}/>
          <Route path="/cases" element={<CasesList/>}/>
          <Route path="/cases/:id" element={<CaseDetail/>}/>
          <Route path="/suspects" element={<SuspectsList/>}/>
          <Route path="/evidence" element={<EvidenceList/>}/>
          <Route path="/investigators" element={<InvestigatorsList/>}/>
        </Routes>
      </BrowserRouter>
    </>
  )
}
