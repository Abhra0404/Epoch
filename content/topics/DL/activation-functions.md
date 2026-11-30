# Activation Functions

**PREREQUISITE TOPICS:** Neural Network Fundamentals, Backpropagation & Gradient Flow, Calculus (Derivatives, Limits)  
**LEARNING OUTCOMES:** Analyze the mathematical requirements of activation functions, contrast classical saturating functions (Sigmoid, Tanh) with rectified units (ReLU, Leaky ReLU, PReLU), evaluate modern smooth and gated activations (GELU, SwiGLU) used in LLMs, select appropriate output layer activations, and mitigate vanishing gradients and dying neurons.

---

## Theoretical Purpose & Desirable Mathematical Properties

An activation function performs an element-wise mapping $\sigma: \mathbb{R} \to \mathbb{R}$ on a neuron's pre-activation $z = \mathbf{w}^T \mathbf{x} + b$. Its primary role is to introduce **non-linearity** into the network, preventing multi-layer architectures from mathematically collapsing into a single linear regression model.

Beyond providing non-linearity, an activation function is evaluated on several mathematical and empirical criteria:

1. **Non-Saturation / Gradient Preservation:** A function is saturating if its derivative approaches zero as the input magnitude grows large:
   $$\lim_{z \to +\infty} \sigma'(z) = 0 \quad \text{or} \quad \lim_{z \to -\infty} \sigma'(z) = 0$$
   Non-saturating functions preserve large gradients during backpropagation, preventing the vanishing gradient problem.
2. **Zero-Centered Outputs:** If the outputs of an activation function are strictly positive ($\sigma(z) > 0$), all incoming inputs to the subsequent layer share the same sign. As derived in backpropagation:
   $$\frac{\partial \mathcal{L}}{\partial W_{ij}} = \delta_i a_j$$
   Since $a_j > 0$ for all $j$, all weight gradients $\frac{\partial \mathcal{L}}{\partial W_{ij}}$ for a given neuron $i$ share the sign of $\delta_i$. This forces all weights connecting to neuron $i$ to either increase or decrease simultaneously during an update step, causing inefficient **zig-zagging** dynamics in parameter space.
3. **Smooth Differentiability:** Differentiability everywhere simplifies gradient-based optimization. While functions with non-differentiable kinks (like ReLU at $z = 0$) can be optimized using subgradient calculus, continuously smooth functions generally provide smoother loss landscapes.
4. **Computational Efficiency:** Because activation functions are evaluated hundreds of millions of times per forward and backward pass, functions requiring transcendental operations ($\exp$, $\log$, $\sin$) incur higher computational overhead than simple thresholding operations ($\max(0, z)$).

---

## Classical Saturating Activations

Prior to 2012, neural networks predominantly used sigmoidal curves inspired by biological cumulative distribution functions.

### 1. The Sigmoid (Logistic) Function

$$\sigma(z) = \frac{1}{1 + e^{-z}} = \frac{e^z}{e^z + 1}$$

- **Range:** $(0, 1)$
- **Derivative:**
  $$\sigma'(z) = \frac{d}{dz} \left( (1 + e^{-z})^{-1} \right) = -(1 + e^{-z})^{-2} (-e^{-z}) = \frac{1}{1 + e^{-z}} \cdot \frac{e^{-z}}{1 + e^{-z}} = \sigma(z) (1 - \sigma(z))$$
- **Maximum Derivative Value:** At $z = 0$, $\sigma(0) = 0.5$, yielding $\sigma'(0) = 0.5 \times 0.5 = 0.25$.

#### Critical Limitations:
1. **Severe Gradient Vanishing:** Because the derivative is strictly bounded by $0 < \sigma'(z) \le 0.25$, backpropagating through $L$ successive sigmoid layers attenuates the gradient signal by at least $(0.25)^L$. For an 8-layer network, $(0.25)^8 \approx 1.5 \times 10^{-5}$, halting learning in early layers.
2. **Saturation:** For $|z| > 4$, $\sigma(z)$ is asymptotically flat ($0$ or $1$). The derivative $\sigma'(z) \approx 0$, effectively destroying gradient flow through saturated neurons.
3. **Non-Zero Centered:** Outputs are strictly positive ($\sigma(z) \in (0, 1)$), inducing the zig-zag parameter update problem in deep feedforward stacks.
- **Modern Role:** Exclusively reserved for the **output layer** in binary classification and multi-label classification tasks.

