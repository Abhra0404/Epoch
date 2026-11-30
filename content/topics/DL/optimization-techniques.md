# Optimization Techniques

**PREREQUISITE TOPICS:** Neural Network Fundamentals, Backpropagation & Gradient Flow, Loss Functions, Multivariable Calculus  
**LEARNING OUTCOMES:** Analyze the non-convex optimization landscape of deep neural networks, contrast SGD variants with momentum-based methods, derive adaptive learning rate algorithms (AdaGrad, RMSprop, Adam), understand AdamW decoupled weight decay, implement learning rate schedules and warmup strategies, and explain why second-order optimization methods are computationally prohibitive.

---

## The Non-Convex Optimization Landscape

Training deep neural networks requires minimizing an empirical loss function $\mathcal{L}(\boldsymbol{\theta})$ defined over high-dimensional parameter spaces ($\boldsymbol{\theta} \in \mathbb{R}^P$, where $P$ ranges from millions to hundreds of billions).

Unlike linear or logistic regression, where the loss surface is strictly **convex** (guaranteeing that any local minimum is a global minimum), neural network loss surfaces are highly **non-convex**, characterized by several distinct geometrical challenges:

```
        Saddle Point                     Ill-Conditioned Ravine
          / \     \                          |               |
         /   \     \                         |   /\     /\   |  High curvature
        /     \     \                        |  /  \   /  \  |  (oscillates)
       /       \     \                       | /    \ /    \ |
      [Saddle Point]  \                      |/______v______\|
      (zero gradient)                        Low curvature (slow progress)
```

1. **Saddle Points:** Points where the gradient vanishes ($\nabla \mathcal{L} = \mathbf{0}$), but the Hessian matrix possesses both positive and negative eigenvalues. In very high-dimensional spaces, local minima are rare; almost all critical points encountered during training are saddle points surrounded by plateaus, where standard gradient descent slows dramatically.
2. **Ill-Conditioned Ravines (Pathological Curvature):** Valleys where the surface curves much more steeply in one direction than another (quantified by a high condition number $\kappa = \frac{\lambda_{\max}}{\lambda_{\min}}$ of the Hessian matrix). Standard gradient descent oscillates violently across the steep walls while making negligible progress along the base toward the optimum.
3. **Stochastic Gradient Noise:** Computing gradients over small mini-batches introduces variance into the estimated gradient direction, creating a noisy trajectory that can dislodge optimization from sharp, poorly-generalizing local minima toward flatter, more robust basins.

---

## Gradient Descent Paradigms

The basic parameter update rule shifts parameters in the direction of steepest descent:

$$\boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \eta \mathbf{g}_t$$

where $\eta > 0$ is the **learning rate**, and $\mathbf{g}_t$ is the evaluated gradient. The three paradigms differ in the subset of training data used to compute $\mathbf{g}_t$:

| Variant | Batch Size | Gradient Calculation | Pros | Cons |
|---|---|---|---|---|
| **Batch Gradient Descent (BGD)** | Full dataset $N$ | $\mathbf{g}_t = \frac{1}{N} \sum_{i=1}^N \nabla \mathcal{L}_i(\boldsymbol{\theta})$ | Deterministic, exact gradient steps; guaranteed asymptotic convergence for convex losses | Memory prohibitive for large datasets; slow updates; traps in saddle points |
| **Stochastic Gradient Descent (SGD)** | $1$ sample | $\mathbf{g}_t = \nabla \mathcal{L}_i(\boldsymbol{\theta})$ | Fast frequent updates; minimal memory; high stochastic noise helps escape saddle points | Extremely noisy, erratic loss trajectory; cannot exploit vectorized SIMD/GPU parallelism |
| **Mini-Batch Gradient Descent** | $B \in [32, 4096]$ | $\mathbf{g}_t = \frac{1}{B} \sum_{i \in \mathcal{B}_t} \nabla \mathcal{L}_i(\boldsymbol{\theta})$ | Optimal balance of gradient stability and noise; maximizes GPU tensor core utilization | Requires tuning batch size hyperparameter $B$ |

---

## Momentum-Based Acceleration

### 1. Classical Momentum (Polyak, 1964)

