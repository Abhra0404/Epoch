# LangChain Framework

**PREREQUISITE TOPICS:** Intro to GenAI, RAG Systems, Prompt Engineering, Python Object-Oriented Programming  
**LEARNING OUTCOMES:** Understand the core architecture and abstractions of LangChain, construct production pipelines using LangChain Expression Language (LCEL), contrast Chat Models with raw LLMs, implement structured output parsers, build retrieval and document chains, manage stateful conversational memory, and enable tracing with LangSmith.

---

## Philosophy & Core Architecture of LangChain

Building production-grade Generative AI applications requires orchestrating multiple decoupled components: prompt templates, foundation model APIs, vector stores, external web tools, and persistent memory caches.

**LangChain** is an open-source orchestration framework designed to standardize these workflows. Rather than writing brittle, custom glue code for every model provider, LangChain provides:
1. **Unified Abstractions:** Standardized interfaces across dozens of model providers (OpenAI, Anthropic, Google, Hugging Face, Ollama), vector stores, and tools.
2. **Modular Composability:** Composable primitives that can be chained together declaratively.
3. **Production Primitives:** Built-in streaming, asynchronous execution, batch processing, and native observability hooks.

```
+-----------------------------------------------------------------------------------+
|                              LangChain Ecosystem                                  |
|                                                                                   |
|  +-------------------------+  +-------------------------+  +-------------------+  |
|  |       LangChain         |  |        LangGraph        |  |     LangSmith     |  |
|  | (LCEL, Chains, Parsers) |  | (Stateful Cycles/Agents)|  | (Trace/Eval/Debug)|  |
|  +-------------------------+  +-------------------------+  +-------------------+  |
+-----------------------------------------------------------------------------------+
```

---

## LangChain Expression Language (LCEL)

The foundational design pattern of modern LangChain (v0.2+) is **LangChain Expression Language (LCEL)**. LCEL uses the Unix pipe operator `|` to chain components into functional pipelines.

```python
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_openai import ChatOpenAI

# Declarative pipeline composition via LCEL
prompt = ChatPromptTemplate.from_template("Explain {concept} in one sentence.")
model = ChatOpenAI(model="gpt-4o", temperature=0.2)
parser = StrOutputParser()

# The pipe operator chains the components
chain = prompt | model | parser

# Execution
response = chain.invoke({"concept": "Backpropagation"})
```

### The `Runnable` Protocol
Every component in LCEL implements the `Runnable` protocol, guaranteeing a standardized set of methods:

| Method | Execution Mode | Purpose |
|---|---|---|
| `invoke(input)` | Synchronous | Processes a single input and returns the final result |
| `ainvoke(input)` | Asynchronous | Async non-blocking execution for high-concurrency web servers |
| `batch([inputs])` | Synchronous Parallel | Automatically distributes multiple inputs across parallel worker threads |
| `abatch([inputs])` | Asynchronous Parallel | Async batch execution maximizing throughput |
| `stream(input)` | Synchronous Streaming | Yields output chunks token-by-token as they are generated |
| `astream(input)` | Asynchronous Streaming | Async generator yielding streaming tokens for real-time web UIs |

---

## Core Components Deep Dive

```
[ User Input Dict ]
         |
         v
+------------------------+
| 1. ChatPromptTemplate  |  --> Formats inputs into [SystemMessage, HumanMessage]
+------------------------+
         |
         v
+------------------------+
| 2. Chat Model          |  --> Returns AIMessage with content & tool_calls
+------------------------+
         |
         v
+------------------------+
| 3. Output Parser       |  --> Converts AIMessage to String / Dict / Pydantic
+------------------------+
```

### 1. Chat Models vs. Raw LLMs
LangChain distinguishes between two model paradigms:
- **LLMs (Legacy):** String-in, string-out interfaces (`"Hello" -> " world"`).
- **Chat Models (Modern Standard):** Take a sequence of structured message objects as input and return an `AIMessage`:
  - `SystemMessage`: Establishes system-level instructions, constraints, and personas.
  - `HumanMessage`: Represents user-submitted prompts.
  - `AIMessage`: Represents model-generated completions, including potential `tool_calls`.
  - `ToolMessage`: Represents the raw output returned by an executed tool.

### 2. Output Parsers
Extracts structured Python objects from raw model responses:
- `StrOutputParser`: Extracts the string content from an `AIMessage`.
- `JsonOutputParser`: Enforces valid JSON emission and parses the output into a Python dictionary.
- `PydanticOutputParser`: Injects schema instructions and validates the generated output against a strongly typed Pydantic class:

