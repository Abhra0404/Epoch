# Transformer Architecture

**PREREQUISITE TOPICS:** Neural Network Fundamentals, Backpropagation & Gradient Flow, Self-Attention Mechanism, Linear Algebra (Dot Products, Matrix Projections)  
**LEARNING OUTCOMES:** Explain the motivation for Transformers over recurrent models, formulate Scaled Dot-Product Attention and derive the $\frac{1}{\sqrt{d_k}}$ scaling factor, construct Multi-Head Attention (MHA), evaluate Positional Encodings (Sinusoidal, Learned, RoPE), analyze the complete Encoder-Decoder architecture (Pre-LN vs Post-LN), and contrast modern variants (MQA, GQA, FlashAttention).

---

## Motivation & The Paradigm Shift

For decades, sequential modeling was dominated by recurrent neural networks (RNNs and LSTMs). However, recurrent models suffer from two foundational limitations:

1. **Sequential Compute Bottleneck:** Recurrent updates $\mathbf{h}_t = f(\mathbf{h}_{t-1}, \mathbf{x}_t)$ are inherently sequential. Evaluating a sequence of length $T$ requires $\mathcal{O}(T)$ sequential operations, preventing parallelization across time on modern GPU hardware.
2. **Long-Range Interaction Distance:** The distance that information must travel between token $i$ and token $j$ is proportional to $|i - j| = \mathcal{O}(T)$. Even with gating mechanisms, signal degradation and information loss persist across long sequences.

Introduced by Vaswani et al. in 2017 (*"Attention Is All You Need"*), the **Transformer Architecture** completely discarded recurrence and convolutions. By relying entirely on **Self-Attention**:
- All $T$ tokens are processed **simultaneously in parallel** during training.
- The interaction distance between *any two arbitrary tokens* in the sequence is constant: **$\mathcal{O}(1)$ path length**.

| Property | Recurrent Models (RNN/LSTM) | Convolutional Models (CNN) | Transformer (Self-Attention) |
|---|---|---|---|
| **Sequential Operations** | $\mathcal{O}(T)$ | $\mathcal{O}(1)$ | $\mathcal{O}(1)$ |
| **Path Length Between Tokens** | $\mathcal{O}(T)$ | $\mathcal{O}(\log_k T)$ | $\mathcal{O}(1)$ |
| **Computational Complexity per Layer** | $\mathcal{O}(T \cdot d^2)$ | $\mathcal{O}(K \cdot T \cdot d^2)$ | $\mathcal{O}(T^2 \cdot d)$ |

---

## Scaled Dot-Product Attention

The core computational primitive of the Transformer is **Scaled Dot-Product Attention**.

```
                Queries (Q)    Keys (K)
                     \          /
                      v        v
                   [ MatMul: Q * K^T ]
                           |
                           v
                     [ Scale: / sqrt(d_k) ]
                           |
                           v
                   [ Mask (Optional) ]
                           |
                           v
                      [ Softmax ]
                           |
                           v
               Weights    Values (V)
                   \        /
                    v      v
                 [ MatMul: A * V ]
                           |
                           v
                       Output
```

### The Query, Key, Value Abstraction
Inspired by information retrieval systems:
- **Query ($\mathbf{Q}$):** What a token is searching for.
- **Key ($\mathbf{K}$):** What a token contains / offers to matching queries.
- **Value ($\mathbf{V}$):** The actual informational content retrieved if a query matches a key.

Given an input matrix $\mathbf{X} \in \mathbb{R}^{T \times d_{\text{model}}}$, linear projections create the three matrices:
$$\mathbf{Q} = \mathbf{X} \mathbf{W}_Q, \quad \mathbf{K} = \mathbf{X} \mathbf{W}_K, \quad \mathbf{V} = \mathbf{X} \mathbf{W}_V$$
where $\mathbf{W}_Q, \mathbf{W}_K \in \mathbb{R}^{d_{\text{model}} \times d_k}$ and $\mathbf{W}_V \in \mathbb{R}^{d_{\text{model}} \times d_v}$.

### Mathematical Formulation
$$\text{Attention}(\mathbf{Q}, \mathbf{K}, \mathbf{V}) = \text{softmax}\left( \frac{\mathbf{Q} \mathbf{K}^T}{\sqrt{d_k}} \right) \mathbf{V}$$

