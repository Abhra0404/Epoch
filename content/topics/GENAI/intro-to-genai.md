# Intro to GenAI

**PREREQUISITE TOPICS:** Basic Python  
**LEARNING OUTCOMES:** Understand what Generative AI is, how it differs from traditional AI, how models create text and images, what Temperature and Top-p mean, and how to spot and prevent AI hallucinations.

---

## What is Generative AI?

Most traditional machine learning models are **Discriminative**:
- They look at data and make a judgment: *"Is this email spam or not?"*, *"Is this image a cat or a dog?"*, *"Will this customer churn?"*
- They categorize, sort, and label existing data.

**Generative AI (GenAI)**, on the other hand, **creates brand new content**:
- It writes essays, poems, and computer code (e.g. ChatGPT, Claude, Gemini).
- It draws photorealistic art and generates video (e.g. Midjourney, Stable Diffusion, Sora).
- It composes music and generates lifelike human voices.

Instead of just sorting data, Generative AI learns patterns from massive datasets so well that it can generate new, original examples that have never existed before.

---

## The Main Families of Generative AI

Modern GenAI generally falls into two major technological families:

### 1. Large Language Models (LLMs - for Text & Code)
- Examples: GPT-4, Claude, Gemini, LLaMA.
- **How they work:** They predict the next most likely word (token), one after another, based on everything that came before. By repeating this in a loop, they write complete articles and programs.

### 2. Diffusion Models (for Images & Video)
- Examples: Stable Diffusion, Midjourney, DALL-E, Sora.
- **The "Sculpting" Analogy:** Imagine starting with a screen full of static television noise (pure static). A diffusion model gradually scrubs away the noise step by step, revealing a crisp, beautiful image of whatever you asked for in your text prompt.

---

## Controlling the Creativity: Temperature, Top-K, and Top-P

When you prompt an LLM, you can adjust settings that control how creative or predictable its answers are:

### 1. Temperature (The Creativity Dial)
- **Low Temperature (0.0 to 0.2):** The model always picks the single most obvious, probable words. Answers are factual, predictable, and repetitive (ideal for math, coding, and factual lookup).
- **High Temperature (0.7 to 1.0+):** The model takes more risks and picks less obvious words. Answers are imaginative, varied, and creative (ideal for brainstorming, poetry, and storytelling).

### 2. Top-K Sampling
- Only considers the top $K$ most likely next words (e.g., $K = 50$) and ignores the rest of the dictionary.

### 3. Top-P (Nucleus Sampling)
- Adds up the probabilities of the best words until they reach a total percentage $P$ (e.g., $P = 0.90$ or 90%). The model only chooses from this dynamic pool of top candidates.

---

## Understanding Hallucinations

A **hallucination** occurs when an AI model generates information that sounds completely convincing and authoritative, but is factually false or entirely made up.

### Why do models hallucinate?
LLMs are **language predictors**, not search engines or truth databases.
- They generate words based on grammatical plausibility and statistical patterns.
- If a model doesn't know the answer, it predicts what a plausible-sounding answer *looks like* (e.g. inventing fake legal cases, fake book citations, or fake API functions).

### How to Prevent Hallucinations:
1. **Provide context:** Use RAG (Retrieval-Augmented Generation) to give the model the actual source text to read.
2. **Set ground rules:** Explicitly instruct the model: *"If you do not know the answer based on the provided text, respond with 'I don't know'."*
3. **Lower temperature:** Keep temperature near $0.0$ for factual tasks.

---

## Quick Python Example: Calling an LLM API

```python
import os
from openai import OpenAI

# Initialize client (uses OPENAI_API_KEY from environment)
client = OpenAI()

# Set temperature = 0.2 for precise, factual answers
response = client.chat.completions.create(
    model="gpt-4o-mini",
    temperature=0.2,
    messages=[
        {"role": "system", "content": "You are a helpful, factual tutor."},
        {"role": "user", "content": "Explain what Generative AI is in two simple sentences."}
    ]
)

print(response.choices[0].message.content)
```

---

## Key Takeaways for Beginners

- **Traditional AI** analyzes and classifies data; **Generative AI** creates new text, images, code, and audio.
- LLMs generate text by repeatedly predicting the next token.
- **Temperature** controls creativity: low for facts and code, high for creative writing.
- **Hallucinations** happen when models predict plausible-sounding text instead of verified facts—always ground them with real context.
