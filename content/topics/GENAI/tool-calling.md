# Tool Calling

**PREREQUISITE TOPICS:** Intro to GenAI, Basic Python Functions  
**LEARNING OUTCOMES:** Understand what tool calling (function calling) is, why LLMs cannot do everything natively, how models generate structured JSON arguments to call external tools, and how the tool execution loop works.

---

## Why Do LLMs Need Tools?

Large Language Models are brilliant with words and language, but they have major blind spots:
- **They cannot do exact math:** Ask an LLM to multiply two 8-digit numbers, and it might hallucinate because it is guessing next tokens rather than running a calculator.
- **They have no live real-world access:** A model cannot look out the window to check if it is raining in Seattle right now.
- **They cannot take actions:** A model cannot send an email, update a row in your SQL database, or check your Google Calendar on its own.

**The Solution: Tool Calling (Function Calling)**
Just like humans use calculators, thermometers, and calendars, we can give LLMs **tools**!

---

## How Tool Calling Works Step-by-Step

A common misconception is that the LLM runs Python code inside itself. It doesn't!

Here is the actual 4-step loop:

```
[ User: "What is the weather in Paris?" ]
                  │
                  ▼
1. You provide the LLM a list of tool descriptions (e.g. get_weather(city))
                  │
                  ▼
2. LLM recognizes it needs a tool and responds with a JSON command:
   {"tool": "get_weather", "arguments": {"city": "Paris"}}
                  │
                  ▼
3. YOUR Python code runs the real function and fetches the live result:
   "Sunny, 22°C"
                  │
                  ▼
4. You send the result back to the LLM:
   LLM writes: "The weather in Paris is currently sunny and 22°C!"
```

The LLM acts as the **intelligent coordinator**: it decides *which* tool to use and *what parameters* to pass, while your code executes the actual tool safely in the real world.

---

## Python Example: Defining and Using Tools with an LLM

```python
# Conceptual example of defining tools for an LLM
tools = [
    {
        "type": "function",
        "function": {
            "name": "get_stock_price",
            "description": "Fetch the current live stock price for a given ticker symbol.",
            "parameters": {
                "type": "object",
                "properties": {
                    "symbol": {
                        "type": "string",
                        "description": "Stock ticker (e.g. AAPL, GOOGL)"
                    }
                },
                "required": ["symbol"]
            }
        }
    }
]

# When a user asks: "What is Apple stock trading at today?"
# The LLM outputs:
# {"name": "get_stock_price", "arguments": '{"symbol": "AAPL"}'}
```

---

## Key Takeaways for Beginners

- **Tool Calling** gives LLMs hands and eyes: letting them fetch live data, run calculators, and trigger actions.
- The model doesn't execute code directly; it outputs **structured JSON** specifying which function to run and with what arguments.
- Your application executes the function and returns the answer to the model.
- Tool calling is the foundational building block of **Agentic AI**.
