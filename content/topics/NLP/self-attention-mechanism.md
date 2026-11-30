# Self-Attention Mechanism

**PREREQUISITE TOPICS:** Tokenization Methods, Basic Vectors  
**LEARNING OUTCOMES:** Understand what self-attention is, how it allows words to understand context, what Queries, Keys, and Values mean, and why Multi-Head Attention improves understanding.

---

## The Core Problem: Words Change Meaning With Context

Human language is tricky because the meaning of a word depends heavily on the words around it.

Consider the word **"bank"**:
- Sentence A: *"I sat on the river **bank** and watched the water."*
- Sentence B: *"I went to the **bank** to deposit some cash."*

In Sentence A, "bank" means land next to water. In Sentence B, "bank" means a financial institution.

Before self-attention, models struggled to know which meaning was intended. **Self-Attention** allows a word to look at all other words in the sentence and pull relevant clues to understand its true context!

---

## The Query, Key, and Value Intuition

To figure out how much words should pay attention to each other, self-attention assigns three roles to every word:
1. **Query (Q):** *"What clues am I looking for?"*
2. **Key (K):** *"What kind of information do I offer?"*
3. **Value (V):** *"Here is my actual meaning/content."*

### The Filing Cabinet Analogy:
Imagine you are looking for tax documents in a filing cabinet:
- Your question (*"Where are my 2023 taxes?"*) is the **Query**.
- The labels on the file folders (*"2021 Taxes"*, *"2023 Taxes"*, *"Car Repair"*) are the **Keys**.
- You compare your Query against all Keys to find the best match.
- Once you find the matching folder, you open it and read the papers inside—that is the **Value**!

---

## Calculating Attention Step-by-Step

Here is how the computer computes self-attention:
1. **Compare Query and Key:** For each word, multiply its Query by every other word's Key ($Q \cdot K^T$). This produces a match score.
2. **Normalize with Softmax:** Convert the match scores into percentages (attention weights) between 0% and 100% that sum up to 1.0.
3. **Blend the Values:** Multiply these percentages by the Value vectors ($V$) and add them together.

### The Attention Formula:
$$\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{Q K^T}{\sqrt{d_k}}\right) V$$

*(Dividing by $\sqrt{d_k}$ keeps numbers from blowing up to huge values, preventing vanishing gradients).*

---

## Multi-Head Attention: Looking from Multiple Perspectives

Instead of calculating attention just once, modern Transformers use **Multi-Head Attention** (e.g. 8 or 16 parallel heads).

Think of reading a detective novel:
- **Head 1** focuses on *Who did it?* (subject and verbs).
- **Head 2** focuses on *Where did it happen?* (locations and prepositions).
- **Head 3** tracks pronouns (*who does "he" or "she" refer to?*).

By combining all heads, the model achieves a rich, multi-perspective understanding of the sentence.

---

## Visualizing Attention in Python

```python
import torch
import torch.nn.functional as F

# A toy sentence of 3 words, each represented by a 2-number vector
# [Word 1: "The", Word 2: "River", Word 3: "Bank"]
Q = torch.tensor([[1.0, 0.0], [0.0, 2.0], [0.0, 1.8]])
K = torch.tensor([[1.0, 0.0], [0.0, 2.0], [0.0, 1.8]])
V = torch.tensor([[0.5, 0.1], [2.0, 3.0], [1.9, 2.8]])

# 1. Compute dot product match scores
scores = torch.matmul(Q, K.T) / (2 ** 0.5)

# 2. Turn into percentages (attention weights)
weights = F.softmax(scores, dim=-1)

# Look at Word 3 ("Bank"): How much does it attend to "River" vs "The"?
print("Attention weights for 'Bank':")
print(f"To 'The':   {weights[2][0]*100:.1f}%")
print(f"To 'River': {weights[2][1]*100:.1f}% (High attention!)")
print(f"To itself:  {weights[2][2]*100:.1f}%")
```

---

## Key Takeaways for Beginners

- **Self-Attention** allows words in a sentence to interact with each other to capture true context.
- **Query, Key, Value (Q, K, V)** acts like a smart search engine: Query matches Keys to pull the right Values.
- **Multi-Head Attention** looks at text through multiple angles at the same time (grammar, pronouns, tone).
- It is the engine behind all modern LLMs.
