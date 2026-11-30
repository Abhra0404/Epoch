# Loss Functions

**PREREQUISITE TOPICS:** Neural Network Fundamentals, Backpropagation & Gradient Flow, Probability (Maximum Likelihood, Bernoulli and Categorical Distributions)  
**LEARNING OUTCOMES:** Formulate loss functions from Maximum Likelihood Estimation principles, contrast regression losses (MSE, MAE, Huber) for outlier sensitivity, derive cross-entropy classification losses and their gradients, evaluate margin and metric learning losses (Hinge, Triplet, InfoNCE), address class imbalance with Focal Loss, and apply numerical stabilization techniques like the Log-Sum-Exp trick.

---

## Loss Functions & The Maximum Likelihood Principle

A **loss function** (or cost function) $\mathcal{L}(\hat{\mathbf{y}}, \mathbf{y})$ quantifies the discrepancy between the network's prediction $\hat{\mathbf{y}} = f(\mathbf{x}; \boldsymbol{\theta})$ and the ground-truth target $\mathbf{y}$. 

Optimization algorithms adjust the model parameters $\boldsymbol{\theta}$ to minimize the empirical risk across the training dataset $\mathcal{D} = \{(\mathbf{x}^{(i)}, \mathbf{y}^{(i)})\}_{i=1}^m$:

$$J(\boldsymbol{\theta}) = \frac{1}{m} \sum_{i=1}^{m} \mathcal{L}\left( f(\mathbf{x}^{(i)}; \boldsymbol{\theta}), \mathbf{y}^{(i)} \right)$$

### Deriving Losses via Maximum Likelihood Estimation (MLE)

Most loss functions in deep learning are not arbitrary heuristic formulas; they derive directly from the principle of **Maximum Likelihood Estimation (MLE)**.

Assuming independent and identically distributed (i.i.d.) observations, the likelihood of observing dataset $\mathcal{D}$ given parameters $\boldsymbol{\theta}$ is:

$$p(\mathcal{D} \mid \boldsymbol{\theta}) = \prod_{i=1}^{m} p\left(\mathbf{y}^{(i)} \;\middle|\; \mathbf{x}^{(i)}; \boldsymbol{\theta}\right)$$

Maximizing likelihood is equivalent to minimizing the **Negative Log-Likelihood (NLL)**:

$$\mathcal{L}_{\text{NLL}}(\boldsymbol{\theta}) = -\sum_{i=1}^{m} \log p\left(\mathbf{y}^{(i)} \;\middle|\; \mathbf{x}^{(i)}; \boldsymbol{\theta}\right)$$

The choice of assumed conditional probability distribution $p(\mathbf{y} \mid \mathbf{x}; \boldsymbol{\theta})$ determines the specific loss function:
- **Gaussian Distribution $\mathcal{N}(\mu, \sigma^2 \mathbf{I})$** $\implies$ **Mean Squared Error (MSE / $L_2$ Loss)**.
- **Laplace Distribution $\text{Laplace}(\mu, b)$** $\implies$ **Mean Absolute Error (MAE / $L_1$ Loss)**.
- **Bernoulli Distribution** $\implies$ **Binary Cross-Entropy Loss**.
- **Categorical / Multinomial Distribution** $\implies$ **Categorical Cross-Entropy Loss**.

---

## Regression Loss Functions

Regression models predict continuous real-valued targets $\mathbf{y} \in \mathbb{R}^d$. The choice of loss governs the model's sensitivity to measurement noise and extreme outliers.

### 1. Mean Squared Error (MSE / $L_2$ Loss)

$$\mathcal{L}_{\text{MSE}}(\hat{y}, y) = \frac{1}{2} (y - \hat{y})^2 \quad \text{or for a batch:} \quad \mathcal{L}_{\text{MSE}} = \frac{1}{m} \sum_{i=1}^{m} (y^{(i)} - \hat{y}^{(i)})^2$$

- **Gradient with respect to prediction:**
  $$\frac{\partial \mathcal{L}_{\text{MSE}}}{\partial \hat{y}} = -(y - \hat{y}) = \hat{y} - y$$
- **Optimization Properties:** The gradient magnitude is strictly proportional to the error magnitude $|y - \hat{y}|$. When the prediction is far from the target, large gradient steps are taken; as the error approaches zero, the gradient naturally vanishes, facilitating stable asymptotic convergence without aggressive learning rate decay.
- **Sensitivity to Outliers:** Because errors are squared, an outlier with an error of $10\times$ exerts a penalty of $100\times$ on the loss. The optimization process will warp parameter updates heavily to accommodate extreme data points, potentially compromising accuracy on typical inlier samples.