To resolve the erratic oscillations of SGD in ill-conditioned ravines, Classical Momentum introduces a physical analogy: treating the parameter vector as a heavy particle rolling down a potential energy surface, accumulating a velocity vector $\mathbf{v}_t$:

$$\mathbf{v}_t = \beta \mathbf{v}_{t-1} + (1 - \beta) \mathbf{g}_t \quad \text{or traditionally} \quad \mathbf{v}_t = \gamma \mathbf{v}_{t-1} + \eta \mathbf{g}_t$$
$$\boldsymbol{\theta}_t = \boldsymbol{\theta}_{t-1} - \mathbf{v}_t$$

where $\beta \in [0, 1)$ (commonly set to $0.9$) represents friction/momentum decay.

#### Mechanism:
- Along directions with persistent gradient signs (the base of the ravine), successive gradient vectors reinforce each other, accelerating velocity up to an effective terminal speed of $\frac{1}{1 - \beta} \times \mathbf{g}$.
- Along oscillating directions (the steep canyon walls), opposing gradient signs cancel out over time, dampening destructive oscillations.

---

### 2. Nesterov Accelerated Gradient (NAG)

Classical momentum computes the current gradient $\mathbf{g}_t$ at the current position $\boldsymbol{\theta}_{t-1}$, and then applies the accumulated momentum step. If the momentum is large, the particle can overshoot the minimum before the gradient can react.

**Nesterov Accelerated Gradient** (Nesterov, 1983) applies an **anticipatory look-ahead step**: it evaluates the gradient not at the current parameter position, but at the predicted future position that momentum alone would carry it:

$$\boldsymbol{\theta}_{\text{lookahead}} = \boldsymbol{\theta}_{t-1} - \beta \mathbf{v}_{t-1}$$
$$\mathbf{g}_t = \nabla \mathcal{L}\left( \boldsymbol{\theta}_{\text{lookahead}} \right)$$
$$\mathbf{v}_t = \beta \mathbf{v}_{t-1} + \eta \mathbf{g}_t$$
$$\boldsymbol{\theta}_t = \boldsymbol{\theta}_{t-1} - \mathbf{v}_t$$

This look-ahead mechanism acts as an adaptive brake: if the momentum is carrying the parameters uphill on the opposite side of a valley, the gradient at the look-ahead point points backward, attenuating velocity *before* the overshoot occurs.

---

## Adaptive Learning Rate Algorithms

In deep networks, parameters in different layers—or even different features within the same layer—operate at vastly different frequency and gradient scales. A single global learning rate $\eta$ is often either too large for sensitive parameters or too small for sparse parameters.

### 1. AdaGrad (Duchi et al., 2011)

AdaGrad adapts learning rates dynamically on a per-parameter basis by dividing the learning rate by the square root of the sum of all historical squared gradients:

$$\mathbf{G}_t = \mathbf{G}_{t-1} + \mathbf{g}_t^2 \quad (\text{element-wise})$$
$$\boldsymbol{\theta}_t = \boldsymbol{\theta}_{t-1} - \frac{\eta}{\sqrt{\mathbf{G}_t} + \epsilon} \odot \mathbf{g}_t$$

where $\epsilon \approx 10^{-8}$ prevents division by zero.
- **Strength:** Parameters associated with frequent features receive smaller, restrained updates; parameters associated with infrequent, sparse features receive larger relative steps (effective for sparse linear models).
- **Fatal Flaw in Deep Learning:** Because $\mathbf{g}_t^2 \ge 0$, the historical accumulator $\mathbf{G}_t$ grows monotonically with every iteration. The effective learning rate $\frac{\eta}{\sqrt{\mathbf{G}_t}}$ continually decays toward zero, causing the algorithm to freeze and stop learning prematurely long before reaching a viable optimum.

---

### 2. RMSprop (Hinton, Coursera Lecture 6, 2012)

RMSprop resolves AdaGrad's premature learning rate decay by replacing the monotonically increasing sum with an **Exponentially Moving Average (EMA)** of squared gradients, discarding distant historical gradients:

$$\mathbf{v}_t = \beta \mathbf{v}_{t-1} + (1 - \beta) \mathbf{g}_t^2$$
$$\boldsymbol{\theta}_t = \boldsymbol{\theta}_{t-1} - \frac{\eta}{\sqrt{\mathbf{v}_t} + \epsilon} \odot \mathbf{g}_t$$

