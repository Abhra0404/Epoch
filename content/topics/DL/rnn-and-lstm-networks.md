# RNN & LSTM Networks

**PREREQUISITE TOPICS:** Neural Network Fundamentals, Backpropagation & Gradient Flow, Activation Functions  
**LEARNING OUTCOMES:** Formulate the recurrence equations of Vanilla RNNs, derive Backpropagation Through Time (BPTT), prove the mathematical mechanics of vanishing and exploding gradients in recurrent loops, analyze the LSTM gating architecture and Constant Error Carousel, contrast LSTMs with GRUs, and understand the architectural bottleneck that led to Transformers.

---

## Sequential Data Modeling & The Vanilla RNN

Standard feedforward networks operate under the assumption that all input samples are independent and identically distributed (i.i.d.). This assumption breaks down when modeling **sequential data** (such as natural language, time-series, audio, and biological sequences), where:
1. The interpretation of a token or data point depends fundamentally on preceding context.
2. Sequences exhibit arbitrary and varying lengths $T$.
3. Statistical patterns and grammatical dependencies occur across different positions in time.

A **Recurrent Neural Network (RNN)** handles sequential dependencies by maintaining an internal **hidden state vector** $\mathbf{h}_t \in \mathbb{R}^{d_h}$ that acts as a working memory, updated at each discrete time step $t$.

```
     y_1            y_2            y_t            y_T
      ^              ^              ^              ^
      | W_hy         | W_hy         | W_hy         | W_hy
    [h_1] --W_hh--> [h_2] -- ... -> [h_t] -- ... -> [h_T]
      ^              ^              ^              ^
      | W_xh         | W_xh         | W_xh         | W_xh
     x_1            x_2            x_t            x_T
```

### Mathematical Formulation

Given an input sequence $\mathbf{X} = (\mathbf{x}_1, \mathbf{x}_2, \dots, \mathbf{x}_T)$ with $\mathbf{x}_t \in \mathbb{R}^{d_{in}}$:

1. **Recurrent Hidden State Update:**
   $$\mathbf{h}_t = \tanh\left( \mathbf{W}_{hh} \mathbf{h}_{t-1} + \mathbf{W}_{xh} \mathbf{x}_t + \mathbf{b}_h \right)$$
   where:
   - $\mathbf{W}_{xh} \in \mathbb{R}^{d_h \times d_{in}}$ maps the current input to the hidden space.
   - $\mathbf{W}_{hh} \in \mathbb{R}^{d_h \times d_h}$ maps the previous hidden state to the current hidden space.
   - $\mathbf{b}_h \in \mathbb{R}^{d_h}$ is the shared bias vector.
   - $\mathbf{h}_0$ is typically initialized to $\mathbf{0}$.
2. **Output Emission (Per Time Step):**
   $$\hat{\mathbf{y}}_t = \text{softmax}\left( \mathbf{W}_{hy} \mathbf{h}_t + \mathbf{b}_y \right)$$
   where $\mathbf{W}_{hy} \in \mathbb{R}^{d_{out} \times d_h}$ and $\mathbf{b}_y \in \mathbb{R}^{d_{out}}$.

### Parameter Sharing Across Time
A defining characteristic of RNNs is that the weight matrices $(\mathbf{W}_{xh}, \mathbf{W}_{hh}, \mathbf{W}_{hy})$ and biases are **strictly identical at every time step $t$**. This parameter sharing allows the network to process sequences of arbitrary length and recognize patterns regardless of their temporal position.

---

## Backpropagation Through Time (BPTT)

To optimize recurrent parameters, the network is unrolled across all $T$ time steps into a computational graph. The cumulative sequence loss $\mathcal{L}$ is the sum of per-step losses:

$$\mathcal{L} = \sum_{t=1}^{T} \mathcal{L}_t\left( \hat{\mathbf{y}}_t, \mathbf{y}_t \right)$$

### Unrolling the Recurrent Gradient

To compute the gradient with respect to the recurrent weight matrix $\mathbf{W}_{hh}$, we apply the multivariate chain rule across all temporal paths:

$$\frac{\partial \mathcal{L}}{\partial \mathbf{W}_{hh}} = \sum_{t=1}^{T} \frac{\partial \mathcal{L}_t}{\partial \mathbf{W}_{hh}}$$