---

### 2. Mean Absolute Error (MAE / $L_1$ Loss)

$$\mathcal{L}_{\text{MAE}}(\hat{y}, y) = |y - \hat{y}|$$

- **Subgradient with respect to prediction:**
  $$\frac{\partial \mathcal{L}_{\text{MAE}}}{\partial \hat{y}} = \begin{cases} +1 & \text{if } \hat{y} > y \\ -1 & \text{if } \hat{y} < y \\ \text{undefined (subgradient } [-1, 1]\text{)} & \text{if } \hat{y} = y \end{cases}$$
- **Robustness to Outliers:** Errors grow linearly rather than quadratically. Outliers exert a constant gradient force ($\pm 1$), regardless of how extreme they are, making MAE significantly more robust to corrupted labels or heavy-tailed target distributions.
- **Optimization Challenges:** The gradient magnitude does not diminish as $\hat{y}$ approaches $y$. Near the minimum, fixed-step gradient descent will oscillate around the optimum rather than smoothly converging, necessitating dynamic learning rate schedules.

---

### 3. Huber Loss (Smooth $L_1$ Loss)

Huber Loss (Huber, 1964) provides the benefits of both MSE and MAE by transitioning smoothly between quadratic behavior for small errors and linear behavior for large errors:

$$\mathcal{L}_\delta(\hat{y}, y) = \begin{cases} \frac{1}{2}(y - \hat{y})^2 & \text{for } |y - \hat{y}| \le \delta \\ \delta |y - \hat{y}| - \frac{1}{2}\delta^2 & \text{for } |y - \hat{y}| > \delta \end{cases}$$

where $\delta > 0$ is a tunable threshold parameter.

```
       Loss
        ^
        |       MSE (Quadratic)        Huber (Linear tails)
        |          \                  /
        |           \    _______     /
        |            \  /       \   /
        |             \/         \ /
        +-----------------------------> Error (y - y_hat)
                     -delta     +delta
```

- **Gradient:**
  $$\frac{\partial \mathcal{L}_\delta}{\partial \hat{y}} = \begin{cases} \hat{y} - y & \text{if } |y - \hat{y}| \le \delta \\ \delta \cdot \text{sign}(\hat{y} - y) & \text{if } |y - \hat{y}| > \delta \end{cases}$$
- **Continuous First Derivative:** At $|y - \hat{y}| = \delta$, the derivatives match ($+\delta$ and $-\delta$), making Huber loss continuously differentiable ($C^1$). It avoids the oscillating behavior of MAE around zero while capping gradient magnitudes on extreme outliers at $\delta$.
- In object detection systems (such as Faster R-CNN), a variant called **Smooth $L_1$ Loss** (with $\delta = 1$) is standard for bounding box coordinate regression.

---

## Classification Loss Functions

Classification tasks model discrete class labels. Predictions are represented as probabilities produced by Sigmoid or Softmax functions.

### 1. Binary Cross-Entropy (BCE / Log Loss)

For binary classification targets $y \in \{0, 1\}$ and predicted probability $\hat{y} = \sigma(z) \in (0, 1)$:

$$\mathcal{L}_{\text{BCE}}(\hat{y}, y) = -\left[ y \log \hat{y} + (1 - y) \log (1 - \hat{y}) \right]$$

- **Derivation from Bernoulli Likelihood:**
  $$p(y \mid \mathbf{x}) = \hat{y}^y (1 - \hat{y})^{1-y}$$
  Taking the negative natural logarithm yields the BCE formulation.
- **Derivative with Respect to Output Logit $z$:**
  Using $\hat{y} = \sigma(z)$ and $\sigma'(z) = \hat{y}(1 - \hat{y})$:
  $$\frac{\partial \mathcal{L}_{\text{BCE}}}{\partial z} = \frac{\partial \mathcal{L}}{\partial \hat{y}} \frac{d\hat{y}}{dz} = \left( -\frac{y}{\hat{y}} + \frac{1 - y}{1 - \hat{y}} \right) \left( \hat{y}(1 - \hat{y}) \right) = -y(1 - \hat{y}) + (1 - y)\hat{y} = \hat{y} - y$$
  The gradient with respect to the pre-activation logit $z$ is simply the linear residual error $\hat{y} - y$. Even when the Sigmoid saturates, the mathematical cancellation between $\frac{\partial \mathcal{L}}{\partial \hat{y}}$ and $\sigma'(z)$ prevents gradient saturation during backpropagation.