1. **Similarity Scores:** The dot product $\mathbf{Q}\mathbf{K}^T \in \mathbb{R}^{T \times T}$ calculates the pairwise compatibility score between every query $i$ and every key $j$.
2. **Scaling Factor $\frac{1}{\sqrt{d_k}}$:** Scales dot products to stabilize gradients.
3. **Softmax Normalization:** Converts raw affinity scores into non-negative weights that sum to 1 across rows ($\mathbf{A}_{i, :} = \text{softmax}(\dots) \in [0, 1]^T$).
4. **Weighted Combination:** Multiplies attention weights by $\mathbf{V}$, generating an attention-weighted contextual representation for every token.

---

### Mathematical Proof: Why the $\frac{1}{\sqrt{d_k}}$ Scaling Factor is Necessary

Assume the components of query vector $\mathbf{q} \in \mathbb{R}^{d_k}$ and key vector $\mathbf{k} \in \mathbb{R}^{d_k}$ are independent and identically distributed (i.i.d.) random variables with zero mean and unit variance:
$$\mathbb{E}[q_i] = 0, \quad \operatorname{Var}(q_i) = 1, \quad \mathbb{E}[k_i] = 0, \quad \operatorname{Var}(k_i) = 1$$

The dot product is the sum of $d_k$ independent terms:
$$S = \mathbf{q} \cdot \mathbf{k} = \sum_{i=1}^{d_k} q_i k_i$$

Calculating the expectation and variance of the product $q_i k_i$:
$$\mathbb{E}[q_i k_i] = \mathbb{E}[q_i] \mathbb{E}[k_i] = 0$$
$$\operatorname{Var}(q_i k_i) = \mathbb{E}[(q_i k_i)^2] - (\mathbb{E}[q_i k_i])^2 = \mathbb{E}[q_i^2] \mathbb{E}[k_i^2] - 0 = \operatorname{Var}(q_i) \operatorname{Var}(k_i) = 1 \times 1 = 1$$

Since all $d_k$ terms are independent, variances add linearly:
$$\operatorname{Var}(S) = \operatorname{Var}\left( \sum_{i=1}^{d_k} q_i k_i \right) = \sum_{i=1}^{d_k} \operatorname{Var}(q_i k_i) = d_k$$
$$\operatorname{Standard Deviation}(S) = \sqrt{d_k}$$

#### The Consequence of Large $d_k$:
If $d_k$ is large (e.g., $d_k = 64$ or $128$), the dot products grow large in magnitude ($|S| \sim \sqrt{64} = 8$).
When passed into the Softmax function:
$$\text{softmax}(\mathbf{z})_i = \frac{e^{z_i}}{\sum_j e^{z_j}}$$
Large inputs push the softmax into regions with extremely small gradients ($\frac{\partial \text{softmax}}{\partial z} \approx 0$), causing the vanishing gradient problem during backpropagation.

Dividing by $\sqrt{d_k}$ normalizes the variance:
$$\operatorname{Var}\left( \frac{\mathbf{q} \cdot \mathbf{k}}{\sqrt{d_k}} \right) = \frac{1}{d_k} \operatorname{Var}(\mathbf{q} \cdot \mathbf{k}) = \frac{d_k}{d_k} = 1$$
This keeps the input to Softmax within an active dynamic range, ensuring stable gradient flow regardless of projection dimension.

---

## Multi-Head Attention (MHA)

Rather than performing a single attention function with dimension $d_{\text{model}}$, **Multi-Head Attention** projects queries, keys, and values $h$ times with distinct, learnable linear projections into lower-dimensional subspaces of size $d_k = d_{\text{model}} / h$.

```
                      Input (X)
             /           |           \
            v            v            v
        [Head 1]      [Head 2]     [Head h]
      (Attention)   (Attention)   (Attention)
            \            |            /
             v           v           v
             [ Concatenate: Concat(head_1, ..., head_h) ]
                         |
                         v
                [ Output Projection: W_O ]
                         |
                         v
                       Output
```

### Mathematical Formulation
$$\text{MultiHead}(\mathbf{Q}, \mathbf{K}, \mathbf{V}) = \text{Concat}(\text{head}_1, \dots, \text{head}_h) \mathbf{W}^O$$
where each head is computed independently:
$$\text{head}_i = \text{Attention}\left( \mathbf{Q} \mathbf{W}_i^Q, \; \mathbf{K} \mathbf{W}_i^K, \; \mathbf{V} \mathbf{W}_i^V \right)$$

Parameter dimensions:
- $\mathbf{W}_i^Q \in \mathbb{R}^{d_{\text{model}} \times d_k}$
- $\mathbf{W}_i^K \in \mathbb{R}^{d_{\text{model}} \times d_k}$
- $\mathbf{W}_i^V \in \mathbb{R}^{d_{\text{model}} \times d_v}$
- $\mathbf{W}^O \in \mathbb{R}^{h d_v \times d_{\text{model}}}$

