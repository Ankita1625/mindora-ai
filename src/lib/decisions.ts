export type Decision = { id: string; title: string; situation: string; objective: string; constraints: string; resources: string; createdAt: string }
const KEY = 'mindora.decisions.v1'
export function getDecisions(): Decision[] {
  try { const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(value) ? value as Decision[] : [] } catch { return [] }
}
export function saveDecision(input: Omit<Decision, 'id' | 'createdAt'>): Decision {
  const item: Decision = { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
  localStorage.setItem(KEY, JSON.stringify([item, ...getDecisions()])); return item
}
