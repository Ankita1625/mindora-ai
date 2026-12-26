# AGENTS.md — MINDORA AI coding instructions

These instructions describe the current MINDORA AI repository. Preserve working behavior and existing project history. Do not assume older documentation is more accurate than the current source code.

## Project overview

MINDORA AI is a React + TypeScript decision-intelligence application. The active AI path uses a cloud backend:

- Frontend: React 18, TypeScript, and Vite.
- Backend: Node.js and Express.
- AI provider: Groq Cloud.
- Configured model: `openai/gpt-oss-20b`.
- Frontend hosting: GitHub Pages.
- Backend hosting: Render.
- 3D visualization: Three.js.
- Decision history: browser LocalStorage, with JSON export/import.

The application is decision support. Do not describe AI-generated likelihoods as verified probabilities, predictions, or guarantees.

## Current production services

- Frontend: `https://ankita1625.github.io/mindora-ai/`
- Backend base URL: `https://mindora-ai-ldlz.onrender.com`
- Health endpoint: `https://mindora-ai-ldlz.onrender.com/api/health`

The frontend cloud API client is `src/lib/cloud.ts`. Its `API_URL` currently points to the deployed Render service. If changing this value for local testing, do not accidentally commit a development-only URL.

## Architecture

```text
React UI (src/App.tsx)
    |
    v
Cloud API client (src/lib/cloud.ts)
    |
    | HTTPS
    v
Express backend (server/index.js)
    |
    v
Groq Cloud chat completions API
    |
    v
openai/gpt-oss-20b
    |
    v
JSON response -> frontend parsing/validation -> UI
```

Other major modules:

- `src/lib/decisions.ts`: decision and analysis data types, parsing/validation, comparison, and browser-local persistence.
- `src/FutureUniverse.tsx`: Three.js Future Universe and any capability-gated immersive functionality.
- `src/styles.css`: application styling.
- `src/lib/ollama.ts`: existing model-related types/helpers. Inspect actual imports and call sites before removing or repurposing it; `cloud.ts` currently imports shared types from this module.
- `server/index.js`: Express routes, CORS, request-size limit, rate limiting, Groq requests, and error handling.

## API contract

The backend currently exposes these routes:

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/health` | Returns status, provider, and whether the server-side Groq key is configured |
| `POST` | `/api/analyze` | Accepts `{ input }` and requests a structured decision analysis |
| `POST` | `/api/what-if` | Accepts `{ input, analysis, scenario }` and requests a what-if reassessment |

### `/api/health`

The response currently contains:

- `status`: `"ok"` when the route responds.
- `provider`: `"Groq"`.
- `configured`: boolean indicating whether `GROQ_API_KEY` was present when the backend process started.

This endpoint confirms configuration presence, not that a full model request will necessarily succeed.

### `/api/analyze`

Request body:

```json
{
  "input": {}
}
```

The backend prompts the model for an object containing `summary`, `recommendation`, and exactly three `paths`.

Each path is expected to contain:

- `name`, `description`, `strategy`
- `benefits`, `resources`, `risks`, `assumptions`, `indicators` (string arrays)
- `risk`, `opportunity`, `impact` (0–100 values)
- `horizon`
- `futures` (exactly three, ordered best-case, expected, worst-case)

Each future is expected to contain:

- `title`, `scenario`, `likelihood`, `impact`
- `benefits`, `risks`, `conditions`, `warnings`, `actions`

The frontend uses `parseAnalysis` from `src/lib/decisions.ts` to parse/validate analysis data. Preserve the schema and cardinality contract when changing prompts or UI rendering.

### `/api/what-if`

Request body:

```json
{
  "input": {},
  "analysis": {},
  "scenario": "A hypothetical change to evaluate"
}
```

The scenario must be a non-empty string no longer than 2,000 characters. The response is expected to contain a string `scenario` and non-empty string arrays named `implications`, `opportunities`, `risks`, and `actions`. `src/lib/cloud.ts` validates these fields before returning the result to the UI.

## Backend behavior and safeguards

- `GROQ_API_KEY` is read once when `server/index.js` starts. Restart the backend after changing the environment variable.
- The model is configured as `openai/gpt-oss-20b` in `server/index.js`.
- Groq is called through `https://api.groq.com/openai/v1/chat/completions`.
- JSON response mode is requested from the provider.
- The default analysis completion-token limit is 7,000; the what-if request uses 2,500.
- Provider requests have a 120-second abort timeout.
- Express JSON request bodies are limited to 1 MB.
- The API rate limiter allows 20 requests per 15-minute window per rate-limit client key.
- CORS allows the deployed GitHub Pages origin and localhost ports 5173, 5174, and 5175, plus origins configured through `CORS_ORIGIN`.
- Do not log, return, expose, or commit API secrets.
- Return clear errors for missing keys, provider failures, empty responses, invalid JSON, and invalid input. Never fabricate successful AI output as a fallback.

## Data and privacy

