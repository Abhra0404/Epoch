# LangChain

**PREREQUISITE TOPICS:** Intro to GenAI, Prompt Engineering  
**LEARNING OUTCOMES:** Understand what LangChain is, how it simplifies building LLM applications, what LCEL (LangChain Expression Language) is, and how to chain prompts, models, and output parsers.

---

## What is LangChain?

When you build a real-world AI app, sending a single question to an API is just the beginning. Real applications require:
- Formatting prompts with variables dynamically.
- Connecting to different LLM providers (OpenAI, Anthropic, Google, Ollama).
- Fetching private documents from vector databases (RAG).
- Parsing raw text outputs into clean JSON or Python objects.
- Maintaining memory of past chat messages.

**LangChain** is an open-source Python framework that provides modular, Lego-like building blocks to easily connect all these components together.

---

## The 4 Core Components of LangChain

1. **Models:** Standard wrappers for calling different LLMs and embedding models.
2. **Prompt Templates:** Reusable recipes for generating prompts with dynamic variables (e.g. `{topic}`).
3. **Output Parsers:** Translates the raw text output from an LLM into structured formats like JSON, Python lists, or booleans.
4. **Chains (LCEL):** The glue that connects everything into a pipeline using the pipe operator (`|`).

---

## LCEL (LangChain Expression Language) Made Simple

In modern LangChain, you connect steps together using the Unix pipe operator (`|`):
```
Chain = PromptTemplate | Model | OutputParser
```

In plain English:
1. Fill in the **PromptTemplate** with user variables.
2. Pipe that prompt into the **Model** to generate a completion.
3. Pipe the model's text into the **OutputParser** to format the final answer.

---

## Building Your First LangChain Pipeline in Python

```python
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_openai import ChatOpenAI

# 1. Define a prompt template with a variable {animal}
prompt = ChatPromptTemplate.from_template(
    "Tell me an interesting and fun fact about {animal}."
)

# 2. Select the LLM model
model = ChatOpenAI(model="gpt-4o-mini", temperature=0.7)

# 3. Select an output parser to get plain clean text
output_parser = StrOutputParser()

# 4. Chain them together using the pipe operator (|)
chain = prompt | model | output_parser

# 5. Run the chain with an input!
response = chain.invoke({"animal": "sea otters"})
print(response)
```

---

## Key Takeaways for Beginners

- **LangChain** is a framework that makes it easy to connect LLMs to data, prompts, and tools.
- **LCEL** uses the pipe operator (`|`) to create clean, readable pipelines: `prompt | model | parser`.
- It saves you from writing repetitive boilerplate API code.
- It is the standard starting point for building chatbots, RAG pipelines, and automated AI workflows.
