export interface SampleChat {
  id: string;
  title: string;
  model: string;
  description: string;
  text: string;
}

export const SAMPLE_CONVERSATIONS: SampleChat[] = [
  {
    id: "react-analytics-dashboard",
    title: "Analytics Dashboard (React + Express)",
    model: "Production App Template",
    description: "Full-stack React 19, TypeScript, Express API, and Tailwind metric cards",
    text: `Here is the full source code structure for the Analytics Dashboard:

### File: package.json

\`\`\`json
{
  "name": "analytics-dashboard",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "lucide-react": "^0.546.0"
  },
  "devDependencies": {
    "typescript": "^5.8.0",
    "vite": "^6.2.0"
  }
}
\`\`\`

Path: src/types.ts

\`\`\`typescript
export interface MetricCardData {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
}
\`\`\`

File: src/components/MetricCard.tsx

\`\`\`tsx
import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { MetricCardData } from '../types';

export function MetricCard({ title, value, change, trend }: MetricCardData) {
  return (
    <div className="p-5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all">
      <div className="flex justify-between items-start mb-3">
        <span className="text-xs uppercase tracking-wider text-zinc-400 font-mono">{title}</span>
        <div className={\`p-1.5 rounded-lg \${trend === 'up' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}\`}>
          {trend === 'up' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
        </div>
      </div>
      <div className="text-2xl font-bold text-zinc-100 font-mono">{value}</div>
      <div className="text-xs text-zinc-400 mt-2 font-mono">
        <span className={trend === 'up' ? 'text-emerald-400' : 'text-rose-400'}>{change}</span> vs last month
      </div>
    </div>
  );
}
\`\`\`

File: src/App.tsx

\`\`\`tsx
import React from 'react';
import { MetricCard } from './components/MetricCard';

export default function App() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8 font-sans">
      <header className="mb-8 flex items-center justify-between border-b border-zinc-800 pb-6">
        <div>
          <h1 className="text-xl font-bold text-white font-mono">Analytics Engine</h1>
          <p className="text-xs text-zinc-400 mt-1">System status and live operational metrics</p>
        </div>
        <button className="px-4 py-2 bg-emerald-500 text-zinc-950 font-bold text-xs rounded-lg hover:bg-emerald-400 transition-colors">
          Export Metrics
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <MetricCard title="Total Revenue" value="$48,290" change="+14.2%" trend="up" />
        <MetricCard title="Active Users" value="12,840" change="+8.1%" trend="up" />
        <MetricCard title="Conversion Rate" value="3.42%" change="-0.4%" trend="down" />
        <MetricCard title="Uptime" value="99.98%" change="+0.02%" trend="up" />
      </div>
    </div>
  );
}
\`\`\`

File: README.md

\`\`\`markdown
# Analytics Dashboard

Clean React + TypeScript project architecture reconstructed using Chat2Project.
\`\`\`
`,
  },

  {
    id: "fastapi-microservice",
    title: "FastAPI Service (Python + Pydantic)",
    model: "Production Service Template",
    description: "Async Python FastAPI REST API with Pydantic model schemas",
    text: `Here is the complete FastAPI project structure:

### File: app/main.py
\`\`\`python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI(title="Task Service", version="1.0.0")

class Task(BaseModel):
    id: Optional[int] = None
    title: str
    completed: bool = False

db: List[Task] = [
    Task(id=1, title="Initialize Chat2Project core", completed=True),
    Task(id=2, title="Verify API endpoints", completed=False)
]

@app.get("/api/tasks", response_model=List[Task])
async def get_tasks():
    return db

@app.post("/api/tasks", response_model=Task)
async def create_task(task: Task):
    task.id = len(db) + 1
    db.append(task)
    return task
\`\`\`

### File: app/config.py
\`\`\`python
import os

class Config:
    PROJECT_NAME: str = "Task Microservice"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./tasks.db")

config = Config()
\`\`\`

### File: requirements.txt
\`\`\`text
fastapi>=0.110.0
uvicorn>=0.28.0
pydantic>=2.6.0
\`\`\`

### File: README.md
\`\`\`markdown
# Task Microservice

Python 3.11+ async REST API service built with FastAPI.
\`\`\`
`,
  },
];