- Decision history is stored in browser LocalStorage.
- JSON export/import is the current mechanism for transferring history between browser profiles.
- There is no cloud database or automatic cross-device history synchronization in the current architecture.
- Do not claim that decision history is uploaded to Render or synchronized across devices unless the architecture is deliberately changed and verified.
- Treat model output and user-provided decision text as untrusted data. Validate before rendering or persisting.

## Feature status

Treat these statuses as the current product roadmap unless source code and project owner explicitly establish a change:

### Implemented

- AI decision analysis.
- Three strategic paths.
- Nine Futures Engine.
- What-if Scenario Simulator.
- Browser-local decision history and JSON transfer.
- Interactive desktop Three.js visualization.

### In progress

- Improvements to the interactive 3D Future Universe.

### Planned

- Phone-based AR, subject to device/browser support.
- Collaborative decision making.
- Cloud-synchronized decision history.
- Advanced analytics dashboard.
- Personalized AI insights.

Do not mark planned features as implemented in code comments, UI labels, README content, or release notes. Do not claim WebXR/AR compatibility without testing the exact device and browser.

## Development commands

```bash
npm install
npm run dev
npm start
npm test
npm run build
npm run preview
```

- `npm run dev` starts the Vite frontend.
- `npm start` starts the Express backend.
- `npm test` runs Vitest.
- `npm run build` runs TypeScript build checks and Vite production build.
- `npm run preview` previews the built frontend.

The frontend currently targets the deployed Render API through `src/lib/cloud.ts`. Running the backend locally does not automatically redirect frontend requests to localhost. For local full-stack testing, temporarily change `API_URL` to `http://localhost:10000`, and restore the production URL before committing.

## Environment configuration

Backend environment variables:

- `GROQ_API_KEY` — required for Groq AI requests.
- `PORT` — hosting-provided port; backend defaults to `10000`.
- `CORS_ORIGIN` — optional comma-separated additional allowed origins.

Never place `GROQ_API_KEY` in frontend code, Vite-exposed variables, LocalStorage, README examples as a real value, or committed files. Use a placeholder in documentation. Do not ask the user to paste secrets into chat.

## Coding standards

- Keep React components, API integration, decision contracts, and 3D scene logic modular.
- Follow the existing TypeScript types and strict compiler expectations.
- Avoid unused imports, implicit `any`, and unnecessary dependencies.
- Preserve the existing visual language and responsive behavior.
- Keep controls accessible with meaningful labels, button names, focus behavior, and visible loading/error states.
- Validate external/model data at the boundary before rendering or storing it.
- Keep API credentials and provider-specific calls on the server.
- Keep error messages useful without leaking credentials or sensitive provider response details.
- Avoid adding a silent fallback that presents invented analysis as real AI output.
- Do not introduce claims of statistical certainty for generated likelihoods.

## 3D and immersive experience

- Keep the Three.js scene responsive and performant.
- Drive the visualization from real decision/analysis data rather than hard-coded example outcomes.
- Dispose of geometries, materials, controls, event listeners, and renderer resources when the scene unmounts.
- Feature-detect immersive capabilities before offering an entry point.
- Do not claim phone AR or a particular WebXR mode works without testing the target hardware, browser, and secure-context requirements.
- Maintain a usable desktop 3D experience as the fallback.

## Testing and verification

For changes affecting the decision schema, AI parsing, API adapter, or what-if response:

- Add or update tests for valid, malformed, and incomplete payloads.
- Verify exactly three paths and three futures per path where the analysis contract applies.
- Verify that what-if arrays contain non-empty strings.
- Run `npm test` and `npm run build`.
- For backend changes, test `/api/health` and exercise the relevant POST route with valid and invalid input.
- Do not claim live Groq, deployed service, or physical-device WebXR tests unless they were actually performed.
- Distinguish a successful local build from a successful live deployment.

## Git and repository safety

- Preserve existing user work and repository history.
- Inspect `git status` before suggesting or performing file replacement, staging, or commits.
- Do not commit, push, force-push, reset, rebase, or delete branches unless the user explicitly requests that action.
- Do not stage generated `dist/`, `node_modules/`, secrets, local environment files, or unrelated files.
- Do not overwrite unrelated documentation or evidence files.
- Keep `README.md` synchronized with verified behavior and the roadmap statuses above.

## Render Free-Service Cold Starts

The MINDORA AI backend is hosted on Render's free tier.

- The service may spin down after approximately 15 minutes of inactivity.
- The first API request after inactivity may take around 30–60 seconds while the service wakes up.
- This delay does not necessarily mean the backend is broken.
- Judges and users do not need a Render account to access the public application.

### Cloud AI Troubleshooting

If the frontend displays Cloud AI Offline:

1. Open https://mindora-ai-ldlz.onrender.com/api/health
2. Wait up to 60 seconds for the Render service to wake up.
3. Confirm the response reports `"status":"ok"` and `"configured":true`.
4. Return to https://ankita1625.github.io/mindora-ai/
5. Perform a hard refresh using Ctrl + Shift + R.
6. Confirm that Cloud AI displays Connected.

Never expose the GROQ_API_KEY in frontend code, documentation, logs, or public repositories.
