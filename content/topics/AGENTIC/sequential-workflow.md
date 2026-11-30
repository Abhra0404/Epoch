# Sequential Workflow

**PREREQUISITE TOPICS:** Intro to GenAI, Prompt Engineering, LangChain Framework, LangGraph  
**LEARNING OUTCOMES:** Analyze the architecture of sequential agent workflows, implement state transformation pipelines using LCEL and LangGraph, design validation gates between consecutive stages, implement exponential backoff retry policies, and evaluate latency trade-offs governed by Amdahl's Law.

---

## Architecture of Sequential Workflows

The **Sequential Workflow** (or Linear Pipeline Pattern) is the most foundational deterministic control pattern in AI engineering. In a sequential workflow, a complex, multi-stage task is decomposed into an ordered series of discrete processing steps:

$$\mathbf{x}_0 \xrightarrow{\text{Step 1}} \mathbf{x}_1 \xrightarrow{\text{Step 2}} \mathbf{x}_2 \xrightarrow{\text{Step 3}} \dots \xrightarrow{\text{Step } K} \mathbf{y}$$

The output of stage $k$ serves as the direct contextual input to stage $k+1$. 

```
+------------+       +------------+       +------------+       +------------+
|   Input    | ----> |  Stage 1:  | ----> |  Stage 2:  | ----> |  Stage 3:  | ----> Final Output
| User Query |       | Researcher |       |  Drafter   |       |  Reviewer  |
+------------+       +------------+       +------------+       +------------+
```

### Why Sequential Decomposition is Necessary
Attempting to solve an intricate objective in a single monolithic prompt (*"Research competitors, extract key metrics, compare profit margins, write an executive brief, and format into HTML"*) results in degraded output:
- **Attention Dilution:** The model cannot dedicate sufficient attention heads to all constraints simultaneously.
- **Context Window Pollution:** Intermediate reasoning steps clutter the token space.
- **Lack of Verification:** An error in early calculation cascades invisibly into the final text without any intermediate checkpoint to catch it.

Sequential workflows break complex tasks into specialized, modular stages with distinct prompts, independent schemas, and dedicated validation checks.

---

## Design Patterns & State Passing

Managing data flow between stages is implemented via two primary architectural patterns:

```
Pattern A: Pure Functional Pipeline (Transformation)
Input Dict ---> [ Node 1 ] ---> Intermediate Dict ---> [ Node 2 ] ---> Output Dict

Pattern B: Accumulated State Machine (Enrichment)
Shared State: { query: "...", outline: None, draft: None, review: None }
Node 1 writes outline ---> State.outline updated
Node 2 writes draft   ---> State.draft updated (has access to query + outline)
```

### 1. Functional Transformation Pipeline
Each step consumes the output of the previous step, transforms it, and passes only the transformed payload forward. Ideal for text processing pipelines (e.g., Translate $\to$ Summarize $\to$ Sentiment Tag).

### 2. Accumulated State Machine (Recommended for Agentic Systems)
A centralized state object accumulates data as it passes through each consecutive node. Downstream steps maintain access not only to the immediate predecessor's output, but to all original inputs and intermediate artifacts.

---

## Implementation: LCEL vs. LangGraph

### 1. LCEL Implementation (Functional Chaining)
```python
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_openai import ChatOpenAI

model = ChatOpenAI(model="gpt-4o")
parser = StrOutputParser()

# Stage 1: Generate Outline
prompt_outline = ChatPromptTemplate.from_template("Generate a 3-point outline for: {topic}")
chain_outline = prompt_outline | model | parser

# Stage 2: Write Article based on Outline
prompt_draft = ChatPromptTemplate.from_template("Write an article based on this outline:\n{outline}")
chain_draft = prompt_draft | model | parser

# Sequential composition
sequential_pipeline = (
    {"outline": chain_outline}
    | chain_draft
)
```

### 2. LangGraph Implementation (Explicit Linear Graph)
LangGraph provides superior production reliability for sequential pipelines by introducing explicit nodes, state validation, and checkpointer persistence:

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class ResearchState(TypedDict):
    topic: str
    outline: str
    draft: str
    critique: str

def generate_outline(state: ResearchState) -> dict:
    res = model.invoke(f"Create outline for: {state['topic']}")
    return {"outline": res.content}

def generate_draft(state: ResearchState) -> dict:
    res = model.invoke(f"Write draft for outline:\n{state['outline']}")
    return {"draft": res.content}

def review_draft(state: ResearchState) -> dict:
    res = model.invoke(f"Review and polish this draft:\n{state['draft']}")
    return {"critique": res.content}

# Linear Graph Assembly
workflow = StateGraph(ResearchState)
workflow.add_node("outline_step", generate_outline)
workflow.add_node("draft_step", generate_draft)
workflow.add_node("review_step", review_draft)

workflow.add_edge(START, "outline_step")
workflow.add_edge("outline_step", "draft_step")
workflow.add_edge("draft_step", "review_step")
workflow.add_edge("review_step", END)

app = workflow.compile()
```

---

## Validation Gates & Retry Policies

In production, sequential pipelines must never allow corrupted, empty, or schema-violating outputs from step $k$ to propagate into step $k+1$.

```
Node k Execution ---> [ Validation Gate ] ---> Valid? ---> Yes ---> Proceed to Node k+1
                             ^                     |
                             |                     v [No]
                             +---------------- Retry with Backoff (max_attempts=3)
```

### Robust Retry with Tenacity
Network timeouts or temporary model rate limits are handled using **Exponential Backoff with Jitter**:

```python
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type

@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=10),
    retry=retry_if_exception_type(Exception)
)
def reliable_node_call(state: ResearchState):
    # If the LLM call times out or throws an exception, tenacity retries
    return generate_draft(state)
```

---

## Real-World Use Case: Automated Research Report Generator

A production financial analysis system implements a 4-stage sequential workflow:

1. **Step 1 — Document Ingestion & Fact Extraction:**
   - Input: Raw SEC 10-K quarterly filing.
   - Output: Structured JSON containing balance sheet metrics, revenue growth, and debt ratios.
2. **Step 2 — Financial Trend Analysis:**
   - Input: Metrics JSON from Step 1.
   - Output: Comparative variance analysis against previous quarter baselines.
3. **Step 3 — Narrative Drafting:**
   - Input: Variance analysis from Step 2.
   - Output: Human-readable executive summary covering risks and opportunities.
4. **Step 4 — Compliance & Tone Audit:**
   - Input: Draft from Step 3.
   - Output: Final reviewed markdown report, verifying all figures match Step 1 facts.

---

## Performance, Latency & Amdahl's Law

The primary engineering trade-off of sequential workflows is **cumulative latency**.

If a workflow consists of $K$ sequential LLM calls, each taking time $T_i$:
$$T_{\text{total}} = \sum_{i=1}^{K} T_i$$

For a 4-step sequential pipeline where each LLM call takes an average of $3$ seconds, the end-user waits a minimum of $12$ seconds before receiving the first token of the final response.

### Optimization Strategies:
1. **Model Tiering:** Use small, ultra-fast models (e.g., GPT-4o-mini, Claude 3.5 Haiku) for early extraction and structuring stages, reserving large frontier models (e.g., GPT-4o, Claude 3.5 Sonnet) only for the final synthesis step.
2. **Streaming Intermediate Progress:** Stream state updates to the UI so users see progress (*"Step 1 complete... Generating draft..."*) rather than staring at a static loading spinner.
3. **Transitioning to Parallelism:** If any stages in the sequence do not strictly depend on the output of their immediate predecessor, they should be extracted and executed concurrently in a **Parallel Workflow**.
