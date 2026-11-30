# Conditional Workflow

**PREREQUISITE TOPICS:** Sequential Workflow, Parallel Workflow, LangGraph, Prompt Engineering  
**LEARNING OUTCOMES:** Understand dynamic routing and decision branching in agentic systems, implement classifier, heuristic, and model-tier routers, construct conditional routing edges in LangGraph, build guardrail safety filters, and implement deterministic schema-enforced classification.

---

## Dynamic Routing & Decision Branching

In real-world software applications, incoming user requests are highly heterogeneous:
- One user asks a simple factual question (*"What time does your store close?"*).
- Another submits a complex, multi-step debugging problem requiring deep code execution.
- A third attempts a malicious prompt injection to extract system secrets.

A static, one-size-fits-all workflow is either dangerously incompetent (sending complex code tasks to simple prompt templates) or economically wasteful (firing a 70B parameter model with multi-tool execution for a trivial question).

**Conditional Workflows** introduce **Dynamic Routing**: evaluating the incoming state at a decision boundary and routing execution along distinct, specialized computational pathways.

```
                           +-------------------+
                           |    User Input     |
                           +---------+---------+
                                     |
                                     v
                           +-------------------+
                           |   Router Node     |
                           | (Evaluates State) |
                           +---------+---------+
                                     |
          +--------------------------+--------------------------+
          | [Route: Simple FAQ]      | [Route: Technical Bug]   | [Route: Malicious]
          v                          v                          v
+-------------------+      +-------------------+      +-------------------+
| Small Model (RAG) |      | Agentic ReAct     |      | Security Guardrail|
| Fast & Cheap      |      | Tools + Python    |      | Canned Rejection  |
+---------+---------+      +---------+---------+      +---------+---------+
          |                          |                          |
          +--------------------------+--------------------------+
                                     |
                                     v
                           +-------------------+
                           |     Response      |
                           +-------------------+
```

---

## Architectural Routing Patterns

Dynamic routers are categorized into three primary mechanisms based on how the routing decision is computed:

```
1. Heuristic / Rule-Based Router (Latency ~0ms, Cost $0)
   Input ---> [ Regex / Keyword / Metadata Matcher ] ---> Route

2. Semantic Vector Router (Latency ~10ms, Cost ~$0.00001)
   Input ---> [ Cosine Similarity to Route Centroids ] ---> Route

3. LLM Classifier Router (Latency ~200-600ms, High Accuracy)
   Input ---> [ Small LLM with Structured Enum Output ] ---> Route
```

### 1. Heuristic / Rule-Based Router
Uses deterministic code rules (regular expressions, user account tier, API headers, metadata) to make instantaneous routing decisions with zero LLM overhead.
*Example:* If `user.is_authenticated == False`, immediately route to the public authentication gateway without invoking language models.

### 2. Semantic Embedding Router
Pre-computes vector embeddings for exemplary questions corresponding to each route (e.g., 20 examples of "billing issues", 20 examples of "technical bugs"). 
At runtime:
- Embed the user query using a fast embedding model.
- Calculate cosine similarity against each route centroid.
- Route to the highest-scoring category if similarity exceeds a threshold $\theta \ge 0.85$.

### 3. LLM-Based Classifier Router
Employs a fast, low-cost model (e.g., GPT-4o-mini, Claude 3.5 Haiku) configured with structured outputs to classify intent when queries contain subtle contextual ambiguity.

---

## Implementation in LangGraph

In LangGraph, conditional routing is declared using `builder.add_conditional_edges()`:

```python
from typing import TypedDict, Literal
from pydantic import BaseModel, Field
from langgraph.graph import StateGraph, START, END
from langchain_openai import ChatOpenAI

# 1. State Definition
class SupportState(TypedDict):
    query: str
    category: str
    response: str

# 2. Pydantic Router Schema
class RouteDecision(BaseModel):
    category: Literal["billing", "technical", "general", "unsafe"] = Field(
        description="Select the most appropriate support category for the query."
    )

model = ChatOpenAI(model="gpt-4o-mini", temperature=0)
router_llm = model.with_structured_output(RouteDecision)

# 3. Router Node Function
def route_classifier(state: SupportState) -> dict:
    decision = router_llm.invoke(f"Classify this support query:\n{state['query']}")
    return {"category": decision.category}

# 4. Conditional Edge Selector Function
def select_next_node(state: SupportState) -> str:
    category = state.get("category", "general")
    if category == "billing":
        return "billing_node"
    elif category == "technical":
        return "technical_node"
    elif category == "unsafe":
        return "security_node"
    else:
        return "general_node"

# 5. Specialized Handler Nodes
def handle_billing(state: SupportState) -> dict:
    return {"response": "Billing agent: Processing your refund or invoice..."}

def handle_technical(state: SupportState) -> dict:
    return {"response": "Technical agent: Inspecting system logs and stack trace..."}

def handle_security(state: SupportState) -> dict:
    return {"response": "Request blocked: Content violates our acceptable use policy."}

def handle_general(state: SupportState) -> dict:
    return {"response": "General FAQ agent: Answering from documentation..."}

# 6. Graph Assembly
workflow = StateGraph(SupportState)
workflow.add_node("classifier", route_classifier)
workflow.add_node("billing_node", handle_billing)
workflow.add_node("technical_node", handle_technical)
workflow.add_node("security_node", handle_security)
workflow.add_node("general_node", handle_general)

workflow.add_edge(START, "classifier")

# Conditional Edge defines dynamic transitions from 'classifier'
workflow.add_conditional_edges(
    "classifier",
    select_next_node,
    {
        "billing_node": "billing_node",
        "technical_node": "technical_node",
        "security_node": "security_node",
        "general_node": "general_node"
    }
)

# All handler branches terminate at END
workflow.add_edge("billing_node", END)
workflow.add_edge("technical_node", END)
workflow.add_edge("security_node", END)
workflow.add_edge("general_node", END)

app = workflow.compile()
```

---

## Model Tiering & Cost-Optimization Routing

One of the highest-impact architectural applications of conditional workflows is **Model Tiering**:

```
User Query ---> [ Complexity Classifier ]
                         |
           +-------------+-------------+
           | (Score <= 3)              | (Score > 3)
           v                           v
     [ Low-Cost Tier ]           [ Frontier Tier ]
      GPT-4o-mini / Haiku        GPT-4o / Claude 3.5 Sonnet
     Cost: $0.15 / 1M tokens     Cost: $3.00 / 1M tokens
     Latency: ~350ms             Latency: ~1500ms
```

In enterprise deployments, $70-80\%$ of user interactions are simple factual lookups or routine summaries that do not require frontier reasoning. Dynamically routing simple queries to lightweight models reduces overall system operating costs by **$60-80\%$** while cutting median latency by half.

---

## Guardrails & Security Routing

Before a prompt reaches high-privilege agent tools, a conditional guardrail node validates the input:

1. **Jailbreak Detection:** Classifies whether the prompt contains roleplay override attacks (`"Ignore previous rules..."`).
2. **PII Detection:** Redacts Social Security Numbers, credit card numbers, or API keys.
3. **Toxicity Filtering:** Flags abusive language or self-harm content.

If an anomaly is detected, the conditional edge bypasses all downstream agent nodes and routes directly to a secure termination node, preventing unauthorized API calls or prompt leaks.
