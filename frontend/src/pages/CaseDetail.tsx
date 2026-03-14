import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../lib/api'

const STATUS_COLORS: Record<string, string> = {
  open: 'var(--amber)', closed: 'var(--green)', cold: 'var(--muted)',
}

const section = {
  background: 'var(--card)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  padding: '1.25rem',
  marginBottom: '1rem',
}

export default function CaseDetail() {
  const { id } = useParams()
  const [c, setC] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('overview')

  useEffect(() => {
    if (id) api.cases.get(id).then(d => { setC(d); setLoading(false) })
  }, [id])

  if (loading) return <div style={{ color: 'var(--muted)' }}>Loading…</div>
  if (!c) return <div style={{ color: 'var(--red)' }}>Case not found.</div>

  const tabs = ['overview', 'suspects', 'victims', 'evidence']

  return (
    <div>
      <Link to="/cases" style={{ fontSize: '0.8rem', color: 'var(--muted)', display: 'block', marginBottom: '1rem' }}>← Back to Cases</Link>

      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{c.title}</h1>
          <span style={{ fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: STATUS_COLORS[c.status], border: `1px solid ${STATUS_COLORS[c.status]}`, padding: '0.2rem 0.6rem', borderRadius: 3 }}>{c.status}</span>
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.35rem', fontFamily: 'monospace' }}>{c.caseNumber} · {c.crimeType?.toUpperCase()} · Opened {c.dateOpened?.slice(0, 10)}</div>
      </div>

      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0' }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '0.6rem 1rem',
            fontSize: '0.82rem',
            borderRadius: '4px 4px 0 0',
            background: tab === t ? 'var(--card)' : 'transparent',
            color: tab === t ? 'var(--red)' : 'var(--muted)',
            borderBottom: tab === t ? '2px solid var(--red)' : '2px solid transparent',
            textTransform: 'capitalize',
          }}>{t} {t === 'suspects' ? `(${c.suspects?.length || 0})` : t === 'victims' ? `(${c.victims?.length || 0})` : t === 'evidence' ? `(${c.evidence?.length || 0})` : ''}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <div>
          <div style={section}>
            <div style={{ fontSize: '0.65rem', letterSpacing: '0.15em', color: 'var(--muted)', marginBottom: '0.75rem' }}>SUMMARY</div>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.7 }}>{c.summary}</p>
            {c.tags?.length > 0 && (
              <div style={{ display: 'flex', gap: '0.4rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                {c.tags.map((t: string) => (
                  <span key={t} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 3, padding: '0.2rem 0.5rem', fontSize: '0.65rem', color: 'var(--muted)' }}>{t}</span>
                ))}
              </div>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {c.location && (
              <div style={section}>
                <div style={{ fontSize: '0.65rem', letterSpacing: '0.15em', color: 'var(--muted)', marginBottom: '0.5rem' }}>📍 CRIME SCENE</div>
                <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{c.location.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text2)' }}>{c.location.address?.street}, {c.location.address?.city}, {c.location.address?.state}</div>
                {c.location.notes && <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: '0.5rem', fontStyle: 'italic' }}>{c.location.notes}</div>}
              </div>
            )}
            {c.leadInvestigator && (
              <div style={section}>
                <div style={{ fontSize: '0.65rem', letterSpacing: '0.15em', color: 'var(--muted)', marginBottom: '0.5rem' }}>🔍 LEAD INVESTIGATOR</div>
                <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{c.leadInvestigator.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text2)' }}>{c.leadInvestigator.rank} · {c.leadInvestigator.department}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: '0.25rem' }}>Badge: {c.leadInvestigator.badgeNumber}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'suspects' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {(c.suspects || []).length === 0 && <div style={{ color: 'var(--muted)' }}>No suspects linked to this case.</div>}
          {(c.suspects || []).map((s: any) => (
            <div key={s.id} style={{ ...section, borderLeft: '3px solid var(--teal)', marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '1rem' }}>{s.name}</div>
                  {s.alias?.length > 0 && <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.15rem' }}>aka: {s.alias.join(', ')}</div>}
                </div>
                <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: s.status === 'arrested' ? 'var(--red)' : s.status === 'cleared' ? 'var(--green)' : 'var(--amber)' }}>{s.status}</span>
              </div>
              {s.physicalDesc && (
                <div style={{ marginTop: '0.75rem', fontSize: '0.78rem', color: 'var(--text2)', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                  <span>Height: {s.physicalDesc.height}</span>
                  <span>Eyes: {s.physicalDesc.eyeColor}</span>
                  <span>Hair: {s.physicalDesc.hairColor}</span>
                  {s.physicalDesc.tattoos?.length > 0 && <span>Tattoos: {s.physicalDesc.tattoos.join(', ')}</span>}
                </div>
              )}
              {s.notes && <div style={{ marginTop: '0.5rem', fontSize: '0.78rem', color: 'var(--muted)', fontStyle: 'italic' }}>{s.notes}</div>}
              {s.priorConvictions?.length > 0 && (
                <div style={{ marginTop: '0.5rem' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--red)', letterSpacing: '0.1em' }}>PRIOR CONVICTIONS: </span>
                  {s.priorConvictions.map((p: any, i: number) => (
                    <span key={i} style={{ fontSize: '0.75rem', color: 'var(--text2)' }}>{p.crime} ({p.year}){i < s.priorConvictions.length - 1 ? ', ' : ''}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'victims' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {(c.victims || []).length === 0 && <div style={{ color: 'var(--muted)' }}>No victims recorded.</div>}
          {(c.victims || []).map((v: any) => (
            <div key={v.id} style={{ ...section, borderLeft: '3px solid var(--amber)', marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ fontWeight: 600 }}>{v.name}</div>
                <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: v.injuryLevel === 'fatal' ? 'var(--red)' : v.injuryLevel === 'serious' ? 'var(--amber)' : v.injuryLevel === 'minor' ? 'var(--teal)' : 'var(--green)' }}>{v.injuryLevel} injury</span>
              </div>
              {v.statement && <div style={{ marginTop: '0.75rem', fontSize: '0.82rem', color: 'var(--text2)', fontStyle: 'italic', lineHeight: 1.6, borderLeft: '2px solid var(--border)', paddingLeft: '0.75rem' }}>"{v.statement}"</div>}
              {v.statementDate && <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '0.35rem' }}>Statement taken: {v.statementDate.slice(0, 10)}</div>}
            </div>
          ))}
        </div>
      )}

      {tab === 'evidence' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {(c.evidence || []).length === 0 && <div style={{ color: 'var(--muted)' }}>No evidence recorded.</div>}
          {(c.evidence || []).map((e: any) => {
            const typeColor: Record<string, string> = { weapon: 'var(--red)', forensic: 'var(--teal)', digital: '#9b72cf', document: 'var(--amber)' }
            return (
              <div key={e.id} style={{ ...section, borderLeft: `3px solid ${typeColor[e.type] || 'var(--border)'}`, marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span style={{ fontFamily: 'monospace', fontSize: '0.7rem', color: 'var(--muted)' }}>{e.evidenceNumber}</span>
                    <div style={{ fontWeight: 600, marginTop: '0.2rem' }}>{e.description}</div>
                  </div>
                  <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: typeColor[e.type] }}>{e.type}</span>
                </div>
                {e.tags?.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.3rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                    {e.tags.map((t: string) => (
                      <span key={t} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 3, padding: '0.1rem 0.4rem', fontSize: '0.62rem', color: 'var(--muted)' }}>{t}</span>
                    ))}
                  </div>
                )}
                {e.chainOfCustody?.length > 0 && (
                  <div style={{ marginTop: '0.75rem' }}>
                    <div style={{ fontSize: '0.62rem', letterSpacing: '0.12em', color: 'var(--muted)', marginBottom: '0.35rem' }}>CHAIN OF CUSTODY</div>
                    {e.chainOfCustody.map((coc: any, i: number) => (
                      <div key={i} style={{ fontSize: '0.75rem', color: 'var(--text2)', padding: '0.2rem 0', borderBottom: i < e.chainOfCustody.length - 1 ? '1px solid var(--border)' : 'none' }}>
                        <span style={{ color: 'var(--teal)' }}>{coc.handler}</span> — {coc.action} <span style={{ color: 'var(--muted)' }}>{coc.date?.slice(0, 10)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
