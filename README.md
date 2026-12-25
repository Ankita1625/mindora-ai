# MINDORA AI

**Think Deeper. See Further. Decide Smarter.** MINDORA is a local-first decision intelligence workspace. It sends a decision brief to a locally running Ollama model, validates the model output, and presents three strategic paths with three scenarios per path.

## Problem and solution

Important choices involve competing objectives, limited resources, and uncertain outcomes. MINDORA structures that context and helps users compare distinct approaches and their possible outcomes. It is decision support, not a source of verified forecasts.

## Features

- Decision brief with goals, constraints, and resources.
- Ollama integration defaulting to `qwen2.5:3b`, configurable in Settings.
- Exactly three paths and nine futures, validated before display or storage.
- Path comparison for risk, opportunity, impact, time horizon, resources, benefits, and risks.
- Ollama-backed what-if scenario reassessment with validated structured output and visible errors.
- Scenario inspection with conditions, warning indicators, risks, and actions.
- Interactive Three.js decision universe with orbit, zoom, and selectable future nodes.
- Browser-local decision history and model settings; no cloud AI fallback.
- Capability-gated WebXR AR/VR session entry when reported as supported by the browser.

## Nine Futures Engine

Each model-generated path contains a best-case, expected, and worst-case scenario. Future likelihood is qualitative or an AI estimate; it is not statistically verified. Invalid or incomplete model output is rejected and shown as an error. MINDORA does not fabricate fallback analyses.

## Architecture

```text
React UI (src/App.tsx)
  ├─ Ollama adapter (src/lib/ollama.ts) → localhost Ollama /api/tags and /api/generate
  ├─ Contract, parsing, comparison and local persistence (src/lib/decisions.ts)
  └─ Three.js universe (src/FutureUniverse.tsx) → desktop controls and supported WebXR sessions
```

## Technology

React 18, TypeScript, Vite, Three.js, Lucide, Vitest, and Ollama. React Three Fiber is not used; Three.js is integrated directly for the compact scene.

## Prerequisites and Windows setup

- Node.js 20 or later and npm.
- [Ollama for Windows](https://ollama.com/download/windows).
- A model with structured JSON support; default: Qwen 2.5 3B.

```powershell
git clone https://github.com/Ankita1625/mindora-ai.git
cd mindora-ai
npm install
ollama pull qwen2.5:3b
npm run dev
```

Open the Vite URL shown in the terminal. Ollama normally listens at `http://localhost:11434`; change the URL or model in Settings if needed. Browser cross-origin access to the local Ollama API may depend on Ollama/browser configuration.

## Build and tests

```powershell
npm test
npm run build
npm run preview
```

Tests cover input validation, analysis schema and cardinality, malformed responses, and comparison values. An actual model connection requires Ollama to be installed and running; WebXR hardware/browser combinations require device testing.

## Environment variables

None are required. The endpoint and model name are saved in browser local storage. There are no API keys. `.env` files are ignored.

## Project structure

- `src/App.tsx` — navigation, decision workflow, history, comparison, settings.
- `src/FutureUniverse.tsx` — Three.js scene and capability-gated WebXR.
- `src/lib/ollama.ts` — local service discovery and generation.
- `src/lib/decisions.ts` — types, validation, comparison, and local storage.
- `src/lib/decisions.test.ts` — contract tests.
- `src/styles.css` — dark navy responsive interface.

## Troubleshooting

- **Ollama offline:** start Ollama and use Settings → Save and check.
- **Model missing:** run `ollama pull qwen2.5:3b`, or enter another installed model name.
- **Browser blocks local request:** verify local Ollama access from the browser and its allowed origins. MINDORA does not proxy requests.
- **Malformed output:** the result is rejected with an error. Retry or choose a model that supports JSON output.
- **AR/VR unavailable:** the desktop 3D universe remains usable; WebXR requires a supported browser, device, and secure context as applicable.

## Screenshots

Screenshots will be added after a local app capture is available.

## Hackathon and roadmap

Built as the MINDORA AI hackathon project. Run 2 includes the local analysis workflow, comparisons, documentation, tests, and immersive scene foundation. Remaining work: broader end-to-end coverage, real-device WebXR verification, and deployment/evidence preparation.

## License

No license file is currently included. All rights remain with the respective authors until a license is added.
