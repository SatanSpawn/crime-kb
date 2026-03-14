import { useEffect, useState } from 'react'
import { api } from '../lib/api'

const STATUS_COLORS: Record<string, string> = {
  suspect: 'var(--amber)', arrested: 'var(--red)', cleared: 'var(--green)',
}

export default function Suspects() {
  const [data, setData] = useState<any>(null)
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const params: any = {}
    if (status) params.status = status
    api.suspects.list(params).then(d => { setData(d); setLoading(false) })
  }, [status])

  return (
    <div>
      <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.65rem', letterSpacing: '0.2em', color: 'var(--muted)', marginBottom: '0.3rem' }}>PERSONS OF INTEREST</div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700 }}>Suspects</h1>
        </div>
        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="suspect">Suspect</option>
          <option value="arrested">Arrested</option>
          <option value="cleared">Cleared</option>
        </select>
      </div>

      {loading && <div style={{ color: 'var(--muted)' }}>Loading…</div>}

      {data && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '0.75rem' }}>
          {data.suspects.map((s: any) => (
            <div key={s.id} style={{
              background: 'var(--card)', border: '1px solid var(--border)',
              borderTop: `3px solid ${STATUS_COLORS[s.status] || 'var(--muted)'}`,
              borderRadius: 8, padding: '1.1rem',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '1rem' }}>{s.name}</div>
                  {s.alias?.length > 0 && <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>"{s.alias.join('", "')}"</div>}
                </div>
                <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', fontWeight: 600, color: STATUS_COLORS[s.status], letterSpacing: '0.08em' }}>{s.status}</span>
              </div>
              {s.physicalDesc && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text2)', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  {s.physicalDesc.height && <span>↕ {s.physicalDesc.height}</span>}
                  {s.physicalDesc.eyeColor && s.physicalDesc.eyeColor !== 'unknown' && <span>👁 {s.physicalDesc.eyeColor}</span>}
                  {s.physicalDesc.tattoos?.length > 0 && <span>🖊 {s.physicalDesc.tattoos[0]}</span>}
                </div>
              )}
              {s.priorConvictions?.length > 0 && (
                <div style={{ fontSize: '0.72rem', color: 'var(--red)', marginBottom: '0.5rem' }}>
                  ⚠ {s.priorConvictions.length} prior conviction{s.priorConvictions.length > 1 ? 's' : ''}
                </div>
              )}
              {s.notes && <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontStyle: 'italic', lineHeight: 1.5 }}>{s.notes}</div>}
            </div>
          ))}
          {data.suspects.length === 0 && <div style={{ color: 'var(--muted)' }}>No suspects found.</div>}
        </div>
      )}
    </div>
  )
}
