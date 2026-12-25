# Agent notes for MINDORA AI

## Architecture and folders

- Vite serves the React 18 and TypeScript frontend.
- `src/App.tsx` owns UI navigation and workflow state.
- `src/lib/decisions.ts` owns decision/analysis types, validation, comparison, and local persistence.
- `src/lib/ollama.ts` owns local Ollama discovery and generation.
- `src/FutureUniverse.tsx` owns the Three.js and WebXR scene.
- `src/styles.css` owns the dark responsive visual system.

## Development

- Use `npm install`, `npm run dev`, `npm test`, and `npm run build`.
- Keep components and model code modular and preserve the existing visual language.
- TypeScript is strict; avoid unused imports and implicit types.
- Keep UI accessible with labels, button names, and visible loading/error states.

## AI rules

- Default to the local Ollama model `qwen2.5:3b` at `http://localhost:11434`.
- Do not add paid cloud AI dependencies or silent fabricated fallback responses.
- Validate exact path and future counts and all required fields before saving/displaying.
- Label likelihoods as AI estimates, not verified predictions.
- Keep model calls in `src/lib/ollama.ts`; do not place credentials in source or browser storage.

## Data and security

- Decision briefs are sent to the configured local Ollama service and stored in browser local storage.
- No server-side API, authentication, or cloud sync currently exists.
- Keep `.env` files and `node_modules` out of version control.
- Treat model output as untrusted data; parse and validate it before rendering.

## 3D and AR/VR

- Keep the 3D scene lightweight and driven by the saved analysis data.
- Only offer WebXR modes after `isSessionSupported` returns true.
- Do not claim device compatibility without testing on that device/browser. Desktop Three.js remains the fallback.
- Dispose geometries, materials, controls, listeners, and renderer resources when the scene unmounts.

## Testing and future changes

- Add contract tests for changes to AI parsing, validation, and comparisons.
- Check normal app behavior after changes; do not claim live Ollama or WebXR hardware tests unless run.
- Preserve existing work and repository history. Never commit from this workflow.
- Keep README claims synchronized with implemented and verified behavior.
