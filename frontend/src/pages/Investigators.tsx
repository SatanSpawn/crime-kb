import { useEffect, useState } from 'react'
import { api } from '../lib/api'

const RANK_COLORS: Record<string, string> = {
  detective: 'var(--teal)', sergeant: 'var(--amber)', forensics: '#9b72cf',
}

export default function Investigators() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.investigators.list().then(d => { setData(d); setLoading(false) })
  }, [])

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ fontSize: '0.65rem', letterSpacing: '0.2em', color: 'var(--muted)', marginBottom: '0.3rem' }}>PERSONNEL</div>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700 }}>Investigator Roster</h1>
      </div>

      {loading && <div style={{ color: 'var(--muted)' }}>Loading…</div>}

      {data && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '0.75rem' }}>
          {data.investigators.map((inv: any) => (
            <div key={inv.id} style={{
              background: 'var(--card)', border: '1px solid var(--border)',
              borderTop: `3px solid ${RANK_COLORS[inv.rank] || 'var(--muted)'}`,
              borderRadius: 8, padding: '1.1rem',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>{inv.name}</div>
                  <div style={{ fontFamily: 'monospace', fontSize: '0.65rem', color: 'var(--muted)', marginTop: '0.1rem' }}>{inv.badgeNumber}</div>
                </div>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: inv.activeStatus ? 'var(--green)' : 'var(--muted)', display: 'inline-block', marginTop: 4 }} title={inv.activeStatus ? 'Active' : 'Inactive'} />
              </div>
              <div style={{ fontSize: '0.8rem', color: RANK_COLORS[inv.rank], textTransform: 'capitalize', fontWeight: 600, marginBottom: '0.25rem' }}>{inv.rank}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text2)', marginBottom: '0.5rem' }}>{inv.department}</div>
              {inv.contact && (
                <div style={{ fontSize: '0.74rem', color: 'var(--muted)', display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
                  <span>📧 {inv.contact.email}</span>
                  <span>📍 {inv.contact.precinct}</span>
                </div>
              )}
              <div style={{ marginTop: '0.75rem', fontSize: '0.72rem', color: 'var(--text2)' }}>
                {inv.assignedCaseIds?.length || 0} case{inv.assignedCaseIds?.length !== 1 ? 's' : ''} assigned
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
