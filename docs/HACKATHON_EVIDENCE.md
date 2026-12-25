# MINDORA AI — Hackathon Evidence

## Product

MINDORA is a local-first decision support workspace. A user enters a decision brief, and the configured local Ollama model is asked for three strategic paths and three futures per path. Model responses are validated before display. The UI labels scenario likelihood as an AI estimate rather than verified probability.

## Implemented in this repository

- Local Ollama discovery and generation, defaulting to `qwen2.5:3b` at `http://localhost:11434`.
- Strict three-path and nine-future analysis contract.
- Risk, opportunity, impact, resource and horizon comparison.
- Ollama-backed what-if reassessment with structured response validation.
- Browser-local history and versioned JSON export/import. Import validates records, previews the number of decisions, merges with existing records, and skips duplicate IDs.
- Three.js decision universe with orbit controls, selectable future nodes, and AR/VR entry buttons gated by browser capability checks.

## Architecture

```text
React 18 / TypeScript / Vite
  src/App.tsx                 workflow, history transfer and comparison UI
  src/lib/decisions.ts        contracts, parser, local persistence and backups
  src/lib/ollama.ts           localhost Ollama discovery and generation
  src/FutureUniverse.tsx      Three.js and capability-gated WebXR
  src/styles.css              responsive dark dashboard styling
```

Data is kept in the current browser profile's local storage. There is no application backend, cloud sync, paid AI provider, or API key. Chrome and Edge profiles do not sync this data automatically; use the JSON backup in Decision history to transfer it.

## Verification performed

- `npm ci` — completed; npm reported 0 vulnerabilities.
- `npm test` — passed, 2 test files and 10 tests.
- `npm run build` — passed TypeScript project build and production Vite build.

The production output reports a 539.30 kB minified Three.js chunk (134.62 kB gzip) and retains Vite's over-500 kB chunk warning. No screenshot was captured in this run. Live Ollama inference, Chrome/Edge browser interaction, and WebXR on physical hardware were not tested.

## Known limitations

- Browser-local data is not shared between browsers or devices unless the user exports and imports a backup.
- The app has unit/contract coverage, but no automated end-to-end browser suite in this repository.
- Three.js bundle warning remains; the existing manual chunk split does not bring that chunk below Vite's threshold.
- WebXR support depends on browser, secure context, permissions, and device. The desktop scene is the fallback.
- Model quality and inference speed depend on the user's installed local Ollama model and hardware. Outputs are decision support, not verified forecasts.

## Start locally

```powershell
npm install
ollama pull qwen2.5:3b
npm run dev
```