### Why Multi-Head is Superior to Single-Head:
A single attention head averages all information into a single distribution, forcing the model to focus on only one type of relationship at a time. Multi-Head Attention allows the model to simultaneously attend to information from different representation subspaces:
- Head 1 may track grammatical subject-verb agreement.
- Head 2 may track pronoun coreference ("it" $\to$ "the dog").
- Head 3 may track lexical semantic similarities.
- Head 4 may track localized positional adjacency.

---

## Positional Encoding

Self-attention is mathematically **permutation-equivariant**:
$$\text{Attention}(\mathbf{P}\mathbf{X}) = \mathbf{P} \cdot \text{Attention}(\mathbf{X})$$
where $\mathbf{P}$ is any permutation matrix. If the input words are scrambled into random order, the output representations are identical, simply permuted by the same order. 

Because word order is vital to human language ("dog bites man" vs. "man bites dog"), positional information must be explicitly injected into the input embeddings:

$$\mathbf{E}_{\text{final}} = \mathbf{E}_{\text{token}} + \mathbf{P}$$

### 1. Sinusoidal Positional Encoding (Vaswani et al., 2017)
Generates deterministic geometric wave patterns across dimensions:

$$PE_{(pos, 2i)} = \sin\left( \frac{pos}{10000^{2i / d_{\text{model}}}} \right)$$
$$PE_{(pos, 2i+1)} = \cos\left( \frac{pos}{10000^{2i / d_{\text{model}}}} \right)$$

where $pos$ is token position ($0, 1, \dots, T-1$) and $i$ is the dimension index ($0, \dots, d_{\text{model}}/2 - 1$).
- **Linear Shift Property:** For any fixed offset $k$, $PE_{pos+k}$ can be represented as a linear function of $PE_{pos}$ via trigonometric angle addition formulas ($\sin(\alpha + \beta) = \sin\alpha\cos\beta + \cos\alpha\sin\beta$). This allows the model to learn relative positional relationships easily.

### 2. Learned Positional Embeddings
Used in BERT and GPT-2. Positions $0, 1, \dots, N$ are assigned learnable parameter vectors optimized via gradient descent. While flexible, learned embeddings cannot extrapolate beyond the maximum sequence length seen during pre-training.

### 3. Rotary Position Embedding (RoPE; Su et al., 2021)
Standard in modern LLMs (LLaMA, Mistral, PaLM). RoPE incorporates position by **rotating** the query and key vectors in the 2D complex plane by an angle proportional to their temporal position $m$:

$$\mathbf{q}_m = \mathbf{R}_{\Theta, m}^d \mathbf{W}_Q \mathbf{x}_m, \quad \mathbf{k}_n = \mathbf{R}_{\Theta, n}^d \mathbf{W}_K \mathbf{x}_n$$
The resulting inner product $\langle \mathbf{q}_m, \mathbf{k}_n \rangle$ depends strictly on the relative distance $m - n$, enabling natural length generalization and superior context window scaling.

---

## Complete Encoder & Decoder Architecture

```
         ENCODER BLOCK                        DECODER BLOCK
      +------------------+                 +------------------+
      |  Output Embeds   |                 | Target Embeds    |
      +--------+---------+                 +--------+---------+
               |                                    |
               v                                    v
      [ + Positional Enc ]                 [ + Positional Enc ]
               |                                    |
               v                                    v
     +--> [ Multi-Head ]                  +--> [ Masked Multi-Head ]
     |    (Self-Attention)                |    (Causal Self-Attn)
     |         |                                    |
     +---(+)--[LayerNorm]                 +---(+)--[LayerNorm]
          |                                    |
     +----+                               +----+
     |         |                          |    |
     |    [ Feed-Forward ]                |    v
     |    (MLP / SwiGLU)                  |  [ Multi-Head ] <=== Cross-Attention
     |         |                          |  (Cross-Attn)        (Keys/Values from
     +---(+)--[LayerNorm]                 |    |                  Encoder Output)
          |                               +---(+)--[LayerNorm]
          v                                    |
       (To Decoder)                       +----+
                                          |    |
                                          |    v
                                          |  [ Feed-Forward ]
                                          |    |
                                          +---(+)--[LayerNorm]
                                               |
                                               v
                                          [ Linear + Softmax ]
```

### 1. The Encoder
Composed of a stack of $N$ identical layers (typically $N = 6, 12, 32$). Each layer has two sub-components:
1. **Multi-Head Self-Attention:** Allows tokens to gather bidirectional context from all other tokens in the sequence.
2. **Feed-Forward Network (FFN):** Applies two linear transformations separated by a non-linear activation independently to each position:
   $$\text{FFN}(\mathbf{x}) = \max(0, \mathbf{x}\mathbf{W}_1 + \mathbf{b}_1)\mathbf{W}_2 + \mathbf{b}_2$$
   Typically, the intermediate hidden dimension expands to $4 \times d_{\text{model}}$.

