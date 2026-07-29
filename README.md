# Chat2Project 🚀

> **Convert raw AI chat output into complete, runnable software project folders instantly.**
> *Works 100% locally in your browser with offline regex parsing, plus multi-model AI deep reconstruction (Gemini, ChatGPT, Groq, Claude, DeepSeek, OpenRouter).*

[![Vercel Deployment](https://img.shields.io/badge/Vercel-Deployed-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://chat2-project.vercel.app/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Security Guard](https://img.shields.io/badge/Security-Rate_Limited_%26_DDoS_Guard-10B981?style=for-the-badge&logo=shield&logoColor=white)](#security--protection-features)
[![License](https://img.shields.io/badge/License-MIT-emerald?style=for-the-badge)](LICENSE)

---

## 🌟 Key Features
Deployed version :- https://chat2-project.vercel.app/
- ⚡ **100% Local Client Parsing (No API Key Required)**: Runs entirely inside your browser using a multi-pass regex & AST path inference engine. Fast, private, zero cost.
- 🤖 **Multi-Model AI Deep Reconstruction**: When chat outputs are truncated, messy, or extra large, optionally trigger AI Deep Parsing with your choice of model provider:
  - **Google Gemini** (*Gemini 3.6 Flash / 2.5 Flash*)
  - **OpenAI / ChatGPT** (*GPT-4o / GPT-4o-mini*)
  - **Groq** (*Llama 3.3 70B Ultra-Fast*)
  - **Anthropic Claude** (*Claude 3.5 Sonnet*)
  - **DeepSeek** (*DeepSeek V3 / R1*)
  - **OpenRouter** (*Unified multi-LLM router*)
- 📂 **Interactive File Tree & Monaco Code Editor**: Visual folder tree hierarchy, syntax highlighting, line numbers, and file search.
- ⚡ **Visual Live Sandbox Preview**: Renders HTML/CSS/JS, React JSX components, Markdown, and Python scripts safely with live error diagnostics.
- 🔄 **Smart Diff & Version Merge Tool**: Paste new chat responses to perform a side-by-side git-like visual diff and selective line-by-line merging.
- 📦 **One-Click IDE Exports**: Export as clean `.zip` archives, local folder directories (FileSystem API), VS Code protocol (`vscode://`), Cursor, or Windsurf.
- 🛡️ **Enterprise Security Guards**: In-memory rate limiting, 5MB payload size caps to prevent buffer overflow DDoS, SQL/XSS sanitization, and strict HTTP security response headers.

---

## 🏗️ Architecture & 3-Layer Parsing Engine

Chat2Project uses a resilient 3-layer parsing fallback pipeline:

```
                  ┌─────────────────────────────────────────┐
                  │       Raw AI Chat Text Input            │
                  └────────────────────┬────────────────────┘
                                       │
                                       ▼
                  ┌─────────────────────────────────────────┐
                  │    Layer 1: Local Regex Parser          │
                  │  (100% Browser Client-Side / Offline)   │
                  └────────────────────┬────────────────────┘
                                       │
                          High Confidence / Files Found?
                                 ├── YES ──► Output Project Tree
                                 │
                                NO
                                 ▼
                  ┌─────────────────────────────────────────┐
                  │    Layer 2: Local AST Path Inferrer     │
                  │   (Infers package.json & file paths)    │
                  └────────────────────┬────────────────────┘
                                       │
                          High Confidence / Files Found?
                                 ├── YES ──► Output Project Tree
                                 │
                                NO / User Requested AI
                                 ▼
                  ┌─────────────────────────────────────────┐
                  │   Layer 3: Multi-Model AI Parser API    │
                  │ (Gemini, ChatGPT, Groq, Claude, DeepSeek)│
                  └─────────────────────────────────────────┘
```

---

## 🛡️ Security & Protection Features

Chat2Project is built with privacy-first principles—no mandatory user logins, database credentials, or tracking.

### 1. In-Memory Rate Limiting
- **Limit**: Max 15 AI parse requests per minute per client IP address.
- Prevents API spam, bot crawling, and runaway model costs.

### 2. DDoS & Memory Bomb Protection
- **Payload Guard**: Strict **5MB request body size cap** enforced at the API gateway layer (`413 Payload Too Large`).
- Prevents buffer overflow attacks and server memory exhaustion.

### 3. SQL Injection & XSS Sanitization
- Input sanitization strips malicious executable scripts, null byte sequences (`\0`), and SQL injection patterns before sending payloads to AI models or client state.

### 4. HTTP Security Headers
All API responses automatically set Helmet-compliant security headers:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`

---

## 🚀 Quick Start & Local Setup

### Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm** or **pnpm** or **yarn**

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/Chat2Project.git
cd Chat2Project
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration (Optional)
Copy `.env.example` to `.env` and set your preferred AI API keys (if you wish to use server-side fallback keys):

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="your_gemini_api_key_here"
OPENAI_API_KEY="your_openai_api_key_here"
GROQ_API_KEY="your_groq_api_key_here"
ANTHROPIC_API_KEY="your_anthropic_api_key_here"
DEEPSEEK_API_KEY="your_deepseek_api_key_here"
OPENROUTER_API_KEY="your_openrouter_api_key_here"
```

> *Note: Users can also enter custom API keys directly inside the Settings UI, stored safely in their browser local storage.*

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🌐 Deploying to Vercel

This project includes built-in `vercel.json` configuration and Vercel Serverless Functions in `/api`.

### Option A: One-Click Vercel Deploy via CLI
```bash
npm i -g vercel
vercel
```

### Option B: Deploy via GitHub & Vercel Dashboard
1. Push this repository to GitHub.
2. Go to [Vercel.com](https://vercel.com) and click **Add New Project**.
3. Select your GitHub repository.
4. Set Environment Variables (`GEMINI_API_KEY`, `OPENAI_API_KEY`, `GROQ_API_KEY`, etc.).
5. Click **Deploy**! Vercel automatically detects Vite and builds the serverless `/api` routes.

---

## 🐳 Deploying with Docker / Cloud Run

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run container:
```bash
docker build -t chat2project .
docker run -p 3000:3000 -e GEMINI_API_KEY="your_key" chat2project
```

---

## 🛠️ Supported LLM Inputs

Chat2Project handles Markdown outputs from:
- **ChatGPT** (GPT-4o, O1, O3-mini)
- **Claude** (Claude 3.5 Sonnet, Claude 3 Opus)
- **Gemini** (Gemini 2.5 Flash, Gemini 1.5 Pro)
- **DeepSeek** (DeepSeek V3, DeepSeek R1)
- **Groq** (Llama 3.3, Mixtral)
- **Qwen** & **OpenRouter**

---

## 📄 License

MIT License © 2026 Chat2Project Contributors.