### 2. The Hyperbolic Tangent (Tanh) Function

$$\tanh(z) = \frac{e^z - e^{-z}}{e^z + e^{-z}} = 2\sigma(2z) - 1$$

- **Range:** $(-1, 1)$
- **Derivative:**
  $$\tanh'(z) = 1 - \tanh^2(z)$$
- **Maximum Derivative Value:** At $z = 0$, $\tanh(0) = 0$, yielding $\tanh'(0) = 1.0$.

#### Analysis:
- **Zero-Centered Advantage:** Because $\tanh(0) = 0$ and its range is symmetric around zero, the expected value of activations is close to zero. This resolves the systematic sign bias of the sigmoid function, allowing gradients to update weights in different directions simultaneously.
- **Persistent Saturation:** While its maximum derivative is $1.0$ (four times stronger than sigmoid at the origin), $\tanh(z)$ still saturates rapidly for $|z| > 2.5$, where $\tanh'(z) \to 0$. As a result, deep feedforward networks with Tanh activations still suffer from vanishing gradients.
- **Modern Role:** Frequently utilized in recurrent architectures (RNNs and LSTMs) to bound the cell state and hidden state values within $[-1, 1]$.

---

## Rectified Linear Units (ReLU) & Variants

The adoption of the **Rectified Linear Unit (ReLU)** (Nair & Hinton, 2010; popularized by AlexNet in 2012) was the primary catalyst enabling the training of very deep networks without vanishing gradients.

### 1. Standard ReLU

$$\text{ReLU}(z) = \max(0, z) = \begin{cases} z & \text{if } z > 0 \\ 0 & \text{if } z \le 0 \end{cases}$$

- **Derivative:**
  $$\text{ReLU}'(z) = \begin{cases} 1 & \text{if } z > 0 \\ 0 & \text{if } z < 0 \end{cases}$$
  *(At $z = 0$, the subgradient is defined as any value in the interval $[0, 1]$; implementations conventionally adopt $0$ or $1$).*

#### Advantages:
1. **Non-Saturating Gradient Flow:** For all $z > 0$, the gradient is exactly $1.0$. Gradients pass through active neurons with zero attenuation, regardless of network depth.
2. **Computational Speed:** Requires only a single hardware comparison instruction (`fmax`), completely eliminating transcendental function evaluations.
3. **Biological & Representation Sparsity:** Any neuron receiving $z \le 0$ outputs an exact $0$. This induces sparse representations, where only a meaningful subset of neurons activate for any given input.

#### The "Dying ReLU" Problem
If a neuron receives a large gradient update that sets its bias $b$ to a large negative value, the pre-activation $z = \mathbf{w}^T \mathbf{x} + b$ may remain negative for every single example in the training dataset.
- Because $\text{ReLU}(z) = 0$ and $\text{ReLU}'(z) = 0$ for all inputs, the gradient flowing through this neuron is permanently zero:
  $$\frac{\partial \mathcal{L}}{\partial \mathbf{w}} = \delta \mathbf{x} = 0 \cdot \mathbf{x} = \mathbf{0}$$
- The neuron's weights never receive updates again. The unit is permanently "dead," reducing the effective representational capacity of the network.

---

### 2. Leaky ReLU & Parametric ReLU (PReLU)

To resolve the Dying ReLU problem, **Leaky ReLU** (Maas et al., 2013) introduces a small, non-zero constant slope $\alpha$ (typically $\alpha = 0.01$) for negative inputs:

$$\text{LeakyReLU}(z) = \max(\alpha z, z) = \begin{cases} z & \text{if } z > 0 \\ \alpha z & \text{if } z \le 0 \end{cases}$$

$$\text{LeakyReLU}'(z) = \begin{cases} 1 & \text{if } z > 0 \\ \alpha & \text{if } z < 0 \end{cases}$$

Because the derivative is $\alpha > 0$ when $z \le 0$, gradients continue to flow through inactive neurons, allowing them to recover from unfavorable parameter updates.

- **Parametric ReLU (PReLU)** (He et al., 2015): Treats $\alpha$ as a learnable parameter optimized via backpropagation alongside the weights:
  $$\frac{\partial \mathcal{L}}{\partial \alpha} = \begin{cases} 0 & \text{if } z > 0 \\ \delta \cdot z & \text{if } z \le 0 \end{cases}$$