where $\beta$ is typically set to $0.99$. 
- By restricting the memory of gradient history to an effective window of the most recent $\frac{1}{1 - \beta}$ steps, the denominator tracks current local curvature rather than all-time history, allowing the optimizer to navigate valleys without freezing.

---

### 3. Adam (Adaptive Moment Estimation; Kingma & Ba, 2014)

Adam combines the advantages of **Momentum** (tracking the first uncentered moment: mean of gradients) and **RMSprop** (tracking the second uncentered moment: variance of gradients).

#### Algorithm Formulation:
1. **Compute Mini-batch Gradient:** $\mathbf{g}_t = \nabla_{\boldsymbol{\theta}} \mathcal{L}(\boldsymbol{\theta}_{t-1})$
2. **Update Biased First Moment (Mean):**
   $$\mathbf{m}_t = \beta_1 \mathbf{m}_{t-1} + (1 - \beta_1) \mathbf{g}_t$$
3. **Update Biased Second Moment (Uncentered Variance):**
   $$\mathbf{v}_t = \beta_2 \mathbf{v}_{t-1} + (1 - \beta_2) \mathbf{g}_t^2$$
4. **Compute Bias-Corrected Moments:**
   $$\hat{\mathbf{m}}_t = \frac{\mathbf{m}_t}{1 - \beta_1^t}, \quad \hat{\mathbf{v}}_t = \frac{\mathbf{v}_t}{1 - \beta_2^t}$$
5. **Update Parameters:**
   $$\boldsymbol{\theta}_t = \boldsymbol{\theta}_{t-1} - \frac{\eta}{\sqrt{\hat{\mathbf{v}}_t} + \epsilon} \hat{\mathbf{m}}_t$$

Default hyperparameters: $\eta = 0.001$, $\beta_1 = 0.9$, $\beta_2 = 0.999$, $\epsilon = 10^{-8}$.

#### The Mathematical Necessity of Bias Correction
Because $\mathbf{m}_0 = \mathbf{0}$ and $\mathbf{v}_0 = \mathbf{0}$, at the beginning of training ($t = 1, 2, \dots$), $\mathbf{m}_t$ and $\mathbf{v}_t$ are heavily biased toward zero. Unrolling the recursive equation for $\mathbf{v}_t$:

$$\mathbf{v}_t = (1 - \beta_2) \sum_{i=1}^{t} \beta_2^{t-i} \mathbf{g}_i^2$$

Taking expectations, assuming gradients originate from a stationary distribution with expectation $\mathbb{E}[\mathbf{g}_i^2] = \mathbb{E}[\mathbf{g}_t^2]$:

$$\mathbb{E}[\mathbf{v}_t] = \mathbb{E}\left[ (1 - \beta_2) \sum_{i=1}^{t} \beta_2^{t-i} \mathbf{g}_i^2 \right] = \mathbb{E}[\mathbf{g}_t^2] (1 - \beta_2) \sum_{j=0}^{t-1} \beta_2^j = \mathbb{E}[\mathbf{g}_t^2] (1 - \beta_2) \frac{1 - \beta_2^t}{1 - \beta_2} = \mathbb{E}[\mathbf{g}_t^2] (1 - \beta_2^t)$$

Dividing by $1 - \beta_2^t$ corrects the expectation to $\mathbb{E}[\hat{\mathbf{v}}_t] = \mathbb{E}[\mathbf{g}_t^2]$. As $t \to \infty$, $\beta_2^t \to 0$, making the correction term approach $1.0$. Without bias correction, initial steps in $\mathbf{v}_t$ would be artificially small, resulting in dangerously large parameter updates in initial training iterations.

---

### 4. AdamW: Decoupled Weight Decay (Loshchilov & Hutter, 2017)

In standard SGD, adding an $L_2$ penalty to the loss function ($\mathcal{L}_{\text{reg}} = \mathcal{L} + \frac{\lambda}{2}\|\boldsymbol{\theta}\|^2$) is mathematically equivalent to true weight decay (shrinking parameters by $(1 - \eta \lambda)$).

