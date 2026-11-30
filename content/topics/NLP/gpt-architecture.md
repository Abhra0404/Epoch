# GPT Architecture

**PREREQUISITE TOPICS:** Transformer Architecture, Self-Attention Mechanism  
**LEARNING OUTCOMES:** Understand how GPT generates text, what causal (autoregressive) masking means, how the KV Cache speeds up chat generation, and the difference between BERT and GPT.

---

## What is GPT?

**GPT** stands for **G**enerative **P**re-trained **T**ransformer. Developed by OpenAI, it is the family of models behind ChatGPT.

While BERT was built to *analyze and understand* text, GPT was built to **generate text**—writing essays, completing code, chatting, and telling stories.

---

## The Core Mechanism: Next-Token Prediction

At its core, how does ChatGPT write?

It does only one thing, over and over:
> **It predicts the single most likely next word!**

1. Given: *"The sky is ___"*
2. GPT calculates probabilities for every word in its vocabulary.
3. It picks *"blue"* (high probability).
4. Now it feeds *"The sky is blue"* back into itself and predicts the next token: *"and"*... then *"clear"*.

By predicting one word at a time in a loop (called **Autoregressive Generation**), it writes entire paragraphs!

---

## Causal Masking: No Peeking at the Future!

Unlike BERT, which can look in both directions (bidirectional), GPT must only look backward at past words.

If GPT were allowed to look ahead at future words while trying to predict the next word, it would simply cheat by reading the answer!

To prevent this, GPT uses **Causal Masking** (Look-Ahead Masking):
- When predicting word 3, words 4, 5, and 6 are masked with $-\infty$ so the model's attention is strictly blind to the future.

---

## What is the KV Cache? (Why Generation is Fast)

When generating a 100-word story, at word 50 you don't want to re-calculate the Keys and Values for words 1 through 49 from scratch every single time. That would be terribly slow!

The **KV Cache** saves the Key ($K$) and Value ($V$) vectors of all previous words in GPU memory.
- For each new word, the model only calculates $Q, K, V$ for that **one new token** and re-uses the cached history.
- This makes streaming responses lightning fast!

---

## BERT vs. GPT: Quick Comparison

| Feature | BERT | GPT |
| :--- | :--- | :--- |
| **Architecture** | Transformer **Encoder** | Transformer **Decoder** |
| **Attention** | **Bidirectional** (sees left & right) | **Causal** (sees past words only) |
| **Core Goal** | Understanding & Classifying | Generating & Predicting next word |
| **Best For** | Search, Sentiment, Extraction | Chatbots, Code generation, Writing |

---

## Python Code Example: Text Generation with GPT-2

```python
from transformers import pipeline

# 1. Load text generation pipeline using GPT-2
generator = pipeline("text-generation", model="gpt2")

# 2. Provide a prompt
prompt = "In the future, artificial intelligence will"

# 3. Generate completion
output = generator(prompt, max_length=40, num_return_sequences=1)
print("Prompt:", prompt)
print("\nGenerated Continuation:\n", output[0]['generated_text'])
```

---

## Key Takeaways for Beginners

- **GPT** is a **Decoder-only** Transformer that generates text by predicting the next token one by one.
- **Causal Masking** hides future words so the model learns to forecast realistically.
- The **KV Cache** stores past word calculations so streaming chat responses is fast.
- GPT powers modern generative assistants like ChatGPT.
