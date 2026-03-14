import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'

const card = {
  background: 'var(--card)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  padding: '1.25rem',
}

function StatCard({ label, value, color, sub }: any) {
  return (
    <div style={{ ...card, borderTop: `3px solid ${color}` }}>
      <div style={{ fontSize: '0.65rem', letterSpacing: '0.15em', color: 'var(--muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>{label}</div>
      <div style={{ fontSize: '2.2rem', fontWeight: 700, color, lineHeight: 1 }}>{value ?? '—'}</div>
      {sub && <div style={{ fontSize: '0.75rem', color: 'var(--text2)', marginTop: '0.4rem' }}>{sub}</div>}
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.stats().then(s => { setStats(s); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  if (loading) return <div style={{ color: 'var(--muted)', padding: '2rem' }}>Loading...</div>
  if (!stats) return <div style={{ color: 'var(--red)' }}>Could not connect to API. Is the backend running?</div>

  const crimeEntries = Object.entries(stats.crimeTypes || {}) as [string, number][]

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ fontSize: '0.65rem', letterSpacing: '0.2em', color: 'var(--muted)', marginBottom: '0.3rem' }}>OVERVIEW</div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700 }}>Command Dashboard</h1>
        <p style={{ color: 'var(--text2)', marginTop: '0.3rem', fontSize: '0.9rem' }}>Crime Knowledge Base — live summary</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard label="Total Cases" value={stats.cases.total} color="var(--red)" />
        <StatCard label="Open Cases" value={stats.cases.open} color="var(--amber)" sub={`${stats.cases.closed} closed`} />
        <StatCard label="Suspects" value={stats.suspects} color="var(--teal)" />
        <StatCard label="Evidence Items" value={stats.evidence} color="var(--green)" />
        <StatCard label="Investigators" value={stats.investigators} color="#9b72cf" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div style={card}>
          <div style={{ fontSize: '0.7rem', letterSpacing: '0.15em', color: 'var(--muted)', marginBottom: '1rem', textTransform: 'uppercase' }}>Cases by Crime Type</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {crimeEntries.map(([type, count]) => {
              const pct = Math.round((count / stats.cases.total) * 100)
              return (
                <div key={type}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.3rem' }}>
                    <span style={{ textTransform: 'capitalize' }}>{type}</span>
                    <span style={{ color: 'var(--text2)' }}>{count}</span>
                  </div>
                  <div style={{ background: 'var(--dim)', borderRadius: 3, height: 6 }}>
                    <div style={{ background: 'var(--red)', width: `${pct}%`, height: '100%', borderRadius: 3, transition: 'width 0.5s' }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div style={card}>
          <div style={{ fontSize: '0.7rem', letterSpacing: '0.15em', color: 'var(--muted)', marginBottom: '1rem', textTransform: 'uppercase' }}>Quick Links</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {[
              { to: '/cases?status=open', label: '🔴 View Open Cases', color: 'var(--amber)' },
              { to: '/suspects?status=suspect', label: '🕵️ Active Suspects', color: 'var(--teal)' },
              { to: '/evidence', label: '🔬 Evidence Log', color: 'var(--green)' },
              { to: '/investigators', label: '🔍 Investigator Roster', color: '#9b72cf' },
            ].map(l => (
              <Link key={l.to} to={l.to} style={{
                padding: '0.75rem 1rem',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 6,
                fontSize: '0.85rem',
                color: l.color,
                display: 'block',
                transition: 'border-color 0.15s',
              }}>{l.label}</Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