---

### 2. Categorical Cross-Entropy (CCE)

For $K$-class mutually exclusive classification, targets are represented as one-hot vectors $\mathbf{y} \in \{0, 1\}^K$ ($\sum_k y_k = 1$), and predicted probabilities are obtained via Softmax: $\hat{y}_k = \frac{e^{z_k}}{\sum_{j=1}^K e^{z_j}}$.

$$\mathcal{L}_{\text{CCE}}(\hat{\mathbf{y}}, \mathbf{y}) = -\sum_{k=1}^{K} y_k \log \hat{y}_k$$

Since only one ground-truth label $c$ is positive ($y_c = 1$ and $y_{k \neq c} = 0$), this simplifies for each sample to:
$$\mathcal{L}_{\text{CCE}} = -\log \hat{y}_c = -\log \left( \frac{e^{z_c}}{\sum_{j=1}^{K} e^{z_j}} \right) = -z_c + \log \sum_{j=1}^{K} e^{z_j}$$

- **Connection to Kullback-Leibler (KL) Divergence:**
  Cross-entropy between true distribution $P$ and predicted distribution $Q$ decomposes as:
  $$H(P, Q) = H(P) + D_{\text{KL}}(P \parallel Q)$$
  Because the empirical data distribution entropy $H(P)$ is constant with respect to model parameters $\boldsymbol{\theta}$, minimizing cross-entropy is mathematically identical to minimizing the KL-divergence between the model's predicted probabilities and the ground-truth distribution.

---

### 3. Label Smoothing Regularization (LSR)

Standard cross-entropy encourages the network to drive the logit of the correct class $z_c \to +\infty$ relative to all other logits to achieve $\hat{y}_c = 1.0$. This leads to **overconfident** predictions, reduced calibration, and vulnerability to memorizing noisy labels.

**Label Smoothing** (Szegedy et al., 2016) replaces the hard one-hot target distribution with a smoothed distribution using a smoothing factor $\epsilon \in (0, 1)$:

$$\tilde{y}_k = (1 - \epsilon) y_k + \frac{\epsilon}{K}$$

- For the correct class: $\tilde{y}_c = 1 - \epsilon + \frac{\epsilon}{K}$
- For incorrect classes ($k \neq c$): $\tilde{y}_k = \frac{\epsilon}{K}$

This forces the network to target finite logit differences, penalizing overconfidence and consistently improving generalization and out-of-distribution calibration across Transformers and CNNs.

---

## Losses for Class Imbalance & Hard Examples

In real-world tasks (such as medical diagnosis, fraud detection, and dense object detection), negative background examples vastly outnumber positive foreground instances by ratios exceeding $1000:1$. Standard cross-entropy collapses because millions of easily classified negative samples dominate the cumulative gradient.

### Focal Loss (Lin et al., RetinaNet, 2017)

Focal Loss reshapes standard cross-entropy by introducing a dynamically scaled **modulating factor** $(1 - p_t)^\gamma$:

$$\mathcal{L}_{\text{FL}}(p_t) = -\alpha_t (1 - p_t)^\gamma \log(p_t)$$

where:
- $p_t = \hat{y}$ if $y = 1$, and $p_t = 1 - \hat{y}$ if $y = 0$.
- $\gamma \ge 0$ is the **focusing parameter**.
- $\alpha_t \in [0, 1]$ is an $\alpha$-balancing weight handling overall class frequencies.

```
       Loss
        ^
        |   gamma = 0 (Standard Cross-Entropy)
        |    \
        |     \    gamma = 1
        |      \    \
        |       \    \   gamma = 2 (Focal Loss)
        |        \    \   \
        |         \    \   \_______
        +-----------------------------> Probability of Ground Truth (p_t)
        0.0                           1.0
```

#### Mechanism:
- When an example is misclassified and $p_t \to 0$, the modulating factor $(1 - p_t)^\gamma \approx 1$, leaving the loss unaffected.
- As the model becomes confident on an easy example ($p_t \to 1$), the factor $(1 - p_t)^\gamma \to 0$, suppressing the sample's loss contribution by several orders of magnitude.
- For $\gamma = 2$, an easy example classified with $p_t = 0.9$ experiences a $(1 - 0.9)^2 = 0.01$ scaling—a $100\times$ reduction in gradient influence. This ensures that parameter updates are dominated by hard, ambiguous boundary cases rather than overwhelming quantities of easy negatives.