### 2. The Decoder
Designed for auto-regressive generation. Contains three sub-components per layer:
1. **Masked Multi-Head Self-Attention:** Prevents positions from attending to future tokens.
2. **Cross-Attention (Encoder-Decoder Attention):** Queries ($\mathbf{Q}$) originate from the previous decoder layer, while Keys ($\mathbf{K}$) and Values ($\mathbf{V}$) originate from the final output of the Encoder. This allows the decoder to extract relevant information from the source sequence.
3. **Feed-Forward Network (FFN).**

---

### 3. Causal / Look-Ahead Masking
During auto-regressive generation, token $t$ can only depend on previous tokens $1, \dots, t-1$. During training, to process the entire sequence in parallel without leaking future ground-truth tokens, a **causal mask** $\mathbf{M}$ is added to the attention scores prior to softmax:

$$M_{i, j} = \begin{cases} 0 & \text{if } j \le i \\ -\infty & \text{if } j > i \end{cases}$$

$$\mathbf{A}_{\text{masked}} = \text{softmax}\left( \frac{\mathbf{Q}\mathbf{K}^T}{\sqrt{d_k}} + \mathbf{M} \right)$$

Because $e^{-\infty} = 0$, all future attention weights are set to exact zero, preventing information leakage from future tokens.

---

### 4. Normalization: Post-LN vs. Pre-LN & RMSNorm
- **Post-LN (Original Transformer):** $\mathbf{x}_{l+1} = \text{LayerNorm}(\mathbf{x}_l + \text{SubLayer}(\mathbf{x}_l))$. Gradients through un-normalized residual paths require careful learning rate warmup to avoid early divergence.
- **Pre-LN (Modern Standard):** $\mathbf{x}_{l+1} = \mathbf{x}_l + \text{SubLayer}(\text{LayerNorm}(\mathbf{x}_l))$. The identity residual path is completely clean, stabilizing gradients and allowing robust training without sensitive warmup tuning.
- **RMSNorm (Root Mean Square Normalization; Zhang & Sennrich, 2019):** Simplifies LayerNorm by enforcing scaling invariance without computing mean offsets:
  $$\bar{a}_i = \frac{a_i}{\text{RMS}(\mathbf{a})} g_i, \quad \text{where } \text{RMS}(\mathbf{a}) = \sqrt{\frac{1}{d} \sum_{i=1}^d a_i^2}$$
  Saves $7-10\%$ compute time per layer without degrading accuracy.

---

## Attention Variants & Modern Innovations

### 1. Multi-Query Attention (MQA) & Grouped-Query Attention (GQA)
During LLM auto-regressive inference, caching previous Key and Value vectors (**KV Cache**) consumes massive GPU memory bandwidth.

```
Multi-Head Attention (MHA):     Grouped-Query Attention (GQA):    Multi-Query Attention (MQA):
Queries: [Q1] [Q2] [Q3] [Q4]    Queries: [Q1] [Q2] [Q3] [Q4]     Queries: [Q1] [Q2] [Q3] [Q4]
Keys:    [K1] [K2] [K3] [K4]    Keys:        [K1]       [K2]     Keys:               [K1]
Values:  [V1] [V2] [V3] [V4]    Values:      [V1]       [V2]     Values:             [V1]
```

- **MHA:** $h$ Query heads, $h$ Key heads, $h$ Value heads.
- **MQA (Shazeer, 2019):** $h$ Query heads share a **single** Key head and **single** Value head, reducing KV cache size by a factor of $h$.
- **GQA (Ainslie et al., 2023):** Divides query heads into $G$ groups, with each group sharing one Key and Value head. Interpolates between MHA accuracy and MQA speed (standard in LLaMA-2/3, Mistral).

### 2. FlashAttention (Dao et al., 2022)
Standard attention materializes the intermediate $T \times T$ attention matrix in slow GPU High-Bandwidth Memory (HBM), causing a memory I/O bottleneck.
**FlashAttention** computes exact attention using **tiling**:
- Loads blocks of $\mathbf{Q}, \mathbf{K}, \mathbf{V}$ into fast on-chip GPU SRAM.
- Computes partial softmax normalizations incrementally using the online softmax trick.
- Never writes the full $T \times T$ matrix to HBM, achieving $2-4\times$ speedups and reducing memory complexity from $\mathcal{O}(T^2)$ to $\mathcal{O}(T)$.
