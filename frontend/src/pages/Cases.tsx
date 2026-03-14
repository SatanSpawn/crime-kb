import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'

const STATUS_COLORS: Record<string, string> = {
  open: 'var(--amber)',
  closed: 'var(--green)',
  cold: 'var(--muted)',
}

const CRIME_ICONS: Record<string, string> = {
  robbery: '🏦', homicide: '💀', assault: '🤜', burglary: '🔓',
  fraud: '💳', cyber: '💻', kidnapping: '🔗', default: '📋',
}

export default function Cases() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const status = searchParams.get('status') || ''
  const crimeType = searchParams.get('crimeType') || ''

  useEffect(() => {
    setLoading(true)
    const params: Record<string, string> = {}
    if (status) params.status = status
    if (crimeType) params.crimeType = crimeType
    if (search) params.search = search
    api.cases.list(params).then(d => { setData(d); setLoading(false) })
  }, [status, crimeType, search])

  return (
    <div>
      <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.65rem', letterSpacing: '0.2em', color: 'var(--muted)', marginBottom: '0.3rem' }}>RECORDS</div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700 }}>Case Files</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <input placeholder="Search cases…" value={search} onChange={e => setSearch(e.target.value)}
            style={{ width: 200 }} />
          <select value={status} onChange={e => { const p: any = {}; if (e.target.value) p.status = e.target.value; if (crimeType) p.crimeType = crimeType; setSearchParams(p) }}>
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
            <option value="cold">Cold</option>
          </select>
          <select value={crimeType} onChange={e => { const p: any = {}; if (status) p.status = status; if (e.target.value) p.crimeType = e.target.value; setSearchParams(p) }}>
            <option value="">All Types</option>
            <option value="robbery">Robbery</option>
            <option value="homicide">Homicide</option>
            <option value="assault">Assault</option>
            <option value="burglary">Burglary</option>
            <option value="fraud">Fraud</option>
          </select>
        </div>
      </div>

      {loading && <div style={{ color: 'var(--muted)' }}>Loading cases…</div>}

      {data && (
        <>
          <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '1rem' }}>{data.total} case{data.total !== 1 ? 's' : ''} found</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {data.cases.map((c: any) => (
              <Link to={`/cases/${c.id}`} key={c.id} style={{
                background: 'var(--card)', border: '1px solid var(--border)',
                borderLeft: `3px solid ${STATUS_COLORS[c.status] || 'var(--muted)'}`,
                borderRadius: 8, padding: '1rem 1.25rem',
                display: 'grid', gridTemplateColumns: '2rem 1fr auto',
                gap: '1rem', alignItems: 'center',
                transition: 'border-color 0.15s, background 0.15s',
              }}>
                <span style={{ fontSize: '1.4rem' }}>{CRIME_ICONS[c.crimeType] || CRIME_ICONS.default}</span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{c.title}</span>
                    <span style={{ fontSize: '0.65rem', fontFamily: 'monospace', color: 'var(--muted)' }}>{c.caseNumber}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text2)', lineHeight: 1.4 }}>
                    {c.summary?.slice(0, 120)}…
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.4rem', flexWrap: 'wrap' }}>
                    {c.tags?.map((t: string) => (
                      <span key={t} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 3, padding: '0.1rem 0.4rem', fontSize: '0.62rem', color: 'var(--muted)' }}>{t}</span>
                    ))}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.7rem', color: STATUS_COLORS[c.status], fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{c.status}</span>
                  <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: '0.2rem' }}>{c.dateOpened?.slice(0, 10)}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--teal)', marginTop: '0.25rem' }}>
                    {c.suspectIds?.length || 0} suspect{c.suspectIds?.length !== 1 ? 's' : ''}
                  </div>
                </div>
              </Link>
            ))}
            {data.cases.length === 0 && <div style={{ color: 'var(--muted)', padding: '2rem', textAlign: 'center' }}>No cases found.</div>}
          </div>
        </>
      )}
    </div>
  )
}