Because $\mathbf{h}_t$ depends on $\mathbf{h}_{t-1}$, which in turn depends on $\mathbf{h}_{t-2}$ and so on, evaluating $\frac{\partial \mathcal{L}_t}{\partial \mathbf{W}_{hh}}$ requires unrolling back through all prior time steps $k \le t$:

$$\frac{\partial \mathcal{L}_t}{\partial \mathbf{W}_{hh}} = \sum_{k=1}^{t} \frac{\partial \mathcal{L}_t}{\partial \mathbf{h}_t} \frac{\partial \mathbf{h}_t}{\partial \mathbf{h}_k} \frac{\partial \mathbf{h}_k}{\partial \mathbf{W}_{hh}}$$

The temporal Jacobian term $\frac{\partial \mathbf{h}_t}{\partial \mathbf{h}_k}$ decomposes into a chain of single-step transitions:

$$\frac{\partial \mathbf{h}_t}{\partial \mathbf{h}_k} = \prod_{j=k+1}^{t} \frac{\partial \mathbf{h}_j}{\partial \mathbf{h}_{j-1}}$$

For the Vanilla RNN recurrence $\mathbf{h}_j = \tanh(\mathbf{z}_j)$:
$$\frac{\partial \mathbf{h}_j}{\partial \mathbf{h}_{j-1}} = \mathbf{W}_{hh}^T \operatorname{diag}\left( 1 - \tanh^2(\mathbf{z}_j) \right)$$

---

## The Fundamental Failure of Vanilla RNNs

The repeated product of Jacobians over $t - k$ steps is the root cause of the **vanishing and exploding gradient problem** in recurrent models:

$$\frac{\partial \mathbf{h}_t}{\partial \mathbf{h}_k} = \prod_{j=k+1}^{t} \mathbf{W}_{hh}^T \operatorname{diag}\left( 1 - \mathbf{h}_j^2 \right)$$

### Mathematical Analysis:
Let $\gamma$ bound the maximum singular value of the Jacobian: $\left\| \frac{\partial \mathbf{h}_j}{\partial \mathbf{h}_{j-1}} \right\| \le \gamma$.
- By the submultiplicative property of matrix norms:
  $$\left\| \frac{\partial \mathbf{h}_t}{\partial \mathbf{h}_k} \right\| \le \prod_{j=k+1}^{t} \left\| \frac{\partial \mathbf{h}_j}{\partial \mathbf{h}_{j-1}} \right\| \le \gamma^{t - k}$$
- **Vanishing Gradients ($\gamma < 1$):**
  Since $\tanh'(z) = 1 - \tanh^2(z) \in (0, 1]$, if the eigenvalues of $\mathbf{W}_{hh}$ satisfy $\lambda < 1$, $\gamma$ is strictly less than 1. As the temporal distance $t - k$ grows (e.g., $t - k = 50$), $\gamma^{50} \to 0$. The gradient contribution from time step $t$ back to time step $k$ vanishes to zero. The network becomes **temporally amnesic**, unable to learn dependencies spanning more than $\sim 10$ steps.
- **Exploding Gradients ($\gamma > 1$):**
  If the spectral radius of $\mathbf{W}_{hh}$ exceeds 1, the product grows exponentially ($\gamma^{t-k} \to \infty$), resulting in overflow (`NaN`) during training.

While exploding gradients can be managed using **Gradient Norm Clipping**, vanishing gradients require a structural architectural remedy.

---

## Long Short-Term Memory (LSTM) Networks

To solve vanishing gradients across long temporal delays, Sepp Hochreiter and Jürgen Schmidhuber (1997) introduced the **Long Short-Term Memory (LSTM)** architecture.

The core innovation of the LSTM is the introduction of a dedicated linear state called the **Cell State** ($\mathbf{c}_t \in \mathbb{R}^{d_h}$), which acts as an error conveyor belt (**Constant Error Carousel**). The cell state runs straight down the entire chain with only minor linear interactions, allowing gradients to flow backward through time without exponential attenuation.

