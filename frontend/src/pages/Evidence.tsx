import { useEffect, useState } from 'react'
import { api } from '../lib/api'

const TYPE_COLORS: Record<string, string> = {
  weapon: 'var(--red)', forensic: 'var(--teal)', digital: '#9b72cf', document: 'var(--amber)',
}
const TYPE_ICONS: Record<string, string> = {
  weapon: '🔫', forensic: '🧬', digital: '💻', document: '📄',
}

export default function Evidence() {
  const [data, setData] = useState<any>(null)
  const [type, setType] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const params: any = {}
    if (type) params.type = type
    api.evidence.list(params).then(d => { setData(d); setLoading(false) })
  }, [type])

  return (
    <div>
      <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.65rem', letterSpacing: '0.2em', color: 'var(--muted)', marginBottom: '0.3rem' }}>FORENSICS</div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700 }}>Evidence Log</h1>
        </div>
        <select value={type} onChange={e => setType(e.target.value)}>
          <option value="">All Types</option>
          <option value="weapon">Weapon</option>
          <option value="forensic">Forensic</option>
          <option value="digital">Digital</option>
          <option value="document">Document</option>
        </select>
      </div>

      {loading && <div style={{ color: 'var(--muted)' }}>Loading…</div>}

      {data && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {data.evidence.map((e: any) => (
            <div key={e.id} style={{
              background: 'var(--card)', border: '1px solid var(--border)',
              borderLeft: `3px solid ${TYPE_COLORS[e.type] || 'var(--muted)'}`,
              borderRadius: 8, padding: '1rem 1.25rem',
              display: 'grid', gridTemplateColumns: '2rem 1fr auto',
              gap: '0.75rem', alignItems: 'start',
            }}>
              <span style={{ fontSize: '1.25rem' }}>{TYPE_ICONS[e.type] || '📦'}</span>
              <div>
                <div style={{ fontFamily: 'monospace', fontSize: '0.65rem', color: 'var(--muted)', marginBottom: '0.2rem' }}>{e.evidenceNumber}</div>
                <div style={{ fontWeight: 600, marginBottom: '0.3rem' }}>{e.description}</div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {e.tags?.map((t: string) => (
                    <span key={t} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 3, padding: '0.1rem 0.4rem', fontSize: '0.62rem', color: 'var(--muted)' }}>{t}</span>
                  ))}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: TYPE_COLORS[e.type], fontWeight: 600 }}>{e.type}</span>
                <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '0.25rem' }}>{e.collectedAt?.slice(0, 10)}</div>
              </div>
            </div>
          ))}
          {data.evidence.length === 0 && <div style={{ color: 'var(--muted)' }}>No evidence found.</div>}
        </div>
      )}
    </div>
  )
}
