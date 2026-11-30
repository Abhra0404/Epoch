# Conditional Workflow

**PREREQUISITE TOPICS:** Sequential Workflow  
**LEARNING OUTCOMES:** Understand what a conditional workflow is, how dynamic routers guide decisions, and how to route user inputs to specialized agents.

---

## What is a Conditional Workflow?

Real life is full of choices:
- If it is raining, take an umbrella; otherwise, wear sunglasses.
- If an email is from your boss, flag as urgent; if it is a newsletter, archive it.

A **Conditional Workflow** adds an **intelligent fork in the road** to an AI application.
Instead of following a rigid, fixed path, the system uses an LLM or logic rule to **inspect the input and decide which specialized path to take**.

```
                           ┌──> [ Technical Support Agent ]
                           │
[ Incoming User Ticket ] ──┼──> [ Billing & Refunds Agent ]
                           │
                           └──> [ Sales & Upgrades Agent ]
```

---

## The Router Pattern

The component that inspects the request and picks the direction is called a **Router**.

### How a Router Works:
1. The user asks: *"I was double charged on my credit card for last month's subscription."*
2. The Router LLM reads the ticket and classifies the intent:
   - Output: `"billing"`
3. The workflow routes the user directly to the **Billing Agent** (which has access to refund tools and invoice databases).
4. If someone asks: *"How do I connect the API in Python?"*, the router sends them to the **Technical Support Agent**!

---

## Building a Conditional Router in LangGraph

In LangGraph, conditional routing is created using `add_conditional_edges()`:

```python
from typing import TypedDict, Literal
from langgraph.graph import StateGraph, START, END

class SupportState(TypedDict):
    ticket: str
    department: str
    resolution: str

# 1. Routing function: decides which path to take
def route_ticket(state: SupportState) -> Literal["billing_node", "tech_node"]:
    text = state["ticket"].lower()
    if "refund" in text or "charge" in text or "bill" in text:
        return "billing_node"
    return "tech_node"

# 2. Specialized worker nodes
def handle_billing(state: SupportState):
    return {"resolution": "Transferred to Billing: We have processed your refund request."}

def handle_tech(state: SupportState):
    return {"resolution": "Transferred to Tech Support: Here is how to configure your settings."}

# 3. Build Graph
builder = StateGraph(SupportState)
builder.add_node("billing_node", handle_billing)
builder.add_node("tech_node", handle_tech)

# Add conditional edge from START
builder.add_conditional_edges(
    START,
    route_ticket,
    {
        "billing_node": "billing_node",
        "tech_node": "tech_node"
    }
)

builder.add_edge("billing_node", END)
builder.add_edge("tech_node", END)

app = builder.compile()

# Test with a billing ticket
res = app.invoke({"ticket": "I need a refund for an extra charge on my bill."})
print(res["resolution"])
```

---

## Key Takeaways for Beginners

- **Conditional workflows** use `if/else` decision forks to route data dynamically.
- The **Router** determines user intent and directs the request to the right specialist.
- Prevents bloat by giving specialized tools only to the agents that actually need them.
