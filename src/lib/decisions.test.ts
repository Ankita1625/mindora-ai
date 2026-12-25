import { afterEach, describe, expect, it, vi } from 'vitest'
import { comparePaths, exportDecisions, getDecisions, mergeDecisions, parseAnalysis, parseDecisionImport, restoreDecisions, validateInput, type Decision, type DecisionInput } from './decisions'

afterEach(() => vi.unstubAllGlobals())

const input: DecisionInput = { title: 'Expand', situation: 'Demand is growing', objective: 'Grow sustainably', constraints: 'Budget', resources: 'Team' }
const future = { title: 'Outcome', scenario: 'Specific scenario', likelihood: 'AI estimate: medium', benefits: ['Benefit'], risks: ['Risk'], impact: 'High', conditions: ['Condition'], warnings: ['Warning'], actions: ['Action'] }
function payload() { return { summary: 'Summary', recommendation: 'Recommendation', paths: [0,1,2].map(i => ({ name: `Path ${i}`, description: 'Different route', strategy: 'Steps', benefits: ['Benefit'], resources: ['Team'], risks: ['Risk'], assumptions: ['Assumption'], indicators: ['Indicator'], risk: 30+i, opportunity: 60, impact: 50, horizon: '12 months', futures: [future, future, future] })) } }

describe('decision analysis contract', () => {
  it('validates required decision fields', () => { expect(validateInput(input)).toBeNull(); expect(validateInput({ ...input, title: ' ' })).toContain('title') })
  it('accepts exactly three paths and nine futures', () => { const result = parseAnalysis(payload(), 'qwen2.5:3b'); expect(result.paths).toHaveLength(3); expect(result.paths.flatMap(p => p.futures)).toHaveLength(9) })
  it('rejects missing, malformed, or wrong-count model output', () => { expect(() => parseAnalysis(null, 'qwen')).toThrow(); const bad = payload(); bad.paths.pop(); expect(() => parseAnalysis(bad, 'qwen')).toThrow(/exactly three/) })
  it('computes comparable path scores without modifying source', () => { const paths = parseAnalysis(payload(), 'qwen').paths; expect(comparePaths(paths)[0]).toMatchObject({ risk: 30, opportunity: 60, impact: 50, horizon: '12 months' }) })
})

describe('decision history backup', () => {
  const decision: Decision = { id: 'decision-1', title: 'Expand', situation: 'Demand is growing', objective: 'Grow sustainably', constraints: '', resources: 'Team', createdAt: '2026-01-01T00:00:00.000Z' }
  it('round-trips a versioned JSON backup', () => {
    expect(parseDecisionImport(exportDecisions([decision]))).toEqual([decision])
  })
  it('rejects malformed JSON, unsupported versions, and invalid records', () => {
    expect(() => parseDecisionImport('{')).toThrow(/valid JSON/)
    expect(() => parseDecisionImport(JSON.stringify({ format: 'mindora-decision-history', version: 9, decisions: [] }))).toThrow(/version/)
    expect(() => parseDecisionImport(exportDecisions([{ ...decision, createdAt: 'yesterday' }]))).toThrow(/timestamp/)
  })
  it('merges only new IDs and preserves existing history', () => {
    const other = { ...decision, id: 'decision-2', title: 'Hire' }
    expect(mergeDecisions([decision], [decision, other])).toEqual({ decisions: [other, decision], added: 1, duplicates: 1 })
  })
  it('restores into local history without replacing saved records', () => {
    const memory = new Map<string, string>([['mindora.decisions.v1', JSON.stringify([decision])]])
    vi.stubGlobal('localStorage', { getItem: (key: string) => memory.get(key) ?? null, setItem: (key: string, value: string) => memory.set(key, value) })
    const added = { ...decision, id: 'decision-2', title: 'Hire' }
    expect(restoreDecisions([decision, added])).toEqual({ added: 1, duplicates: 1 })
    expect(getDecisions().map(item => item.id)).toEqual(['decision-2', 'decision-1'])
  })
})
