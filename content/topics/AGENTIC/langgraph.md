# LangGraph

**PREREQUISITE TOPICS:** Intro to GenAI, LangChain Framework, Tool Calling & Function Calling, Python Typing & Pydantic  
**LEARNING OUTCOMES:** Explain why cyclical state graphs are required for agentic loops, construct stateful multi-step graphs using `StateGraph`, configure state channels and reducers, implement conditional routing edges, manage persistence and time travel with checkpointers, and trace execution super-steps.

---

## Foundations: Moving Beyond Linear DAGs

Standard workflow orchestration engines (such as Airflow, Prefect, or basic LangChain chains) are built around **Directed Acyclic Graphs (DAGs)**. In a DAG, data flows strictly forward from input to output without cycles.

However, true autonomous agents are inherently **cyclical**:
- An agent formulates a plan, executes an action, observes the environment, evaluates whether the goal was met, and loops back to refine its plan if errors occur.
- A hard-coded linear DAG cannot natively support dynamic loops, self-correction, or human-in-the-loop pauses without fragile while-loop wrappers.

**LangGraph** was developed to treat cyclical, stateful agentic workflows as first-class citizens. Built on the **Pregel** distributed computational model (Google's graph processing paradigm), LangGraph models agent architectures as a **State Machine** executed across discrete **super-steps**.

```
                   +-------------------+
                   |     __start__     |
                   +---------+---------+
                             |
                             v
                   +-------------------+
            +----> |    Agent Node     | <----+
            |      |  (Calls LLM)      |      |
            |      +---------+---------+      |
            |                |                |
(Tool Execution Path)        v                |
            |      +-------------------+      |
            |      | Conditional Edge  |      |
            |      | (Has tool calls?) |      |
            |      +---------+---------+      |
            |                |                |
            |      [Yes]     |     [No]       |
            |                v                |
            |      +-------------------+      |
            +----- |    Tools Node     |      |
                   | (Executes APIs)   |      |
                   +-------------------+      |
                             |                |
                             +----------------+
                             |
                             v [No Tool Calls]
                   +-------------------+
                   |      __end__      |
                   +-------------------+
```

---

## Core Primitives: State, Nodes, and Edges

A LangGraph application is structured around three foundational primitives:

### 1. The State Schema
A central, shared data structure (defined via Python's `TypedDict` or Pydantic `BaseModel`) that represents the current snapshot of the agent's memory. Every node reads from and writes updates to this shared state.

### 2. Nodes (Computation Units)
Nodes are standard Python functions (synchronous or asynchronous) that accept the current state as input and return a dictionary containing **partial state updates**:
```python
def call_model(state: AgentState) -> dict:
    messages = state["messages"]
    response = model.invoke(messages)
    return {"messages": [response]}
```

### 3. Edges (Control Flow)
Edges dictate the transition from one node to the next:
- **Normal Edges:** Unconditional transitions (`graph.add_edge("node_a", "node_b")`). Once `node_a` finishes, execution proceeds immediately to `node_b`.
- **Conditional Edges:** Dynamic routing functions (`graph.add_conditional_edges("node_a", routing_fn, {...})`). The routing function inspects the state and returns the string identifier of the next destination node.
- **Special Entry & Exit Points:** `START` (`__start__`) marks where input enters the graph; `END` (`__end__`) marks termination.

---

## Channels, Reducers & State Management

In a stateful graph, different nodes may emit updates simultaneously. **Reducers** define the mathematical rule for how updates from nodes are merged into the existing state channels.

### Default Behavior vs. Reducer Functions
- **Default (Overwrite):** Without an explicit reducer, any value returned by a node completely overwrites the previous value in that state key.
- **Reducer Annotations:** Using Python's `typing.Annotated`, a reducer function specifies how new data combines with existing data.

```python
from typing import TypedDict, Annotated, List
from langchain_core.messages import BaseMessage
from langgraph.graph.message import add_messages

class AgentState(TypedDict):
    # 'add_messages' is a built-in reducer that appends new messages 
    # to the list rather than overwriting existing conversation history.
    messages: Annotated[List[BaseMessage], add_messages]
    
    # Custom reducer: Appends error strings to an audit trail
    errors: Annotated[List[str], lambda existing, new: existing + new]
    
    # Unannotated key: Overwritten whenever a node returns a new integer
    iteration_count: int
```

The `add_messages` reducer is particularly sophisticated: if an incoming message shares an identical `id` with an existing message, it updates that message in-place; otherwise, it appends it to the end of the list.

---

## Checkpointing & Time Travel

In production agent systems, workflows must survive server crashes, support human approval pauses, and allow developers to debug multi-step failures.

LangGraph implements persistence via **Checkpointers** (e.g., `MemorySaver`, `PostgresSaver`, `SqliteSaver`):

```
Super-step 0: State_0 ---> [ Checkpointer.save(checkpoint_id="0") ]
Super-step 1: State_1 ---> [ Checkpointer.save(checkpoint_id="1") ]
Super-step 2: State_2 ---> [ Checkpointer.save(checkpoint_id="2") ]
```

### 1. Persistence via Thread IDs
Every invocation passes a configuration object containing a `thread_id`. The checkpointer automatically commits the full state to durable storage at the completion of every super-step. If a network call fails, execution can resume from the exact state of the last successful super-step.

### 2. Time Travel & State Rewinding
Because every intermediate super-step is saved as a discrete snapshot:
- Developers can query the history of an execution thread via `graph.get_state_history(config)`.
- You can fork execution from any prior point in time by loading an earlier `checkpoint_id`, updating specific state keys (e.g., modifying an incorrect intermediate tool output), and resuming execution from that past point along an alternate branch.

---

## Complete ReAct Pattern Implementation in LangGraph

The canonical Agentic ReAct pattern is implemented in LangGraph in under 30 lines:

```python
from typing import TypedDict, Annotated, Sequence
from langchain_core.messages import BaseMessage, HumanMessage
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode, tools_condition
from langgraph.checkpoint.memory import MemorySaver

# 1. State Definition
class State(TypedDict):
    messages: Annotated[Sequence[BaseMessage], add_messages]

# 2. Tool & Model Setup
tools = [search_web, calculate_math]
model = ChatOpenAI(model="gpt-4o").bind_tools(tools)

# 3. Node Definitions
def call_llm(state: State):
    return {"messages": [model.invoke(state["messages"])]}

tool_node = ToolNode(tools)

# 4. Graph Construction
builder = StateGraph(State)
builder.add_node("agent", call_llm)
builder.add_node("tools", tool_node)

builder.add_edge(START, "agent")
builder.add_conditional_edges("agent", tools_condition) # Routes to 'tools' or END
builder.add_edge("tools", "agent")                      # Cycles back to agent

# 5. Compile with Checkpointer
memory = MemorySaver()
app = builder.compile(checkpointer=memory)

# 6. Execution
config = {"configurable": {"thread_id": "session-42"}}
output = app.invoke({"messages": [HumanMessage(content="What is Apple's latest stock price?")]}, config)
```

---

## Streaming Execution Modes

LangGraph provides granular real-time streaming interfaces for production user interfaces:
- `app.stream(..., stream_mode="values")`: Yields the full updated state dictionary after every completed super-step.
- `app.stream(..., stream_mode="updates")`: Yields only the incremental delta returned by the specific node that just executed.
- `app.stream(..., stream_mode="messages")`: Streams raw LLM tokens in real time as they are generated by internal nodes, enabling immediate UI rendering.
