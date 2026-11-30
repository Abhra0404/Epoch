# Parallel Workflow

**PREREQUISITE TOPICS:** Sequential Workflow, LangGraph, Python Asyncio & Concurrency  
**LEARNING OUTCOMES:** Understand the Fan-Out / Fan-In architectural pattern, contrast Sectioning, Voting, and Sharding parallel topologies, implement concurrent branches in LangGraph using reducers, manage straggler nodes and timeouts with asyncio, and design conflict resolution synthesizers.

---

## Core Architecture: Fan-Out / Fan-In Pattern

While sequential workflows execute stages linearly, many complex cognitive tasks consist of subtasks that are **completely independent of each other**.

The **Parallel Workflow** implements the canonical **Fan-Out / Fan-In** distributed computing design pattern:
1. **Fan-Out (Scatter):** A central coordinator or dispatcher takes the initial input, decomposes it into $N$ independent sub-queries or perspectives, and dispatches them simultaneously to parallel execution workers.
2. **Execution:** All $N$ worker nodes run concurrently across separate asynchronous threads or distributed processes.
3. **Fan-In (Gather / Reduce):** Once all parallel branches finish, a centralized aggregator node collects the $N$ independent outputs, resolves any conflicting information, and synthesizes a single unified response.

```
                         /---> [ Worker 1: Security Audit    ] ---\
                        /                                          \
User Query ---> [ Fan-Out ] -> [ Worker 2: Performance Audit ] ---> [ Fan-In Synthesizer ] ---> Final Output
                        \                                          /
                         \---> [ Worker 3: Style & Standards ] ---/
```

### Theoretical Latency Advantage
Under a sequential pipeline of $N$ tasks each taking duration $T_i$, total latency is $T_{\text{seq}} = \sum_{i=1}^N T_i$.
Under an asynchronous parallel workflow:

$$T_{\text{parallel}} = \max\left(T_1, T_2, \dots, T_N\right) + T_{\text{synthesis}}$$

Parallel execution collapses wall-clock latency to the duration of the single slowest worker (the **straggler**) plus a negligible aggregation overhead.

---

## Parallel Execution Topologies

Depending on how tasks are partitioned, parallel workflows adopt one of three primary topologies:

```
1. Sectioning (Specialization):
   Query ---> [ Expert A: Tax Law ] + [ Expert B: Corporate Law ] + [ Expert C: IP Law ]

2. Voting (Self-Consistency / Redundancy):
   Query ---> [ Model Prompt (Seed 1) ] + [ Model (Seed 2) ] + [ Model (Seed 3) ] ---> Majority Vote

3. Sharding (Data Parallelism / Map-Reduce):
   1000-page Doc ---> [ Chunk 1-250 ] + [ Chunk 251-500 ] + [ Chunk 501-750 ] + [ Chunk 751-1000 ]
```

### 1. Sectioning (Multi-Perspective Analysis)
The query is analyzed concurrently from fundamentally different cognitive angles or domain expertises. For example, in competitive intelligence, Worker 1 analyzes financial filings, Worker 2 scrapes product pricing, and Worker 3 evaluates customer sentiment on social channels.

### 2. Voting & Consensus (Ensemble Verification)
The exact same prompt is dispatched to multiple models (or the same model sampled at temperature $\tau > 0$) to generate independent candidate solutions. A synthesizer compares all answers, detects discrepancies, and selects the consensus output.

### 3. Sharding (Map-Reduce over Large Contexts)
When an input corpus exceeds practical context windows or attention efficiency limits (e.g., analyzing 50 PDF research papers), the dataset is split into shards. Parallel workers summarize each shard simultaneously, and a reducer combines the intermediate summaries.

---

## Implementing Parallel Execution in LangGraph

LangGraph natively supports parallel branch execution. If a node has multiple outgoing edges leading to different nodes, LangGraph executes those destination nodes **concurrently during the same super-step**.