```python
from pydantic import BaseModel, Field
from langchain_core.output_parsers import PydanticOutputParser

class EntityExtraction(BaseModel):
    name: str = Field(description="Name of the person")
    organization: str = Field(description="Associated company")
    role: str = Field(description="Professional title")

parser = PydanticOutputParser(pydantic_object=EntityExtraction)
```

---

## Composition Patterns & Runnable Primitives

LCEL provides specialized primitives to orchestrate complex data flows without manual boilerplate:

### 1. `RunnablePassthrough`
Passes inputs through unchanged, or adds supplementary keys to the payload:
```python
from langchain_core.runnables import RunnablePassthrough

# Merges retrieved context alongside the original user question
rag_chain = (
    {"context": retriever, "question": RunnablePassthrough()}
    | prompt
    | model
    | StrOutputParser()
)
```

### 2. `RunnableParallel`
Executes multiple independent branches concurrently using thread pools:
```python
from langchain_core.runnables import RunnableParallel

summary_chain = prompt_summary | model | StrOutputParser()
sentiment_chain = prompt_sentiment | model | StrOutputParser()

# Runs summary and sentiment analysis in parallel
analysis_chain = RunnableParallel(
    summary=summary_chain,
    sentiment=sentiment_chain
)
```

### 3. `RunnableBranch`
Conditionally routes an input payload based on routing predicates (analogous to `if-elif-else` logic):
```python
from langchain_core.runnables import RunnableBranch

branch = RunnableBranch(
    (lambda x: "code" in x["topic"].lower(), code_chain),
    (lambda x: "legal" in x["topic"].lower(), legal_chain),
    default_general_chain
)
```

---

## Retrieval & Document Chains

LangChain standardizes RAG document handling into modular chain wrappers:

### `create_retrieval_chain`
Combines a vector retriever with an answer generation chain, ensuring clean propagation of both the synthesized answer and the retrieved source documents:

```python
from langchain.chains import create_retrieval_chain
from langchain.chains.combine_documents import create_stuff_documents_chain

# Combine documents into prompt context ("stuff" strategy)
document_chain = create_stuff_documents_chain(model, prompt)

# Link the retriever to document synthesis
retrieval_chain = create_retrieval_chain(retriever, document_chain)

result = retrieval_chain.invoke({"input": "What is our company refund policy?"})
# result["answer"] contains synthesized text
# result["context"] contains list of source Document objects
```

---

## Memory Management in LangChain

Stateless model APIs require the application to maintain conversation history across turns.

```
Turn 1: Human: "Hi, I'm Alice" ---> Assistant: "Hello Alice!"
History: [HumanMessage("Hi, I'm Alice"), AIMessage("Hello Alice!")]

Turn 2: Human: "What is my name?"
Prompt injected: History + Current Question ---> Assistant: "Your name is Alice."
```

### Modern Stateful Memory Architecture
In production, LangChain applications manage conversational history using external stores:
- **`ChatMessageHistory`:** Maintains an in-memory list of messages.
- **Persistent Storage:** Integrates with persistent storage backends (Redis, PostgreSQL, DynamoDB) using session identifiers:
```python
from langchain_community.chat_message_histories import RedisChatMessageHistory
from langchain_core.runnables.history import RunnableWithMessageHistory

chain_with_history = RunnableWithMessageHistory(
    chain,
    get_session_history=lambda session_id: RedisChatMessageHistory(
        session_id=session_id, url="redis://localhost:6379"
    ),
    input_messages_key="input",
    history_messages_key="history"
)
```

---

## Observability & Tracing with LangSmith

Debugging complex multi-step chains requires granular visibility into intermediate token streams, prompt interpolations, and latency bottlenecks.

**LangSmith** integrates with LangChain via zero-code environment variables:
```bash
export LANGCHAIN_TRACING_V2=true
export LANGCHAIN_API_KEY="ls__..."
export LANGCHAIN_PROJECT="enterprise-rag-service"
```

### Capabilities Provided by LangSmith:
1. **Execution Traces:** Visualizes the full DAG of every chain run, tracking exact inputs, outputs, execution duration, and latency for every individual node.
2. **Token & Cost Analytics:** Tracks prompt and completion token counts across model providers.
3. **Dataset Evaluation:** Runs automated evaluation suites across test datasets, scoring chains against ground truth using LLM-as-a-judge or deterministic metrics.
