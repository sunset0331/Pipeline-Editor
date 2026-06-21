from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any, Dict, List, Optional
from collections import deque
import re, json

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PipelineRequest(BaseModel):
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]


# ─── DAG check ────────────────────────────────────────────────────────────────

def is_dag(nodes, edges) -> bool:
    adj = {n["id"]: [] for n in nodes}
    for edge in edges:
        if edge["source"] in adj:
            adj[edge["source"]].append(edge["target"])
    color = {nid: 0 for nid in adj}

    def dfs(start):
        stack = [(start, iter(adj.get(start, [])))]
        color[start] = 1
        while stack:
            node, children = stack[-1]
            try:
                child = next(children)
                if color.get(child) == 1:
                    return True
                if color.get(child) == 0:
                    color[child] = 1
                    stack.append((child, iter(adj.get(child, []))))
            except StopIteration:
                color[node] = 2
                stack.pop()
        return False

    return not any(dfs(n) for n in adj if color[n] == 0)


# ─── Execution engine ─────────────────────────────────────────────────────────

def execute_pipeline(nodes: List[Dict], edges: List[Dict]) -> Dict[str, Any]:
    node_map = {n["id"]: n for n in nodes}

    # Build edge maps
    # incoming: (target_id, target_handle) → (source_id, source_handle)
    # outgoing: (source_id, source_handle) → [(target_id, target_handle)]
    incoming: Dict = {}
    for edge in edges:
        src = (edge["source"], edge.get("sourceHandle", ""))
        tgt = (edge["target"], edge.get("targetHandle", ""))
        incoming[tgt] = src

    # Topological sort (Kahn's algorithm)
    in_degree = {n["id"]: 0 for n in nodes}
    adj: Dict[str, List[str]] = {n["id"]: [] for n in nodes}
    for edge in edges:
        if edge["source"] in adj:
            adj[edge["source"]].append(edge["target"])
            in_degree[edge["target"]] = in_degree.get(edge["target"], 0) + 1

    queue = deque(nid for nid, deg in in_degree.items() if deg == 0)
    topo_order = []
    while queue:
        nid = queue.popleft()
        topo_order.append(nid)
        for neighbor in adj.get(nid, []):
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    # Storage: resolved handle → value
    handle_values: Dict[tuple, Any] = {}
    node_results: Dict[str, Dict] = {}

    def resolve_handle(node_id: str, suffix: str) -> Any:
        """Get the value delivered to a target handle."""
        target_key = (node_id, f"{node_id}-{suffix}")
        src = incoming.get(target_key)
        if src:
            return handle_values.get(src)
        return None

    def resolve_any_input(node_id: str) -> Any:
        """Return the first non-None value coming into this node."""
        for (tgt_id, tgt_handle), src in incoming.items():
            if tgt_id == node_id:
                val = handle_values.get(src)
                if val is not None:
                    return val
        return None

    for node_id in topo_order:
        if node_id not in node_map:
            continue
        node = node_map[node_id]
        ntype = node.get("type", "")
        data = node.get("data", {})

        # ── Input node ──────────────────────────────────────────────────────
        if ntype == "customInput":
            name = data.get("inputName") or "input"
            val = name          # output the name as the actual value (no brackets)
            handle_values[(node_id, f"{node_id}-value")] = val
            node_results[node_id] = {
                "type": "Input", "label": name, "output": val
            }

        # ── Text node ───────────────────────────────────────────────────────
        elif ntype == "text":
            text = data.get("text", "")
            vars_found = re.findall(r"\{\{\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\}\}", text)
            for var in vars_found:
                val = resolve_handle(node_id, var)
                replacement = str(val) if val is not None else f"[{var}]"
                text = re.sub(r"\{\{\s*" + var + r"\s*\}\}", replacement, text)
            handle_values[(node_id, f"{node_id}-output")] = text
            node_results[node_id] = {"type": "Text", "output": text}

        # ── Filter node ─────────────────────────────────────────────────────
        elif ntype == "filter":
            input_val = resolve_handle(node_id, "data") or resolve_any_input(node_id)
            condition = data.get("condition", "equals")
            compare_to = data.get("value", "")
            val_str = str(input_val) if input_val is not None else ""

            passed = False
            if condition == "equals":
                passed = val_str == compare_to
            elif condition == "not equals":
                passed = val_str != compare_to
            elif condition == "contains":
                passed = compare_to in val_str
            elif condition == "greater than":
                try:
                    passed = float(val_str) > float(compare_to)
                except Exception:
                    passed = False
            elif condition == "less than":
                try:
                    passed = float(val_str) < float(compare_to)
                except Exception:
                    passed = False

            handle_values[(node_id, f"{node_id}-pass")] = input_val if passed else None
            handle_values[(node_id, f"{node_id}-fail")] = None if passed else input_val
            node_results[node_id] = {
                "type": "Filter",
                "input": input_val,
                "condition": f'"{val_str}" {condition} "{compare_to}"',
                "result": "✅ PASS" if passed else "❌ FAIL",
                "routed_to": "pass" if passed else "fail",
            }

        # ── Transform node ──────────────────────────────────────────────────
        elif ntype == "transform":
            input_val = resolve_handle(node_id, "input") or resolve_any_input(node_id)
            operation = data.get("transform", "uppercase")
            val_str = str(input_val) if input_val is not None else ""

            ops = {
                "uppercase": lambda s: s.upper(),
                "lowercase": lambda s: s.lower(),
                "trim":      lambda s: s.strip(),
                "reverse":   lambda s: s[::-1],
                "stringify": lambda s: json.dumps(s),
            }
            out = ops.get(operation, lambda s: s)(val_str)
            handle_values[(node_id, f"{node_id}-output")] = out
            node_results[node_id] = {
                "type": "Transform", "operation": operation,
                "input": input_val, "output": out
            }

        # ── Merge node ──────────────────────────────────────────────────────
        elif ntype == "merge":
            a = resolve_handle(node_id, "a")
            b = resolve_handle(node_id, "b")
            strategy = data.get("strategy", "concat")

            if strategy == "concat":
                out = str(a or "") + str(b or "")
            elif strategy == "sum":
                try:
                    out = float(str(a or 0)) + float(str(b or 0))
                except Exception:
                    out = str(a or "") + str(b or "")
            elif strategy == "override":
                out = b if b is not None else a
            elif strategy == "zip":
                out = list(zip(str(a or ""), str(b or "")))
            else:
                out = str(a or "") + str(b or "")

            handle_values[(node_id, f"{node_id}-merged")] = out
            node_results[node_id] = {
                "type": "Merge", "strategy": strategy,
                "input_a": a, "input_b": b, "output": out
            }

        # ── Condition node ──────────────────────────────────────────────────
        elif ntype == "condition":
            input_val = resolve_handle(node_id, "input") or resolve_any_input(node_id)
            expr = data.get("condition", "")
            # Simple truthiness check (safe — no eval)
            result = bool(input_val) and bool(expr)
            handle_values[(node_id, f"{node_id}-true")]  = input_val if result else None
            handle_values[(node_id, f"{node_id}-false")] = None if result else input_val
            node_results[node_id] = {
                "type": "Condition", "expression": expr,
                "input": input_val,
                "result": "✅ TRUE" if result else "❌ FALSE",
            }

        # ── Output node ─────────────────────────────────────────────────────
        elif ntype == "customOutput":
            received = resolve_handle(node_id, "value") or resolve_any_input(node_id)
            name = data.get("outputName") or "output"
            node_results[node_id] = {
                "type": "Output", "label": name,
                "value": received if received is not None else "(nothing received)",
            }

        # ── LLM node (simulated) ────────────────────────────────────────────
        elif ntype == "llm":
            prompt = resolve_handle(node_id, "prompt") or resolve_any_input(node_id) or ""
            system = resolve_handle(node_id, "system") or ""
            out = f"[LLM simulated response to: \"{str(prompt)[:60]}\"]"
            handle_values[(node_id, f"{node_id}-response")] = out
            node_results[node_id] = {
                "type": "LLM", "system_prompt": system,
                "user_prompt": prompt, "response": out
            }

        # ── API node (simulated) ────────────────────────────────────────────
        elif ntype == "api":
            method = data.get("method", "GET")
            url    = data.get("url", "")
            body   = resolve_handle(node_id, "body")
            out    = f"[{method} {url} → 200 OK (simulated)]"
            handle_values[(node_id, f"{node_id}-response")] = out
            node_results[node_id] = {
                "type": "API Call", "method": method,
                "url": url, "body": body, "response": out
            }

    return node_results


# ─── Endpoint ─────────────────────────────────────────────────────────────────

@app.post('/pipelines/parse')
def parse_pipeline(pipeline: PipelineRequest):
    nodes = pipeline.nodes
    edges = pipeline.edges

    dag = is_dag(nodes, edges)
    execution = {}
    if dag:
        try:
            execution = execute_pipeline(nodes, edges)
        except Exception as e:
            execution = {"error": str(e)}

    return {
        "num_nodes": len(nodes),
        "num_edges": len(edges),
        "is_dag":    dag,
        "execution": execution,
    }