However, in adaptive methods like Adam, **$L_2$ regularization does not equal weight decay**:
- When $L_2$ regularization is used, the gradient becomes $\mathbf{g}_t + \lambda \boldsymbol{\theta}_{t-1}$.
- This modified gradient enters both the first moment $\mathbf{m}_t$ **and the second moment $\mathbf{v}_t$**.
- If a parameter has a historically large gradient, $\mathbf{v}_t$ is large, which scales *down* the effective regularization update $\frac{\lambda \boldsymbol{\theta}}{\sqrt{\mathbf{v}_t}}$.
- As a result, weights that receive large gradients are regularized *less* than weights that receive small gradients—the exact opposite of desired regularization behavior.

**AdamW** decouples the weight decay step completely from the adaptive gradient moment calculation:

$$\boldsymbol{\theta}_t = \boldsymbol{\theta}_{t-1} - \eta_t \lambda \boldsymbol{\theta}_{t-1} - \frac{\eta_t}{\sqrt{\hat{\mathbf{v}}_t} + \epsilon} \hat{\mathbf{m}}_t$$

AdamW applies pure weight decay directly to the parameters. It is the universal standard optimizer for modern Transformers, LLMs, and Vision models.

---

## Learning Rate Schedules & Warmup

A constant learning rate throughout training is rarely optimal. Early in training, parameters are randomly initialized and large steps build coarse features; later in training, small steps are necessary to settle into fine minima.

```
   Learning Rate (eta)
       ^
       |       / \    Linear Warmup + Cosine Annealing
       |      /   \
       |     /     \___
       |    /          \____
       |   /                \_____
       +----------------------------> Steps / Epochs
       0  Warmup
```

### 1. Linear Warmup
During the initial $T_{\text{warmup}}$ steps (typically $1-5\%$ of total training), the learning rate increases linearly from $0$ (or a tiny fraction) to $\eta_{\max}$:

$$\eta_t = \eta_{\max} \frac{t}{T_{\text{warmup}}} \quad \text{for } t \le T_{\text{warmup}}$$

**Why Warmup is Essential:** In adaptive optimizers (Adam/AdamW), the second-moment accumulator $\mathbf{v}_t$ requires several hundred steps to build reliable estimates of gradient variance across diverse mini-batches. If large learning rates are used immediately, noisy early gradients can cause catastrophic parameter divergence that the network cannot recover from.

### 2. Cosine Annealing (Loshchilov & Hutter, 2016)
Decays the learning rate following a cosine curve:

$$\eta_t = \eta_{\min} + \frac{1}{2} (\eta_{\max} - \eta_{\min}) \left( 1 + \cos\left( \frac{t - T_{\text{warmup}}}{T_{\text{total}} - T_{\text{warmup}}} \pi \right) \right)$$

This provides smooth, continuous decay that avoids the abrupt shocks of step-decay schedules and allows models to discover flatter, more generalizable basins.

---

## Second-Order Optimization & Why First-Order Dominates

Second-order methods utilize curvature information via the **Hessian matrix** $\mathbf{H} \in \mathbb{R}^{P \times P}$, where $H_{ij} = \frac{\partial^2 \mathcal{L}}{\partial \theta_i \partial \theta_j}$.

Newton's method computes the optimal quadratic step:
$$\boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \mathbf{H}^{-1} \nabla \mathcal{L}(\boldsymbol{\theta}_t)$$

While second-order methods achieve quadratic convergence on quadratic surfaces and require no learning rate tuning, they are fundamentally impractical for deep learning:

1. **Computational Complexity:** Inverting an explicit $P \times P$ Hessian requires $\mathcal{O}(P^3)$ floating-point operations. For a 1-billion-parameter model, $P^3 = 10^{27}$ FLOPs per step.
2. **Memory Footprint:** Storing the Hessian requires $\mathcal{O}(P^2)$ memory. For a 7-billion parameter LLM, storing the Hessian in 16-bit precision requires $2 \times (7 \times 10^9)^2$ bytes $\approx 98 \text{ Exabytes}$ of VRAM.
3. **Attraction to Saddle Points:** In non-convex surfaces with negative curvature directions ($\lambda < 0$), standard Newton updates actively attract parameters toward saddle points and local maxima rather than local minima.

For these reasons, first-order gradient methods augmented with adaptive moment estimation (AdamW) remain the undisputed standard for deep learning optimization.