---

### 3. Exponential Linear Unit (ELU) & SELU

**ELU** (Clevert et al., 2015) combines the non-saturating behavior of ReLU for positive inputs with a smooth, exponential curve for negative inputs:

$$\text{ELU}(z) = \begin{cases} z & \text{if } z > 0 \\ \alpha (e^z - 1) & \text{if } z \le 0 \end{cases}$$

- As $z \to -\infty$, the output saturates toward $-\alpha$, providing robustness to large negative inputs and noise.
- The mean activation shifts closer to zero, speeding up convergence.
- **SELU (Scaled ELU)** (Klambauer et al., 2017) introduces fixed scaling constants $\lambda \approx 1.0507$ and $\alpha \approx 1.6733$ such that $\text{SELU}(z) = \lambda \text{ELU}(z)$. In fully connected feedforward networks with standard normalized inputs, SELU induces **self-normalizing properties**, automatically maintaining activation mean at 0 and variance at 1 without explicit Batch Normalization layers.

---

## Modern Smooth & Gated Non-Linearities for Transformers & LLMs

Modern Large Language Models (LLMs) and Vision Transformers have shifted from piece-wise linear functions toward smooth, continuous, probabilistic activations and gated linear units.

### 1. Gaussian Error Linear Unit (GELU)

Introduced by Hendrycks & Gimpelson (2016), **GELU** is the default activation function in BERT, RoBERTa, GPT-2, GPT-3, and ViT.

GELU weights an input $z$ by the probability that a standard normal variable $Z \sim \mathcal{N}(0, 1)$ is less than or equal to $z$:

$$\text{GELU}(z) = z \cdot \Phi(z) = z \cdot P(Z \le z) = z \int_{-\infty}^{z} \frac{1}{\sqrt{2\pi}} e^{-\frac{t^2}{2}} dt = z \left[ \frac{1}{2} \left( 1 + \text{erf}\left( \frac{z}{\sqrt{2}} \right) \right) \right]$$

#### Fast Tanh Approximation
Because the exact error function $\text{erf}(\cdot)$ is computationally expensive, frameworks often use the fast analytical approximation:
$$\text{GELU}(z) \approx 0.5z \left( 1 + \tanh\left( \sqrt{\frac{2}{\pi}} \left( z + 0.044715 z^3 \right) \right) \right)$$

#### Properties & Intuition
- **Probabilistic Dropout Analogy:** While ReLU deterministically gates inputs based on sign ($z > 0$), GELU can be viewed as multiplying the input by a Bernoulli random variable whose probability depends on the value of $z$ itself.
- **Smooth & Non-Monotonic:** Unlike ReLU, GELU is smooth and non-monotonic; it reaches a slight negative local minimum of approximately $-0.17$ near $z \approx -0.75$. This curvature allows tiny negative activations to retain a subtle gradient signal rather than being clipped to zero.

---

### 2. Swish / SiLU (Sigmoid Linear Unit)

Discovered independently by Elfwing et al. (2018) and Ramachandran et al. (Google Brain, 2017):

$$\text{SiLU}(z) = z \cdot \sigma(z) = \frac{z}{1 + e^{-z}}$$

With an optional learnable scaling parameter $\beta$:
$$\text{Swish}_\beta(z) = z \cdot \sigma(\beta z)$$
- As $\beta \to \infty$, $\text{Swish}_\beta(z) \to \text{ReLU}(z)$.
- As $\beta \to 0$, $\text{Swish}_\beta(z) \to \frac{z}{2}$ (a scaled linear function).
- Like GELU, Swish is smooth, non-monotonic, and lower-bounded with no upper bound, yielding empirical improvements over ReLU in deep vision architectures (such as EfficientNet).

---

### 3. Gated Linear Units (GLU) & SwiGLU

Introduced by Dauphin et al. (2017) and extended by Noam Shazeer (2020), **Gated Linear Units (GLU)** split a linear projection into two parallel branches, using one branch to multiplicatively gate the other:

$$\text{GLU}(\mathbf{x}, \mathbf{W}, \mathbf{V}, \mathbf{b}, \mathbf{c}) = (\mathbf{x} \mathbf{W} + \mathbf{b}) \odot \sigma(\mathbf{x} \mathbf{V} + \mathbf{c})$$

