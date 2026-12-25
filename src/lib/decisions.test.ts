import { describe, expect, it } from 'vitest'
import { comparePaths, parseAnalysis, validateInput, type DecisionInput } from './decisions'

const input: DecisionInput = { title: 'Expand', situation: 'Demand is growing', objective: 'Grow sustainably', constraints: 'Budget', resources: 'Team' }
const future = { title: 'Outcome', scenario: 'Specific scenario', likelihood: 'AI estimate: medium', benefits: ['Benefit'], risks: ['Risk'], impact: 'High', conditions: ['Condition'], warnings: ['Warning'], actions: ['Action'] }
function payload() { return { summary: 'Summary', recommendation: 'Recommendation', paths: [0,1,2].map(i => ({ name: `Path ${i}`, description: 'Different route', strategy: 'Steps', benefits: ['Benefit'], resources: ['Team'], risks: ['Risk'], assumptions: ['Assumption'], indicators: ['Indicator'], risk: 30+i, opportunity: 60, impact: 50, horizon: '12 months', futures: [future, future, future] })) } }

describe('decision analysis contract', () => {
  it('validates required decision fields', () => { expect(validateInput(input)).toBeNull(); expect(validateInput({ ...input, title: ' ' })).toContain('title') })
  it('accepts exactly three paths and nine futures', () => { const result = parseAnalysis(payload(), 'qwen2.5:3b'); expect(result.paths).toHaveLength(3); expect(result.paths.flatMap(p => p.futures)).toHaveLength(9) })
  it('rejects missing, malformed, or wrong-count model output', () => { expect(() => parseAnalysis(null, 'qwen')).toThrow(); const bad = payload(); bad.paths.pop(); expect(() => parseAnalysis(bad, 'qwen')).toThrow(/exactly three/) })
  it('computes comparable path scores without modifying source', () => { const paths = parseAnalysis(payload(), 'qwen').paths; expect(comparePaths(paths)[0]).toMatchObject({ risk: 30, opportunity: 60, impact: 50, horizon: '12 months' }) })
})
