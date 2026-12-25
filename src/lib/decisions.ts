export type Future = { title: string; scenario: string; likelihood: string; benefits: string[]; risks: string[]; impact: string; conditions: string[]; warnings: string[]; actions: string[] }
export type Path = { name: string; description: string; strategy: string; benefits: string[]; resources: string[]; risks: string[]; assumptions: string[]; indicators: string[]; risk: number; opportunity: number; impact: number; horizon: string; futures: [Future, Future, Future] }
export type Analysis = { summary: string; recommendation: string; paths: [Path, Path, Path]; generatedAt: string; model: string }
export type Decision = { id: string; title: string; situation: string; objective: string; constraints: string; resources: string; createdAt: string; analysis?: Analysis }
export type DecisionInput = Omit<Decision, 'id' | 'createdAt' | 'analysis'>
export function validateInput(input: DecisionInput): string | null {
  if (!input.title.trim()) return 'Add a decision title.'
  if (!input.situation.trim()) return 'Describe the situation.'
  if (!input.objective.trim()) return 'Describe your objective.'
  return null
}
const KEY = 'mindora.decisions.v1'
const EXPORT_FORMAT = 'mindora-decision-history'
const EXPORT_VERSION = 1
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
function validateDecision(value: unknown): Decision {
  if (!isRecord(value)) throw new Error('A decision record is not an object.')
  for (const field of ['id', 'title', 'situation', 'objective', 'createdAt']) {
    if (typeof value[field] !== 'string' || !value[field].trim()) throw new Error(`A decision record has an invalid ${field}.`)
  }
  for (const field of ['constraints', 'resources']) if (typeof value[field] !== 'string') throw new Error(`A decision record has an invalid ${field}.`)
  if (Number.isNaN(Date.parse(value.createdAt as string))) throw new Error('A decision record has an invalid timestamp.')
  if (value.analysis !== undefined) {
    if (!isRecord(value.analysis) || typeof value.analysis.model !== 'string') throw new Error('A decision record has malformed analysis.')
    const parsed = parseAnalysis(value.analysis, value.analysis.model)
    parsed.generatedAt = typeof value.analysis.generatedAt === 'string' && !Number.isNaN(Date.parse(value.analysis.generatedAt)) ? value.analysis.generatedAt : parsed.generatedAt
    value.analysis = parsed
  }
  return value as unknown as Decision
}
function readStoredDecisions(): Decision[] {
  const raw = localStorage.getItem(KEY)
  if (!raw) return []
  const value: unknown = JSON.parse(raw)
  if (!Array.isArray(value)) throw new Error('Saved decision history is not a valid list. Export or repair the browser data before saving.')
  return value.map(validateDecision)
}
export function getDecisions(): Decision[] { try { return readStoredDecisions() } catch { return [] } }
export function exportDecisions(decisions: Decision[]): string {
  return JSON.stringify({ format: EXPORT_FORMAT, version: EXPORT_VERSION, exportedAt: new Date().toISOString(), decisions }, null, 2)
}
export function parseDecisionImport(json: string): Decision[] {
  let value: unknown
  try { value = JSON.parse(json) } catch { throw new Error('This file is not valid JSON.') }
  if (!isRecord(value) || value.format !== EXPORT_FORMAT || value.version !== EXPORT_VERSION || !Array.isArray(value.decisions)) throw new Error('Unsupported decision backup format or version.')
  return value.decisions.map(validateDecision)
}
export function mergeDecisions(existing: Decision[], incoming: Decision[]): { decisions: Decision[]; added: number; duplicates: number } {
  const known = new Set(existing.map(item => item.id))
  const additions: Decision[] = []
  let duplicates = 0
  for (const item of incoming) {
    if (known.has(item.id)) { duplicates++; continue }
    known.add(item.id)
    additions.push(item)
  }
  return { decisions: [...additions, ...existing], added: additions.length, duplicates }
}
export function restoreDecisions(incoming: Decision[]): { added: number; duplicates: number } {
  const existing = readStoredDecisions()
  const merged = mergeDecisions(existing, incoming)
  localStorage.setItem(KEY, JSON.stringify(merged.decisions))
  return { added: merged.added, duplicates: merged.duplicates }
}
export function saveDecision(input: DecisionInput, analysis?: Analysis): Decision {
  const item: Decision = { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...(analysis ? { analysis } : {}) }
  localStorage.setItem(KEY, JSON.stringify([item, ...readStoredDecisions()])); return item
}
export function updateDecision(item: Decision): void { localStorage.setItem(KEY, JSON.stringify(readStoredDecisions().map(row => row.id === item.id ? item : row))) }
export function comparePaths(paths: Path[]) { return paths.map(path => ({ name: path.name, risk: path.risk, opportunity: path.opportunity, impact: path.impact, horizon: path.horizon })) }

const arrayOfStrings = (value: unknown): value is string[] => Array.isArray(value) && value.length >= 1 && value.every(item => typeof item === 'string' && item.trim())
export function parseAnalysis(value: unknown, model: string): Analysis {
  if (typeof value !== 'object' || value === null) throw new Error('The model response was not a JSON object.')
  const obj = value as Record<string, unknown>
  if (typeof obj.summary !== 'string' || typeof obj.recommendation !== 'string' || !Array.isArray(obj.paths) || obj.paths.length !== 3) throw new Error('Analysis must contain a summary, recommendation, and exactly three paths.')
  const paths = obj.paths.map((raw, p) => {
    if (typeof raw !== 'object' || raw === null) throw new Error(`Path ${p + 1} is malformed.`)
    const path = raw as Record<string, unknown>
    for (const field of ['name', 'description', 'strategy', 'horizon']) if (typeof path[field] !== 'string' || !(path[field] as string).trim()) throw new Error(`Path ${p + 1} is missing ${field}.`)
    for (const field of ['benefits', 'resources', 'risks', 'assumptions', 'indicators']) if (!arrayOfStrings(path[field])) throw new Error(`Path ${p + 1} has invalid ${field}.`)
    for (const field of ['risk', 'opportunity', 'impact']) {
  const rawScore = path[field]
  const score = typeof rawScore === 'number'
    ? rawScore
    : typeof rawScore === 'string' && rawScore.trim() !== ''
      ? Number(rawScore.trim().replace(/%$/, ''))
      : NaN

  if (!Number.isFinite(score) || score < 0 || score > 100) {
    throw new Error(`Path ${p + 1} has invalid ${field} score.`)
  }

  path[field] = score
   } if (!Array.isArray(path.futures) || path.futures.length !== 3) throw new Error(`Path ${p + 1} must contain exactly three futures.`)
    const futures = path.futures.map((item, i) => {
      if (typeof item !== 'object' || item === null) throw new Error(`Future ${i + 1} is malformed.`)
      const future = item as Record<string, unknown>
      for (const field of ['title', 'scenario', 'likelihood', 'impact']) if (typeof future[field] !== 'string' || !(future[field] as string).trim()) throw new Error(`Future ${i + 1} is missing ${field}.`)
      for (const field of ['benefits', 'risks', 'conditions', 'warnings', 'actions']) if (!arrayOfStrings(future[field])) throw new Error(`Future ${i + 1} has invalid ${field}.`)
      return future as unknown as Future
    })
    return { ...path, futures } as unknown as Path
  })
  return { summary: obj.summary, recommendation: obj.recommendation, paths: paths as [Path, Path, Path], generatedAt: new Date().toISOString(), model }
}
