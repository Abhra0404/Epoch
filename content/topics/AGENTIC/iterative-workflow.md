# Iterative Workflow

**PREREQUISITE TOPICS:** Sequential Workflow, Conditional Workflow, LangGraph, Tool Calling & Function Calling  
**LEARNING OUTCOMES:** Understand the Evaluator-Optimizer feedback loop, contrast binary evaluation with rubric-based critique, implement cyclical StateGraphs in LangGraph, enforce termination conditions and circuit breakers to prevent infinite loops, and apply self-healing patterns for autonomous code generation.

---

## Core Architecture: The Evaluator-Optimizer Pattern

In single-pass generation (such as a standard prompt or sequential pipeline), a foundation model outputs its best initial attempt. If the output contains syntax errors, logical oversights, or missed constraints, the user receives flawed output.

The **Iterative Workflow** (or **Evaluator-Optimizer Pattern**) introduces a closed-loop feedback mechanism:
1. **Generator (Optimizer):** Produces a candidate solution based on the user prompt and any existing feedback.
2. **Evaluator (Critic):** An independent evaluation node (which can be a secondary LLM, an automated test runner, a deterministic linter, or a compiler) assesses the candidate against strict rubrics.
3. **Decision Edge:** 
   - If the candidate meets all acceptance criteria, execution terminates and the result is returned.
   - If defects are found, the evaluator generates actionable critique, appends it to the shared state, and routes execution back to the Generator for another refinement cycle.

```
                           +-------------------+
                           |    User Input     |
                           +---------+---------+
                                     |
                                     v
                           +-------------------+
                    +----> |  Generator Node   |
                    |      |  (Drafts Solution)|
                    |      +---------+---------+
                    |                |
   Actionable       |                v
   Critique &       |      +-------------------+
   Tracebacks       +----- |  Evaluator Node   |
                           |  (Tests & Grades) |
                           +---------+---------+
                                     |
                                     v
                           +-------------------+
                           |  Conditional Edge |
                           |  (Passed Quality?)|
                           +---------+---------+
                                     |
                               [Yes] v [or Max Iterations Reached]
                           +-------------------+
                           |      __end__      |
                           +-------------------+
```

---

## Feedback Formats: Binary vs. Rubric-Based Critique

The efficacy of an iterative loop depends directly on the quality and specificity of the feedback fed back to the generator:

```
1. Binary Feedback (Low Efficiency - Blind Guessing):
   "Test Failed. Try again."
   (Model has to guess what went wrong, leading to repeated mistakes).

2. Compiler / Sandbox Tracebacks (High Determinism):
   "AssertionError: Expected fibonacci(5) == 5, but got 8 at line 14."
   (Model immediately identifies the exact variable and logic error).

3. Rubric-Based Multi-Dimensional Critique (High Qualitative Nuance):
   {
     "passed": false,
     "scores": { "factual_accuracy": 5, "tone": 2, "clarity": 4 },
     "actionable_feedback": "Tone is overly casual. Replace colloquialisms with formal business prose."
   }
```

Actionable, localized critique accelerates convergence, reducing the average number of iterations required to meet acceptance thresholds.

---

## Termination Conditions & Preventing Infinite Loops

A cyclical graph without strict termination boundaries can enter an **infinite execution loop**:
- The Generator makes a change that breaks constraint A while fixing constraint B.
- In the next iteration, it fixes constraint A and breaks constraint B again.
- The system endlessly burns API tokens, generating massive cloud bills and hanging user sessions.

### Mandatory Termination Guards:
1. **Hard Iteration Cap (`max_iterations`):** A strict counter (typically $3-5$ iterations) tracked in the state. If `iteration_count >= max_iterations`, the loop is forcibly broken regardless of the evaluator's score, and the best available candidate is returned.
2. **Convergence Delta Check:** If the evaluation score does not improve over consecutive iterations ($\Delta \le \epsilon$), terminate early.
3. **Monotonic Cost Budgeting:** Track cumulative token consumption; abort if token spend exceeds a predefined dollar ceiling.

---

## Implementation in LangGraph

```python
from typing import TypedDict, Optional
from pydantic import BaseModel, Field
from langgraph.graph import StateGraph, START, END
from langchain_openai import ChatOpenAI

# 1. State Definition
class CodeGenState(TypedDict):
    task: str
    code: str
    feedback: Optional[str]
    iteration: int
    is_passing: bool

# 2. Structured Evaluator Output
class EvaluationResult(BaseModel):
    is_passing: bool = Field(description="True if code meets all requirements without bugs")
    feedback: str = Field(description="Specific, actionable debugging advice if failed")

model = ChatOpenAI(model="gpt-4o", temperature=0.2)
evaluator_llm = model.with_structured_output(EvaluationResult)

# 3. Generator Node
def generator_node(state: CodeGenState) -> dict:
    feedback_prompt = f"\nPrevious attempt feedback:\n{state['feedback']}" if state.get("feedback") else ""
    prompt = f"Write Python code for: {state['task']}{feedback_prompt}"
    response = model.invoke(prompt)
    
    return {
        "code": response.content,
        "iteration": state.get("iteration", 0) + 1
    }

# 4. Evaluator Node (Combines LLM review with unit testing)
def evaluator_node(state: CodeGenState) -> dict:
    prompt = f"Evaluate this code for bugs, edge cases, and compliance with task '{state['task']}':\n{state['code']}"
    result = evaluator_llm.invoke(prompt)
    
    return {
        "is_passing": result.is_passing,
        "feedback": result.feedback
    }

# 5. Routing Condition
def check_loop_exit(state: CodeGenState) -> str:
    MAX_ITERATIONS = 3
    if state["is_passing"] or state["iteration"] >= MAX_ITERATIONS:
        return "exit"
    return "refine"

# 6. Graph Assembly
workflow = StateGraph(CodeGenState)
workflow.add_node("generator", generator_node)
workflow.add_node("evaluator", evaluator_node)

workflow.add_edge(START, "generator")
workflow.add_edge("generator", "evaluator")

# Conditional Edge defines the cycle
workflow.add_conditional_edges(
    "evaluator",
    check_loop_exit,
    {
        "exit": END,
        "refine": "generator"
    }
)

app = workflow.compile()
```

---

## Self-Correction & Reflection Architectures

Advanced iterative systems implement dedicated memory architectures to guide refinement:

### 1. Reflexion (Shinn et al., 2023)
Maintains an **Episodic Reflection Buffer**:
- When an attempt fails, a specialized Reflection Node generates an abstract, generalizable lesson:
  *"Lesson learned: The API returns dates in Unix epoch milliseconds, not seconds. Must divide by 1000 before formatting."*
- This reflection is stored in the agent's short-term memory buffer and prepended to all subsequent generation attempts across that thread, preventing the agent from repeating the same class of error.

---

## Real-World Use Case: Autonomous Code Healing Pipeline

A production software engineering agent implements an automated code repair loop:

1. **Iteration 0:** The Generator writes a new API endpoint.
2. **Sandbox Execution:** The system launches an isolated Docker container and executes `pytest tests/test_api.py`.
3. **Failure Capture:** Tests fail with `422 Unprocessable Entity: missing required header 'X-Correlation-ID'`.
4. **Iteration 1:** The exact pytest failure log and stack trace are injected into the generator prompt.
5. **Self-Healing:** The generator updates the endpoint code to extract and pass the correlation header.
6. **Pass & Merge:** Pytest re-runs, passes with $100\%$ success, and the code is automatically submitted for pull request review.
