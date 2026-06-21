# 🔀 Pipeline Editor

A **visual AI pipeline editor** built with React, ReactFlow, and FastAPI. Drag and drop nodes onto a canvas, connect them into workflows, and submit them to a backend that executes the pipeline and returns a full trace — including DAG cycle detection.

---

## ✨ Features

- **9 node types** — Input, Output, LLM, Text, Filter, Merge, Transform, Condition, API Call
- **Reusable BaseNode abstraction** — all nodes share a single declarative component
- **Dynamic Text node** — auto-resizes as you type; `{{variable}}` syntax auto-creates input handles
- **Pipeline execution engine** — backend topologically sorts and runs each node, returning per-node output
- **DAG detection** — iterative DFS with 3-color marking detects cycles instantly
- **Dark glassmorphism UI** — per-node accent colors, animated edges, frosted toolbar

---

## 📸 Screenshots

### Canvas — LLM Pipeline
![Canvas with Input → LLM → Output pipeline](screenshots/canvas-llm-pipeline.png)

### Execution Trace — LLM Response
![Pipeline analysis modal showing LLM execution trace](screenshots/execution-trace-llm.png)

### Text Node — Variable Handles
![Text node with {{name}} and {{age}} variables creating dynamic input handles](screenshots/text-node-variables.png)

### Execution Trace — Variable Substitution
![Execution trace showing text template rendered with real input values](screenshots/execution-trace-text-substitution.png)

### Merge + Text Nodes
![Merge node connected to Text node](screenshots/merge-text-nodes.png)

### Cycle Detection
![Pipeline analysis modal showing cycle detected — Not a DAG](screenshots/cycle-detection.png)

---

## 🗂 Project Structure

```
pipeline-editor/
├── frontend/               # React + ReactFlow app
│   └── src/
│       ├── nodes/
│       │   ├── BaseNode.js        ← Reusable node abstraction
│       │   ├── inputNode.js
│       │   ├── outputNode.js
│       │   ├── llmNode.js
│       │   ├── textNode.js        ← Dynamic resize + {{variable}} handles
│       │   ├── filterNode.js      ← New: conditional routing
│       │   ├── mergeNode.js       ← New: combine two inputs
│       │   ├── transformNode.js   ← New: string operations
│       │   ├── conditionNode.js   ← New: boolean branch
│       │   └── apiNode.js         ← New: HTTP request node
│       ├── ui.js                  ← ReactFlow canvas
│       ├── toolbar.js             ← Draggable node toolbar
│       ├── submit.js              ← Submit + execution results modal
│       ├── store.js               ← Zustand state management
│       └── index.css              ← Full design system
└── backend/
    └── main.py                    ← FastAPI + execution engine + DAG check
```

---

## 🚀 Getting Started

### Frontend
```bash
cd frontend
npm install
npm start
# Runs at http://localhost:3000
```

### Backend
```bash
cd backend
pip install fastapi uvicorn pydantic
uvicorn main:app --reload
# Runs at http://localhost:8000
```

---

## 🧠 How It Works

### Node Abstraction
All nodes are built on a single `BaseNode` component that accepts a declarative config:

```js
<BaseNode
  title="Filter"
  icon="🔍"
  accentColor="#f472b6"
  handles={[
    { type: 'target', position: Position.Left,  id: `${id}-data` },
    { type: 'source', position: Position.Right, id: `${id}-pass` },
    { type: 'source', position: Position.Right, id: `${id}-fail` },
  ]}
  fields={[
    { label: 'Condition', name: 'condition', type: 'select', ... },
  ]}
/>
```

### Text Node Variable Handles
Typing `{{varName}}` in the Text node automatically creates a new input handle on the left side, detected via regex on every keystroke:

```
"Hello {{name}}, you scored {{score}}"
                    ↓
   ●── name
   ●── score
```

### Pipeline Execution
The backend runs a topological sort (Kahn's algorithm) then executes each node in order, passing values between handles:

| Node | Execution |
|---|---|
| Input | Outputs its name as the value |
| Text | Substitutes `{{var}}` with incoming handle values |
| Filter | Routes to `pass` or `fail` based on condition |
| Transform | Applies string operation (uppercase, reverse, trim…) |
| Merge | Combines two inputs with a strategy |
| LLM | Simulated response (plug in your API key to go live) |
| Output | Receives and displays the final value |

### DAG Detection
Iterative DFS with 3-color marking — if a node is visited while already on the current path (gray), a back edge (cycle) is found:

```
White → unvisited
Gray  → on current path  ← hitting this = cycle
Black → fully processed
```

---

## 🛠 Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, ReactFlow 11, Zustand 4 |
| Styling | Vanilla CSS (glassmorphism, Inter + JetBrains Mono) |
| Backend | FastAPI, Pydantic, Python |
| State | Zustand (pinned to v4.5.7 to match ReactFlow internals) |