---

## Ranking, Metric Learning & Contrastive Losses

When tasks require learning embedding representations rather than direct class scores (e.g., face verification, information retrieval, zero-shot multimodal matching), distance-based losses are employed.

### 1. Contrastive Loss (Hadsell et al., 2006)
Operates on pairs of feature vectors $(\mathbf{z}_i, \mathbf{z}_j)$:
$$\mathcal{L}_{\text{contrastive}} = y D_{ij}^2 + (1 - y) \max\left(0, m - D_{ij}\right)^2$$
where $D_{ij} = \|\mathbf{z}_i - \mathbf{z}_j\|_2$, $y = 1$ if the pair is similar (same class), $y = 0$ if dissimilar, and $m > 0$ is a predefined separation margin.

### 2. Triplet Loss (Schroff et al., FaceNet, 2015)
Operates on triplets: an **Anchor** ($\mathbf{a}$), a **Positive** ($\mathbf{p}$, same identity as anchor), and a **Negative** ($\mathbf{n}$, different identity):

$$\mathcal{L}_{\text{triplet}} = \max\left( 0, \|\mathbf{a} - \mathbf{p}\|_2^2 - \|\mathbf{a} - \mathbf{n}\|_2^2 + \alpha \right)$$

where $\alpha > 0$ defines the enforced Euclidean margin. The loss is zero only when the negative sample is at least $\alpha$ units further from the anchor than the positive sample.

### 3. InfoNCE Loss (Oord et al., 2018; SimCLR, CLIP)
Extends metric learning to multi-sample contrastive self-supervised learning. For an anchor query representation $\mathbf{q}$, one positive key $\mathbf{k}_+$, and $N-1$ negative keys $\{\mathbf{k}_i^-\}$:

$$\mathcal{L}_{\text{InfoNCE}} = -\log \frac{\exp\left( \mathbf{q} \cdot \mathbf{k}_+ / \tau \right)}{\exp\left( \mathbf{q} \cdot \mathbf{k}_+ / \tau \right) + \sum_{i=1}^{N-1} \exp\left( \mathbf{q} \cdot \mathbf{k}_i^- / \tau \right)}$$

InfoNCE optimizes a lower bound on the mutual information between representations, forming the mathematical foundation for modern foundation models (CLIP, SimCLR, DINO).

---

## Numerical Stability: The Log-Sum-Exp Trick

Direct naive evaluation of cross-entropy involving exponentials frequently causes catastrophic **overflow** or **underflow** in 32-bit floating point arithmetic:

$$\mathcal{L} = -\log \left( \frac{e^{z_c}}{\sum_{j=1}^K e^{z_j}} \right) = -z_c + \log \left( \sum_{j=1}^K e^{z_j} \right)$$

If an input logit is large (e.g., $z_j = 1000$), $e^{1000} \to \infty$, triggering floating-point overflow (`Inf` or `NaN`). Conversely, if all logits are large negative numbers, $e^{-1000} \to 0$, causing underflow and division by zero.

### The Mathematically Stable Log-Sum-Exp Formulation

Let $M = \max_j (z_j)$. Factoring $e^M$ out of the summation:

$$\log \left( \sum_{j=1}^{K} e^{z_j} \right) = \log \left( \sum_{j=1}^{K} e^{z_j - M} \cdot e^M \right) = M + \log \left( \sum_{j=1}^{K} e^{z_j - M} \right)$$

Because $z_j - M \le 0$ for all $j$:
- The largest exponent is $e^0 = 1.0$. Overflow is strictly impossible.
- At least one term in the summation is $1.0$, preventing underflow to zero inside the logarithm.

### Deep Learning Implementation Best Practice
Never compute probabilities via `torch.softmax()` or `torch.sigmoid()` first and subsequently pass them into `torch.log()`. Always pass raw un-normalized logits directly into combined operator layers:
- Use `torch.nn.CrossEntropyLoss()` (which internally executes the Log-Sum-Exp formulation on logits).
- Use `torch.nn.BCEWithLogitsLoss()` (which internally combines the Sigmoid and BCE operations via numerically stable algebraic identities).
