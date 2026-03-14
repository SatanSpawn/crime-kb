const BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:8000'

export async function apiFetch(path: string) {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new Error(`API error ${res.status}`)
  return res.json()
}

export interface Case {
  _id: string; caseNumber: string; title: string; crimeType: string
  status: 'open'|'closed'|'cold'; dateOpened: string; dateClosed: string|null
  summary: string; tags: string[]; location?: any; leadInvestigator?: any
  suspects?: any[]; victims?: any[]; evidence?: any[]
}
export interface Stats {
  total: number; open: number; closed: number; cold: number
  byType: {_id: string; count: number; open: number}[]
}
