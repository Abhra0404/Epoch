# Sequential Workflow

**PREREQUISITE TOPICS:** Intro to GenAI, LangChain Basics  
**LEARNING OUTCOMES:** Understand what a sequential workflow is, why breaking big tasks into consecutive steps improves accuracy, and how to build a sequential chain of LLM prompts.

---

## What is a Sequential Workflow?

A **Sequential Workflow** (also called a Linear Chain or Pipeline) is the simplest and most common design pattern in AI engineering.

In a sequential workflow, tasks happen **one after another in a fixed order**:
```
Input ──> [ Step 1: Draft ] ──> [ Step 2: Translate ] ──> [ Step 3: Polish ] ──> Final Output
```
The output of Step 1 becomes the input to Step 2, and the output of Step 2 becomes the input to Step 3.

---

## The "Assembly Line" Analogy

Think of an automobile factory assembly line:
1. Station 1 installs the engine and chassis.
2. Station 2 adds the car doors and body panels.
3. Station 3 paints the car.
4. Station 4 conducts quality inspection.

You would never try to paint a car before the doors are attached!
In AI, asking an LLM to do everything in one massive prompt (*"Research this topic, outline an article, write 2,000 words, check grammar, and translate to Spanish"*) often leads to rushed, mediocre results.
Breaking it into an assembly line of 4 focused steps produces vastly superior quality!

---

## Real-World Example: Blog Post Generator Pipeline

1. **Step 1 (Idea Expander):** Takes a 3-word title and outlines 4 key sections.
2. **Step 2 (Content Writer):** Takes the outline and writes the draft paragraphs.
3. **Step 3 (Editor):** Reviews the draft, fixes grammar, and improves readability.

---

## Python Example: Building a Sequential Workflow

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

# 1. Shared State dictionary
class BlogState(TypedDict):
    topic: str
    outline: str
    draft: str

# 2. Step 1: Create an outline
def create_outline(state: BlogState):
    topic = state["topic"]
    # Simulated LLM call
    outline = f"1. Intro to {topic}\n2. Key Benefits\n3. Conclusion"
    return {"outline": outline}

# 3. Step 2: Write draft based on outline
def write_draft(state: BlogState):
    outline = state["outline"]
    # Simulated LLM call
    draft = f"Here is the full article based on the outline:\n{outline}\n..."
    return {"draft": draft}

# 4. Connect sequentially
builder = StateGraph(BlogState)
builder.add_node("outliner", create_outline)
builder.add_node("writer", write_draft)

builder.add_edge(START, "outliner")
builder.add_edge("outliner", "writer")
builder.add_edge("writer", END)

workflow = builder.compile()
result = workflow.invoke({"topic": "Electric Vehicles"})
print(result["draft"])
```

---

## Key Takeaways for Beginners

- A **Sequential Workflow** executes steps one after another in a straight line.
- Breaking a complex task into smaller, specialized steps prevents the LLM from getting overwhelmed.
- Perfect for predictable, multi-stage pipelines like drafting, summarizing, and translating.
