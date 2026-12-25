export type ModelStatus = { connected: boolean; model?: string; error?: string }
/** Local-only Ollama discovery. No cloud fallback is used. */
export async function checkOllama(baseUrl = 'http://localhost:11434'): Promise<ModelStatus> {
  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/api/tags`, { signal: AbortSignal.timeout(2500) })
    if (!response.ok) return { connected: false, error: `Ollama returned ${response.status}` }
    const data = await response.json() as { models?: Array<{ name?: string }> }
    const models = data.models ?? []
    const qwen = models.find(model => model.name?.toLowerCase().includes('qwen'))
    return { connected: true, model: qwen?.name ?? models[0]?.name ?? 'Ollama ready' }
  } catch { return { connected: false, error: 'Ollama is not reachable on localhost:11434' } }
}