**SwiGLU** replaces the sigmoid gating function with the Swish / SiLU activation:

$$\text{SwiGLU}(\mathbf{x}) = \left( \mathbf{x} \mathbf{W} + \mathbf{b} \right) \odot \text{Swish}\left( \mathbf{x} \mathbf{V} + \mathbf{c} \right)$$

In modern LLM architectures (including LLaMA, PaLM, Mistral, and Gemma), the Feed-Forward Network (FFN) block uses SwiGLU:
$$\text{FFN}_{\text{SwiGLU}}(\mathbf{x}) = \left[ \text{Swish}(\mathbf{x} \mathbf{W}_{\text{gate}}) \odot (\mathbf{x} \mathbf{W}_{\text{up}}) \right] \mathbf{W}_{\text{down}}$$

By providing a direct multiplicative interaction between two learned projections, SwiGLU allows the network to dynamically filter and modulate feature flows, consistently outperforming standard ReLU and GELU feed-forward blocks in auto-regressive language modeling.

---

## Output Layer Activation Functions

While hidden layer activations focus on gradient preservation and representation expressiveness, output layer activations must match the statistical likelihood model of the target distribution:

| Task Type | Target Space | Output Layer Activation | Paired Loss Function |
|---|---|---|---|
| **Continuous Regression** | $\mathbf{y} \in \mathbb{R}^k$ | **Linear / Identity** ($\hat{y} = z$) | Mean Squared Error (MSE), Huber Loss |
| **Binary Classification** | $y \in \{0, 1\}$ | **Sigmoid** ($\hat{y} = \sigma(z)$) | Binary Cross-Entropy (BCE) |
| **Multi-Class Classification** | $y \in \{1, \dots, K\}$ | **Softmax** ($\hat{y}_k = \frac{e^{z_k}}{\sum_j e^{z_j}}$) | Categorical Cross-Entropy (CCE) |
| **Multi-Label Classification** | $\mathbf{y} \in \{0, 1\}^K$ | **Independent Sigmoids** | Multi-Label Binary Cross-Entropy |

### Temperature Scaling in Softmax
For multi-class predictions, the standard Softmax incorporates a temperature hyperparameter $\tau > 0$:

$$\hat{y}_k = \frac{\exp(z_k / \tau)}{\sum_{j=1}^{K} \exp(z_j / \tau)}$$

- **$\tau \to 0$ (Cold):** Approaches the $\arg\max$ indicator function. The distribution becomes peaked and deterministic.
- **$\tau = 1$:** Standard Softmax.
- **$\tau \to \infty$ (Hot):** Approaches a uniform distribution ($\hat{y}_k \to \frac{1}{K}$), maximizing entropy. Temperature scaling is widely used during LLM text sampling and post-hoc model calibration.

---

## Comprehensive Comparison & Selection Guidelines

| Activation | Formula | Output Range | Derivative Range | Computational Cost | Zero-Centered? | Primary Use Case |
|---|---|---|---|---|---|---|
| **Sigmoid** | $\frac{1}{1 + e^{-z}}$ | $(0, 1)$ | $[0, 0.25]$ | Medium ($\exp$) | No | Binary / Multi-label output layers |
| **Tanh** | $\frac{e^z - e^{-z}}{e^z + e^{-z}}$ | $(-1, 1)$ | $[0, 1.0]$ | Medium ($\exp$) | Yes | Recurrent states (RNN, LSTM) |
| **ReLU** | $\max(0, z)$ | $[0, \infty)$ | $\{0, 1\}$ | Minimal | No | Computer Vision (CNNs), MLP baselines |
| **Leaky ReLU** | $\max(\alpha z, z)$ | $(-\infty, \infty)$ | $\{\alpha, 1\}$ | Minimal | Partially | Preventing dying neurons in deep networks |
| **GELU** | $z \Phi(z)$ | $[-0.17, \infty)$ | $[-0.08, 1.08]$ | High (erf / poly) | Partially | Vision Transformers, BERT, early GPTs |
| **SwiGLU** | $(xW) \odot \text{Swish}(xV)$ | $(-\infty, \infty)$ | Dynamic | High (3 matrix ops) | Partially | Modern Frontier LLMs (LLaMA, Mistral) |
