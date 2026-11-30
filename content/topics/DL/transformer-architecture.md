# Transformer Architecture

**PREREQUISITE TOPICS:** Neural Network Fundamentals, Activation Functions  
**LEARNING OUTCOMES:** Understand why Transformers replaced RNNs, how Self-Attention works intuitively, what Query, Key, and Value mean, and how Positional Encoding helps models understand word order.

---

## Why Did Transformers Change Everything?

Before Transformers (introduced in the famous 2017 paper *"Attention Is All You Need"*), state-of-the-art language models used RNNs and LSTMs.

However, RNNs had two major flaws:
1. **No parallel processing:** An RNN must read word 1, then word 2, then word 3. You cannot train on word 100 until words 1 through 99 are finished. This made training on massive web datasets painfully slow.
2. **Information bottleneck:** Even with LSTMs, information from early words gets compressed and degraded over long paragraphs.

**The Transformer breakthrough:**
Instead of reading one word at a time in sequence, the Transformer looks at **all words in the sentence at the same time** in parallel!

---

## Self-Attention: The Core Superpower

How can a model understand a sentence if it reads all words at once? Through **Self-Attention**.

Self-Attention allows each word in a sentence to look at ("attend to") every other word and decide which ones are most relevant to understanding its meaning.

### Real-World Example:
Consider this sentence:
> *"The animal didn't cross the street because **it** was too tired."*

What does the word **"it"** refer to? The animal, or the street?
- To a human, "tired" makes it obvious that "it" refers to the animal.
- Self-Attention computes an attention score between **"it"** and every other word. It assigns a huge attention weight to **"animal"** and a tiny weight to **"street"**.
- Now change the sentence to: *"The animal didn't cross the street because **it** was too wide."*
- Instantly, the attention shifts: "wide" causes **"it"** to attend strongly to **"street"**!

---

## Query, Key, and Value (Q, K, V) Made Simple

Self-Attention computes connections using three vectors for every word: **Query (Q)**, **Key (K)**, and **Value (V)**.

### The YouTube Search Analogy:
- **Query (Q):** What you type into the search bar (e.g., *"cute golden retriever puppy"*).
- **Key (K):** The title and tags of every video on YouTube.
- **Value (V):** The actual video content you watch.

In Self-Attention:
1. Every word creates a **Query** ("What context am I looking for?").
2. Every other word offers a **Key** ("Here is what kind of word I am").
3. We take the dot product between Query and Key ($Q \cdot K^T$) to calculate how well they match.
4. We convert match scores into percentages using Softmax.
5. We multiply these percentages by the **Value** vectors ($V$) to produce the word's new, context-rich representation!

### The Attention Formula:
$$\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{Q K^T}{\sqrt{d_k}}\right) V$$

*(Dividing by $\sqrt{d_k}$ keeps numbers from getting too large, avoiding vanishing gradients in the Softmax).*

---

## Multi-Head Attention

Why have just one attention calculation?

**Multi-Head Attention** runs several attention mechanisms in parallel (e.g., 8 or 16 "heads"):
- **Head 1** might focus on grammar relationships (subject and verb).
- **Head 2** might track pronouns and who they refer to.
- **Head 3** might track emotional tone or adjectives.

By combining all heads, the model gets a rich, multi-dimensional understanding of the text.

---

## Positional Encoding (Remembering Word Order)

Because the Transformer processes all words simultaneously, it has no built-in notion of which word came first or last!
To a raw Transformer, *"Dog bites man"* looks identical to *"Man bites dog"*.

To solve this, we add a special numerical stamp to each word vector called **Positional Encoding**. It injects unique sine and cosine wave signals that tell the model the exact position (1st, 2nd, 3rd...) of each word.

---

## The Complete Transformer: Encoders and Decoders

The original Transformer consists of two halves:
- **Encoder:** Reads and understands the input text (e.g. English sentence). Used by models like **BERT**.
- **Decoder:** Generates text output one token at a time (e.g. translated French sentence). Used by models like **GPT**.
- **Encoder-Decoder:** Combines both for translation and summarization (e.g. **T5**).

---

## Minimal PyTorch Self-Attention Example

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

# A toy sentence with 3 words, each represented by a 4-dimensional vector
# Shape: [batch_size=1, sequence_length=3, embedding_dim=4]
x = torch.randn(1, 3, 4)

# Linear projections for Query, Key, and Value
q_layer = nn.Linear(4, 4)
k_layer = nn.Linear(4, 4)
v_layer = nn.Linear(4, 4)

Q = q_layer(x)
K = k_layer(x)
V = v_layer(x)

# 1. Compute dot product between Q and K
scores = torch.matmul(Q, K.transpose(-2, -1)) / (4 ** 0.5)

# 2. Convert to attention weights (percentages) with Softmax
attention_weights = F.softmax(scores, dim=-1)
print("Attention weights (3x3):\n", attention_weights.squeeze(0))

# 3. Multiply weights by Values to get context-aware output
context_vectors = torch.matmul(attention_weights, V)
print("Context vectors shape:", context_vectors.shape) # [1, 3, 4]
```

---

## Key Takeaways for Beginners

- **Transformers** process entire sentences at once in parallel, making them vastly faster to train than RNNs.
- **Self-Attention** allows words to look at other words to understand context (like resolving what "it" refers to).
- **Q, K, V** works like a search engine: Query matches against Keys to retrieve Values.
- **Positional Encoding** restores the order of words so the model knows which comes first.
- The Transformer architecture powers virtually all modern AI breakthroughs, including ChatGPT, Claude, Gemini, and LLaMA.
