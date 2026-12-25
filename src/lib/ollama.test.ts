import { afterEach, describe, expect, it, vi } from 'vitest'
import { checkOllama } from './ollama'

afterEach(() => vi.unstubAllGlobals())
describe('Ollama discovery', () => {
  it('reports an unavailable service without throwing', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
    await expect(checkOllama('http://localhost:11434')).resolves.toMatchObject({ connected: false, error: expect.stringContaining('not reachable') })
  })
  it('selects the installed Qwen model', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ models: [{ name: 'llama3' }, { name: 'qwen2.5:3b' }] }) }))
    await expect(checkOllama('http://localhost:11434')).resolves.toMatchObject({ connected: true, model: 'qwen2.5:3b' })
  })
})
