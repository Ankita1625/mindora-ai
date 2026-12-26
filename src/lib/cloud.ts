
import { parseAnalysis, type Analysis, type DecisionInput } from './decisions'
import type { ModelStatus, WhatIfResult } from './ollama'

// We will replace this placeholder with your actual Render URL.
const API_URL = 'https://YOUR-RENDER-SERVICE.onrender.com'

async function request(path: string, body?: unknown) {
  let response: Response

  try {
    response = await fetch(`${API_URL}${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json' },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(180000)
    })
  } catch {
    throw new Error('Could not reach the MINDORA AI cloud server. It may be waking up. Please try again.')
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.error || `Cloud server returned ${response.status}.`)
  }

  return data
}

export async function checkCloud(): Promise<ModelStatus> {
  try {
    const data = await request('/api/health')
    return {
      connected: data.status === 'ok' && data.configured === true,
      model: data.provider || 'Groq',
      error: data.configured ? undefined : 'Cloud API key is not configured.'
    }
  } catch {
    return { connected: false, error: 'Cloud AI server is not reachable.' }
  }
}

export async function analyzeCloudDecision(input: DecisionInput): Promise<Analysis> {
  const data = await request('/api/analyze', { input })
  return parseAnalysis(data, 'Groq · GPT-OSS 20B')
}

export async function analyzeCloudWhatIf(
  input: DecisionInput,
  analysis: Analysis,
  scenario: string
): Promise<WhatIfResult> {
  const data = await request('/api/what-if', { input, analysis, scenario })

  if (
    typeof data.scenario !== 'string' ||
    !data.scenario.trim() ||
    !['implications', 'opportunities', 'risks', 'actions'].every(
      field =>
        Array.isArray(data[field]) &&
        data[field].length > 0 &&
        data[field].every((item: unknown) => typeof item === 'string' && item.trim())
    )
  ) {
    throw new Error('The cloud AI returned an incomplete what-if analysis.')
  }

  return data as WhatIfResult
}