```
       c_{t-1} --------------[ x ]----------------------------(+)-------------> c_t
                               |                               ^
                               | (f_t)                         | (i_t * c~_t)
                               |                        [ x ]--+
                               |                         ^
                               |             +-----------+-----------+
                               |             |                       |
                               |          (i_t)                   (c~_t)
       h_{t-1} ----+---------[ s ]       [ s ]                   [tanh]      [ s ] (o_t)
                   |           |           |                       |           |
                   |           +-----------+-----------+-----------+           |
                   |                                   |                       v
                   +---------------------------------[+]---------------------[ x ]---> h_t
                   |                                                           |
          x_t -----+                                                        [tanh]
```

### Full Mathematical Gate Formulations

At time step $t$, the LSTM receives input $\mathbf{x}_t$, previous hidden state $\mathbf{h}_{t-1}$, and previous cell state $\mathbf{c}_{t-1}$. In standard implementations, the input and previous hidden state are concatenated: $\mathbf{u}_t = [\mathbf{h}_{t-1}; \mathbf{x}_t] \in \mathbb{R}^{d_h + d_{in}}$.

1. **Forget Gate ($\mathbf{f}_t$):** Determines what proportion of information to discard from the previous cell state $\mathbf{c}_{t-1}$:
   $$\mathbf{f}_t = \sigma\left( \mathbf{W}_f \mathbf{u}_t + \mathbf{b}_f \right) \in (0, 1)^{d_h}$$
   *(If $f_{t, j} \approx 0$, the $j$-th memory cell is completely flushed; if $f_{t, j} \approx 1$, it is fully retained).*

2. **Input Gate ($\mathbf{i}_t$):** Decides which dimensions of the cell state will be updated:
   $$\mathbf{i}_t = \sigma\left( \mathbf{W}_i \mathbf{u}_t + \mathbf{b}_i \right) \in (0, 1)^{d_h}$$

3. **Candidate Cell State ($\tilde{\mathbf{c}}_t$):** Creates a candidate vector of new information to add to the cell state:
   $$\tilde{\mathbf{c}}_t = \tanh\left( \mathbf{W}_c \mathbf{u}_t + \mathbf{b}_c \right) \in (-1, 1)^{d_h}$$

4. **Cell State Update ($\mathbf{c}_t$):** Combines the gated old memory with the gated new candidate memory via **linear addition**:
   $$\mathbf{c}_t = \mathbf{f}_t \odot \mathbf{c}_{t-1} + \mathbf{i}_t \odot \tilde{\mathbf{c}}_t$$
   *Crucial mathematical insight:* Because this update is **additive**, the derivative $\frac{\partial \mathbf{c}_t}{\partial \mathbf{c}_{t-1}} = \mathbf{f}_t$. If the network learns to keep the forget gate open ($\mathbf{f} \approx \mathbf{1}$), the gradient flows backward across hundreds of time steps with zero attenuation!

5. **Output Gate ($\mathbf{o}_t$):** Determines what filtered version of the cell state is emitted to the hidden state:
   $$\mathbf{o}_t = \sigma\left( \mathbf{W}_o \mathbf{u}_t + \mathbf{b}_o \right) \in (0, 1)^{d_h}$$

6. **Hidden State Emission ($\mathbf{h}_t$):**
   $$\mathbf{h}_t = \mathbf{o}_t \odot \tanh\left( \mathbf{c}_t \right) \in (-1, 1)^{d_h}$$

---

## Gated Recurrent Units (GRU)

Introduced by Kyunghyun Cho et al. (2014), the **Gated Recurrent Unit (GRU)** is a simplified variant of the LSTM that eliminates the separate cell state, maintaining only a single hidden state $\mathbf{h}_t$.

```
       h_{t-1} ------------[ x ]-----------------------------(+)-------------> h_t
                             |                                ^
                             | (1 - z_t)                      | (z_t * h~_t)
                             |                         [ x ]--+
                             |                          ^
                             |             +------------+
                             |             | (z_t)      | (h~_t)
                             |          [  s  ]       [tanh]
                             |             |            ^
                             |             |            |
                         [  s  ] (r_t)     |            |
                             |             |            |
                             v             |            |
       h_{t-1} ------------[ x ]-----------+            |
                             |                          |
                             +--------------------------+
                             |
          x_t ---------------+
```

### Mathematical Equations

1. **Reset Gate ($\mathbf{r}_t$):** Determines how much of the previous memory to forget when computing candidate state:
   $$\mathbf{r}_t = \sigma\left( \mathbf{W}_r [\mathbf{h}_{t-1}; \mathbf{x}_t] + \mathbf{b}_r \right)$$
