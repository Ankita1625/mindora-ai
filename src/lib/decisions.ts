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
export function getDecisions(): Decision[] { try { const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(value) ? value as Decision[] : [] } catch { return [] } }
export function saveDecision(input: DecisionInput, analysis?: Analysis): Decision {
  const item: Decision = { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...(analysis ? { analysis } : {}) }
  localStorage.setItem(KEY, JSON.stringify([item, ...getDecisions()])); return item
}
export function updateDecision(item: Decision): void { localStorage.setItem(KEY, JSON.stringify(getDecisions().map(row => row.id === item.id ? item : row))) }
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
    for (const field of ['risk', 'opportunity', 'impact']) if (typeof path[field] !== 'number' || path[field] < 0 || path[field] > 100) throw new Error(`Path ${p + 1} has invalid ${field} score.`)
    if (!Array.isArray(path.futures) || path.futures.length !== 3) throw new Error(`Path ${p + 1} must contain exactly three futures.`)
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