```python
from typing import TypedDict, Annotated, List
import operator
from langgraph.graph import StateGraph, START, END

# State Schema with Reducer
class AuditState(TypedDict):
    code: str
    # 'operator.add' acts as a list concatenation reducer:
    # updates from parallel branches append cleanly into 'findings'
    findings: Annotated[List[str], operator.add]
    final_report: str

# 1. Parallel Worker Nodes
def audit_security(state: AuditState) -> dict:
    # Evaluates SQL injection, buffer overflows, auth vulnerabilities
    res = model.invoke(f"Audit security for:\n{state['code']}")
    return {"findings": [f"SECURITY AUDIT:\n{res.content}"]}

def audit_performance(state: AuditState) -> dict:
    # Evaluates algorithmic complexity, memory leaks, I/O bottlenecks
    res = model.invoke(f"Audit performance for:\n{state['code']}")
    return {"findings": [f"PERFORMANCE AUDIT:\n{res.content}"]}

def audit_style(state: AuditState) -> dict:
    # Evaluates PEP8, readability, documentation coverage
    res = model.invoke(f"Audit code style for:\n{state['code']}")
    return {"findings": [f"STYLE AUDIT:\n{res.content}"]}

# 2. Fan-In Synthesizer Node
def synthesize_report(state: AuditState) -> dict:
    all_findings = "\n\n".join(state["findings"])
    summary = model.invoke(
        f"Consolidate these code audit findings into an executive report:\n{all_findings}"
    )
    return {"final_report": summary.content}

# 3. Graph Assembly
builder = StateGraph(AuditState)
builder.add_node("security_node", audit_security)
builder.add_node("performance_node", audit_performance)
builder.add_node("style_node", audit_style)
builder.add_node("synthesizer", synthesize_report)

# Fan-Out: START dispatches to all three nodes simultaneously
builder.add_edge(START, "security_node")
builder.add_edge(START, "performance_node")
builder.add_edge(START, "style_node")

# Fan-In: All three nodes point to the synthesizer
builder.add_edge("security_node", "synthesizer")
builder.add_edge("performance_node", "synthesizer")
builder.add_edge("style_node", "synthesizer")

builder.add_edge("synthesizer", END)
app = builder.compile()
```

---

## State Aggregation & Conflict Resolution

When parallel workers produce conflicting information (e.g., Worker 1 recommends a database schema change, while Worker 2 notes that the same change breaks backwards compatibility), the Fan-In node must implement an explicit **Conflict Resolution Strategy**:

```
Parallel Outputs ---> [ Synthesizer Prompt ]
Prompt:
"You are a lead architect. Below are findings from 3 specialized review teams.
Resolve any contradictory advice, prioritize critical security issues over cosmetic
style suggestions, and produce a unified action plan."
```

### Common Aggregation Strategies:
1. **Hierarchical Precedence:** Give explicit authority to specific domains (e.g., Security findings strictly override Performance optimizations).
2. **Confidence-Weighted Averaging:** Each worker outputs a numerical confidence score alongside its findings; the aggregator weights claims by confidence.
3. **Structured Union:** For non-conflicting tasks, merge the JSON outputs into a combined schema.

---

## Straggler Mitigation & Timeout Policies

In distributed and multi-branch systems, if 9 out of 10 parallel workers complete in 2 seconds, but 1 worker hangs for 45 seconds on an external API, the entire workflow is delayed.

### Asynchronous Timeout Implementation
```python
import asyncio

async def run_with_timeout(worker_tasks, timeout_seconds=10.0):
    # Execute workers concurrently with an explicit deadline
    done, pending = await asyncio.wait(
        worker_tasks,
        timeout=timeout_seconds,
        return_when=asyncio.ALL_COMPLETED
    )
    
    results = []
    for task in done:
        try:
            results.append(task.result())
        except Exception as e:
            results.append(f"Worker failed: {str(e)}")
            
    # Cancel remaining stragglers to free GPU/server resources
    for task in pending:
        task.cancel()
        results.append("Worker timed out and was omitted from synthesis.")
        
    return results
```

Graceful degradation ensures that the aggregator synthesizes the best possible answer from the $90\%$ of workers that succeeded, rather than failing the entire request.