2. **Update Gate ($\mathbf{z}_t$):** Acts simultaneously as both forget and input gate:
   $$\mathbf{z}_t = \sigma\left( \mathbf{W}_z [\mathbf{h}_{t-1}; \mathbf{x}_t] + \mathbf{b}_z \right)$$
3. **Candidate Hidden State ($\tilde{\mathbf{h}}_t$):**
   $$\tilde{\mathbf{h}}_t = \tanh\left( \mathbf{W}_h [\mathbf{r}_t \odot \mathbf{h}_{t-1}; \mathbf{x}_t] + \mathbf{b}_h \right)$$
4. **Hidden State Interpolation ($\mathbf{h}_t$):**
   $$\mathbf{h}_t = (1 - \mathbf{z}_t) \odot \mathbf{h}_{t-1} + \mathbf{z}_t \odot \tilde{\mathbf{h}}_t$$

### LSTM vs. GRU Comparison
- **Parameters:** A standard LSTM has 4 gate projections ($4 \times d_h(d_h + d_{in})$), whereas a GRU has only 3 gate projections ($3 \times d_h(d_h + d_{in})$)—yielding a **$25\%$ reduction in parameter count** and faster training.
- **Empirical Performance:** GRUs train faster and frequently perform on par with LSTMs on small to medium datasets; LSTMs retain an advantage on tasks requiring long-range count tracking or complex nested memory manipulation.

---

## Architectural Topologies & Limitations

### 1. Bidirectional RNNs / LSTMs (Schuster & Paliwal, 1997)
In non-causal tasks (such as named entity recognition or sentiment analysis), context from future tokens is just as informative as context from past tokens. A **Bidirectional LSTM (BiLSTM)** runs two separate recurrent passes:
- A forward pass: $\overrightarrow{\mathbf{h}}_t = \text{LSTM}_{\text{fwd}}(\mathbf{x}_t, \overrightarrow{\mathbf{h}}_{t-1})$
- A backward pass: $\overleftarrow{\mathbf{h}}_t = \text{LSTM}_{\text{bwd}}(\mathbf{x}_t, \overleftarrow{\mathbf{h}}_{t+1})$

The representation at time step $t$ is the concatenation of both directions:
$$\mathbf{h}_t = \left[ \overrightarrow{\mathbf{h}}_t \;;\; \overleftarrow{\mathbf{h}}_t \right] \in \mathbb{R}^{2d_h}$$

---

### 2. Sequence-to-Sequence (Seq2Seq) & The Information Bottleneck
In sequence transduction tasks (such as Machine Translation), an **Encoder-Decoder** architecture is used:
- The **Encoder RNN** consumes the source sequence $(\mathbf{x}_1, \dots, \mathbf{x}_T)$ and summarizes the entire input into a single final hidden vector $\mathbf{h}_T$ (the **context vector** $\mathbf{c}$).
- The **Decoder RNN** generates the target sequence auto-regressively initialized from $\mathbf{c}$.

#### The Information Bottleneck
Compressing a 100-word sentence with rich semantic subtleties into a single fixed-dimensional vector $\mathbf{c} \in \mathbb{R}^{512}$ causes severe degradation on long sentences. The network simply runs out of information capacity.

---

### 3. The Fundamental Hardware Bottleneck: Why Recurrence Was Replaced
Despite solving vanishing gradients, LSTMs have a fatal structural constraint:

$$\mathbf{h}_t = f(\mathbf{h}_{t-1}, \mathbf{x}_t)$$

- **Sequential Dependency:** Computing $\mathbf{h}_t$ strictly requires that $\mathbf{h}_{t-1}$ has already been calculated.
- **Inability to Parallelize:** Operations across sequence length $T$ cannot be executed simultaneously on modern parallel GPU clusters. A sequence of 4096 tokens requires 4096 sequential kernel launches.
- **Effective Path Length:** Although the constant error carousel mitigates decay, the interaction path between token 1 and token $T$ is still of order $\mathcal{O}(T)$.

These fundamental limitations motivated the invention of the **Transformer Architecture**, which replaces temporal recurrence with self-attention—enabling complete sequence parallelization and an effective path length of $\mathcal{O}(1)$.
