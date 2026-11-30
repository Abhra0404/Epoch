# Parallel Workflow

**PREREQUISITE TOPICS:** Sequential Workflow  
**LEARNING OUTCOMES:** Understand what a parallel workflow (fan-out and fan-in) is, how running tasks concurrently saves massive time, and how to combine multiple parallel AI outputs.

---

## What is a Parallel Workflow?

In a sequential workflow, step 2 must wait for step 1 to finish.
But what if you have three independent tasks that don't depend on each other? Running them one-by-one wastes valuable time!

A **Parallel Workflow** runs multiple tasks **at the exact same time**:
```
                  ┌──> [ Worker A: Check Grammar ] ──────┐
                  │                                      │
[ User Article ] ─┼──> [ Worker B: Fact-Check Dates ] ───┼──> [ Synthesizer: Combine Feedback ]
                  │                                      │
                  └──> [ Worker C: Check SEO Keywords ] ─┘
```

This pattern is often called **Fan-Out / Fan-In**:
- **Fan-Out:** Take one input and split it across multiple parallel workers.
- **Fan-In (Aggregator):** Collect all worker answers and combine them into a final result.

---

## Why Use Parallel Workflows?

1. **Speed (Latency Reduction):**
   - If Worker A takes 3 seconds, Worker B takes 3 seconds, and Worker C takes 3 seconds:
   - Running them sequentially takes **9 seconds**.
   - Running them in parallel takes only **3 seconds total**!
2. **Diverse Perspectives (Committee of Experts):**
   - You can ask 3 different models (or the same model with 3 different personas) to evaluate a business proposal, then synthesize the consensus.
3. **Guardrails & Safety:**
   - Run a toxicity check and a privacy check concurrently alongside generating the answer.

---

## Building a Parallel Workflow in LangGraph

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class ReviewState(TypedDict):
    code_snippet: str
    security_feedback: str
    performance_feedback: str
    summary_report: str

# Parallel Worker 1
def check_security(state: ReviewState):
    return {"security_feedback": "Security: No SQL injection or secret leaks detected."}

# Parallel Worker 2
def check_performance(state: ReviewState):
    return {"performance_feedback": "Performance: Consider using a hash map to avoid O(n^2) loop."}

# Fan-In Aggregator
def combine_report(state: ReviewState):
    report = (
        f"=== Code Review Report ===\n"
        f"- {state['security_feedback']}\n"
        f"- {state['performance_feedback']}"
    )
    return {"summary_report": report}

# Build Graph
builder = StateGraph(ReviewState)
builder.add_node("security", check_security)
builder.add_node("perf", check_performance)
builder.add_node("aggregator", combine_report)

# Fan-Out from START to both workers
builder.add_edge(START, "security")
builder.add_edge(START, "perf")

# Fan-In from both workers to aggregator
builder.add_edge("security", "aggregator")
builder.add_edge("perf", "aggregator")
builder.add_edge("aggregator", END)

app = builder.compile()
res = app.invoke({"code_snippet": "def find_user(): ..."})
print(res["summary_report"])
```

---

## Key Takeaways for Beginners

- **Parallel workflows** run independent tasks concurrently to save time.
- Uses the **Fan-Out** (split work) and **Fan-In** (combine results) pattern.
- Ideal for multi-aspect reviews, competitive model voting, and concurrent data gathering.
