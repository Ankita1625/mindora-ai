# MINDORA AI

> **Live Application:** [Open MINDORA AI](https://ankita1625.github.io/mindora-ai/)
>
> **GitHub Repository:** [Ankita1625/mindora-ai](https://github.com/Ankita1625/mindora-ai)
**Think Deeper. See Further. Decide Smarter.**

MINDORA AI is a decision-intelligence workspace that helps users examine important choices, compare strategic options, and explore possible outcomes. It uses cloud-based AI analysis and an interactive 3D Future Universe to make complex decisions easier to reason about.

MINDORA is a decision-support tool, not a source of verified forecasts or guaranteed outcomes.

## Live application

- **Frontend:** https://ankita1625.github.io/mindora-ai/
- **Backend service:** https://mindora-ai-ldlz.onrender.com
- **Backend health check:** https://mindora-ai-ldlz.onrender.com/api/health
- **Source repository:** https://github.com/Ankita1625/mindora-ai

The frontend is hosted on GitHub Pages. The Express backend is hosted on Render and calls Groq Cloud for AI inference.

> The Render free service may sleep after a period of inactivity. The first request after it sleeps can take longer while the service starts.

## Features

### Implemented

- **Decision brief:** capture the decision context and information needed for analysis.
- **AI decision analysis:** generate structured decision insights using Groq Cloud.
- **Three strategic paths:** compare three distinct approaches to a decision.
- **Nine Futures Engine:** explore best-case, expected, and worst-case futures for each of the three paths.
- **Path comparison:** review risk, opportunity, impact, time horizon, resources, benefits, and risks.
- **What-if Scenario Simulator:** reassess a decision when a user changes an assumption or introduces a hypothetical scenario.
- **Interactive 3D Future Universe:** explore the decision's possible futures in a Three.js scene.
- **Decision history:** save decision records in the current browser's local storage.
- **JSON portability:** export a history backup and import/merge it into another browser profile, subject to the application's validation rules.

### In progress

- **3D Future Universe improvements:** continuing to refine the interactive 3D experience.

### Planned

- Phone-based augmented reality (AR), subject to device and browser support.
- Collaborative decision making.
- Cloud-synchronized decision history.
- Advanced analytics dashboard.
- Personalized AI insights.

Feature availability can change as development continues. Phone-based AR and the planned collaboration/cloud-history/analytics features should not be considered implemented.

## How the Nine Futures Engine works

For each strategic path, MINDORA asks the AI service to provide three scenarios:

1. **Best-case**
2. **Expected**
3. **Worst-case**

This produces three paths and nine futures in total. The analysis can include benefits, risks, resources, assumptions, indicators, conditions, warnings, and possible actions.

Likelihoods are qualitative or AI-generated estimates. They are not statistically verified probabilities, and the scenarios are not predictions or guarantees. The frontend parses and validates the returned analysis before presenting it.

## What-if Scenario Simulator

The What-if feature takes the original decision input, the current analysis, and a user's hypothetical change. It requests a structured reassessment containing:

- Implications
- Opportunities
- Risks
- Recommended actions

The backend limits a what-if scenario description to 2,000 characters. The frontend also checks that the returned fields contain usable data before displaying the result.

## Architecture

```text
Student / user
     |
     v
React + TypeScript frontend
     |
     | HTTPS requests
     v
Render: Express.js API
     |
     | OpenAI-compatible chat completions request
     v
Groq Cloud
     |
     v
openai/gpt-oss-20b
     |
     v
Structured JSON response
     |
     v
Frontend parsing, validation, and presentation
```

### Hosting

| Part | Service | Purpose |
|---|---|---|
| Frontend | GitHub Pages | Hosts the built Vite application |
| Backend | Render | Runs the Express API |
| AI inference | Groq Cloud | Runs the configured language model |
| Source control | GitHub | Stores the project source and deployment workflow |

### API endpoints

Base URL: `https://mindora-ai-ldlz.onrender.com`

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Reports backend status, provider, and whether the server-side Groq key is configured |
| `POST` | `/api/analyze` | Accepts a decision input and returns the structured decision analysis |
| `POST` | `/api/what-if` | Accepts decision input, current analysis, and a hypothetical scenario; returns a reassessment |

The two POST endpoints are intended to be called by the frontend or another API client. They are not ordinary pages to open directly in a browser.

### Backend safeguards

- The Groq API key is read from the backend environment and must not be placed in frontend source code.
- CORS allows the deployed GitHub Pages origin and the configured local development origins.
- JSON request bodies are limited to 1 MB.
- The API applies a limit of 20 requests per 15-minute window per rate-limit client key.
- What-if scenario text is limited to 2,000 characters.
- Provider errors and malformed/empty JSON responses are returned as errors rather than fabricated analyses.

## Technology

| Technology | Role in MINDORA |
|---|---|
| React 18 | Frontend user interface |
| TypeScript | Typed application code |
| Vite | Frontend development server and production build |
| Three.js | Interactive 3D Future Universe |
| Lucide React | Interface icons |
| Node.js | Backend JavaScript runtime |
| Express 5 | HTTP API server |
| CORS | Controls which browser origins may call the API |
| express-rate-limit | Limits repeated API requests |
| Groq Cloud | AI inference provider |
| `openai/gpt-oss-20b` | Model configured by the backend |
| Vitest | Test runner |
| Git and GitHub | Version control and source hosting |
| GitHub Actions | Automated frontend build/deployment workflow |
| GitHub Pages | Frontend hosting |
| Render | Backend hosting |
| Browser LocalStorage | Local decision history storage |

## Development Process and Tools Used

MINDORA AI was developed through an AI-assisted workflow using the following tools and platforms:

1. **KeplerCrew - Development and GitHub Workflow:** Used to coordinate development sessions, manage development runs, work with the GitHub repository, and integrate code changes.
2. **OpenAI Codex - Application Development:** Used as the primary coding assistant to build the application, implement features, write frontend and backend code, debug errors, and improve the software.
3. **Ollama - Initial Local AI Testing:** Used initially to run AI models locally and test MINDORA AI's decision-analysis capabilities.
4. **Groq API - Cloud AI Integration:** The AI integration was later moved from local Ollama testing to the Groq API using the `openai/gpt-oss-20b` model. This powers the deployed application.
5. **Render - Backend Hosting:** Hosts the Express backend, which communicates securely with the Groq API.
6. **GitHub Pages - Frontend Hosting:** Hosts the React frontend. GitHub Actions automates the frontend build and deployment from the repository.

**Development workflow:** KeplerCrew -> GitHub repository -> OpenAI Codex -> local Ollama testing -> Groq cloud AI -> Render backend -> GitHub Pages frontend.

KeplerCrew and Codex supported development. Ollama was used during the initial local AI stage, while Groq powers the deployed AI integration.
## Setup and Installation

### Prerequisites

- Node.js and npm.
- Git.
- A Groq API key only if you are running your own backend instance.

### 1. Clone and install

```powershell
git clone https://github.com/Ankita1625/mindora-ai.git
cd mindora-ai
npm install
```

### 2. Start the frontend

```powershell
npm run dev
```

Open the local Vite URL printed in the terminal.

The current frontend API adapter (`src/lib/cloud.ts`) is configured to call the deployed Render backend. Therefore, running `npm run dev` uses that cloud backend unless you deliberately change the API URL for local backend development.

### 3. Run the backend locally (optional)

Open a second terminal in the project directory. Set the key in that terminal session and start the server:

```powershell
$env:GROQ_API_KEY = "YOUR_GROQ_API_KEY"
npm start
```

The backend listens on the port provided by `PORT`, or port `10000` when `PORT` is not set. To use this local backend from the frontend, change the API base URL in `src/lib/cloud.ts` to `http://localhost:10000` while developing locally. Do not commit secrets or paste API keys into source files.

Check the local backend with:

```powershell
Invoke-RestMethod http://localhost:10000/api/health
```

When finished, close the terminal or clear the temporary environment variable:

```powershell
Remove-Item Env:GROQ_API_KEY
```

## Environment variables

| Variable | Used by | Purpose |
|---|---|---|
| `GROQ_API_KEY` | Backend | Secret key used to authenticate with Groq Cloud. Required for AI requests. |
| `PORT` | Backend | Port for the HTTP server; defaults to `10000` if not supplied by the host. |
| `CORS_ORIGIN` | Backend | Optional comma-separated list of additional allowed origins. |

For the deployed Render service, configure `GROQ_API_KEY` in the Render service's environment settings. Never put this key in React code, GitHub Pages files, or a committed `.env` file.

The backend currently configures the model as `openai/gpt-oss-20b` in `server/index.js`.

## Build and test

```powershell
npm test
npm run build
npm run preview
```

- `npm test` runs the Vitest test suite.
- `npm run build` runs the TypeScript project build and creates the production frontend in `dist/`.
- `npm run preview` serves the built frontend locally for inspection.

A successful build does not by itself verify the deployed backend, Groq account limits, or WebXR support on a physical device. Test those separately when making changes that affect them.

## Project structure

```text
mindora-ai/
├── .github/
│   └── workflows/
│       └── deploy.yml       # GitHub Pages deployment workflow
├── docs/                    # Project and hackathon documentation
├── server/
│   └── index.js             # Express API and Groq integration
├── src/
│   ├── App.tsx              # Main application UI and workflow
│   ├── FutureUniverse.tsx   # Three.js future visualization
│   ├── lib/
│   │   ├── cloud.ts         # Frontend cloud API client
│   │   ├── decisions.ts     # Decision types, parsing/validation, and local data logic
│   │   └── ollama.ts        # Existing model-related types/helpers; check active call sites before changing
│   └── styles.css           # Application styling
├── dist/                    # Generated production build (do not edit manually)
├── package.json             # Dependencies and npm scripts
├── package-lock.json        # Locked dependency versions
├── README.md                # Project overview and setup
└── AGENTS.md                # Instructions for coding agents
```

## Decision history and data storage

Decision history is stored in the current browser profile's LocalStorage. It is not currently synchronized to a cloud database or automatically shared between browsers or devices.

Use the application's JSON export/import workflow to transfer a backup between browser profiles. Keep exported backups somewhere safe. Do not describe this feature as cloud history or cloud synchronization.

## Deployment

### Frontend — GitHub Pages

The repository includes `.github/workflows/deploy.yml`. The workflow builds and deploys the frontend when its configured trigger runs. The published application is:

https://ankita1625.github.io/mindora-ai/

### Backend — Render

The Express server is started with:

```bash
npm start
```

The deployed backend is:

https://mindora-ai-ldlz.onrender.com

Its health endpoint is:

https://mindora-ai-ldlz.onrender.com/api/health

Set `GROQ_API_KEY` in Render's environment settings. Keep the key private. The frontend and backend must agree on the API base URL, and the backend CORS allowlist must include the frontend origin.

## Troubleshooting

- **Cloud server cannot be reached:** check the Render service status and the health endpoint. A free service may need time to wake after inactivity.
- **Health endpoint reports `configured: false`:** check that `GROQ_API_KEY` is set in the Render environment and restart/redeploy the service if needed. Do not share the key.
- **AI request is rate-limited:** wait before retrying. The backend has its own request limit, and Groq may also enforce account/model usage limits.
- **CORS error:** confirm the frontend origin is present in `allowedOrigins` or the optional `CORS_ORIGIN` environment variable.
- **Malformed or incomplete analysis:** the frontend validates the returned structure. Retry the request and inspect backend logs if the issue persists; MINDORA should show an error rather than inventing a result.
- **3D scene issue:** verify browser graphics support and check the browser console. Keep the standard desktop experience usable.
- **AR/WebXR unavailable:** phone-based AR is planned and device/browser compatibility has not been established. Do not claim support on a device until it has been tested.

## Roadmap

| Capability | Status |
|---|---|
| AI decision analysis | Implemented |
| Three strategic paths | Implemented |
| Nine Futures Engine | Implemented |
| What-if Scenario Simulator | Implemented |
| Interactive 3D Future Universe | In progress — existing 3D experience is being improved |
| Phone-based AR | Planned — dependent on device/browser support |
| Collaborative decision making | Planned |
| Cloud decision history | Planned |
| Advanced analytics dashboard | Planned |
| Personalized AI insights | Planned |

## Project status and limitations

MINDORA is an evolving hackathon project. AI-generated scenarios are decision-support material, not professional advice or verified forecasts. Local history remains in the browser unless exported by the user. Cloud history, collaboration, advanced analytics, and phone-based AR are roadmap items rather than completed features.

## Credits and Acknowledgements

MINDORA AI was made possible with the help of the following tools, platforms, and technologies:

- **KeplerCrew:** Development-run coordination and GitHub repository workflow.
- **OpenAI Codex:** AI-assisted coding, debugging, feature implementation, and improvements.
- **Ollama:** Initial local AI model testing.
- **Groq:** Cloud AI inference through the Groq API using `openai/gpt-oss-20b`.
- **React and TypeScript:** Frontend application development.
- **Vite:** Frontend development server and production build.
- **Express.js and Node.js:** Backend API and server runtime.
- **Three.js:** Interactive 3D Future Universe.
- **Lucide React:** Interface icons.
- **Vitest:** Automated testing.
- **Render:** Backend hosting.
- **GitHub and GitHub Pages:** Source-code management and frontend hosting.
- **GitHub Actions:** Automated frontend deployment.

We acknowledge the developers and maintainers of these open-source technologies and the platforms that made this project possible.

## License

No license file is currently included in the repository. Add a license before describing the project as open source or granting reuse rights.
