# Neural Network Fundamentals

**PREREQUISITE TOPICS:** Linear Algebra (Matrix Multiplication, Vectors), Single & Multiple Linear Regression, Logistic Regression  
**LEARNING OUTCOMES:** Understand the transition from biological neurons to artificial perceptrons, formulate layer-wise forward propagation in matrix form, prove the necessity of non-linear activation functions, analyze the Universal Approximation Theorem, evaluate weight initialization strategies, and apply standard regularization techniques.

---

## Biological Foundations & The Artificial Neuron

The foundational building block of modern deep learning is the **artificial neuron**, historically rooted in the threshold logic unit introduced by Warren McCulloch and Walter Pitts (1943) and later formalized as the **Perceptron** by Frank Rosenblatt (1958).

In biological nervous systems, a neuron receives electrochemical inputs through branching structures called **dendrites**. If the aggregate incoming signal exceeds a certain threshold in the cell body (**soma**), the neuron fires an action potential along its **axon** to downstream synapses.

The artificial neuron models this biological mechanism through two algebraic stages:

1. **Linear Aggregation:** The neuron computes an affine transformation of the input vector $\mathbf{x} = [x_1, x_2, \dots, x_d]^T \in \mathbb{R}^d$. Each input $x_j$ is scaled by an adjustable parameter called a **weight** ($w_j$), and the sum is shifted by an adjustable scalar called the **bias** ($b$):
   $$z = \sum_{j=1}^{d} w_j x_j + b = \mathbf{w}^T \mathbf{x} + b$$
   Here, weights quantify the relative importance or inhibitory/excitatory strength of each input channel, while the bias represents the intrinsic excitability or threshold offset of the neuron independent of the inputs.

2. **Non-Linear Activation:** The pre-activation scalar $z$ passes through an activation function $\sigma(\cdot)$ to generate the neuron's scalar output (termed its **activation** $a$):
   $$a = \sigma(z) = \sigma(\mathbf{w}^T \mathbf{x} + b)$$

While a single perceptron can learn linear decision boundaries, it famously cannot solve problems that are not linearly separable (such as the XOR function, as proven by Minsky and Papert in 1969). Solving complex non-linear problems requires organizing neurons into layered, interconnected networks.

---

## Multi-Layer Perceptron (MLP) Architecture

A **Multi-Layer Perceptron (MLP)**, also referred to as a feedforward deep neural network (DNN), arranges neurons into sequential, directed layers where information flows strictly forward from input to output without cycles.

An MLP consists of three distinct layer categories:

- **Input Layer ($l = 0$):** Does not perform computation. It simply holds the incoming feature vector $\mathbf{x} \in \mathbb{R}^{d_{in}}$, where $d_{in}$ denotes the number of input features.
- **Hidden Layers ($l = 1, \dots, L-1$):** Intermediate layers positioned between the input and output. Neurons in hidden layers act as automated hierarchical feature extractors. Earlier hidden layers detect primitive patterns (such as edges or spectral transients), while deeper layers compose these into abstract representations (such as object components, phonemes, or semantic concepts).
- **Output Layer ($l = L$):** Produces the final network predictions $\hat{\mathbf{y}} \in \mathbb{R}^{d_{out}}$. The choice of activation function on this layer matches the statistical nature of the task:
  - **Regression:** Linear / Identity ($\hat{y} = z$).
  - **Binary Classification:** Sigmoid ($\hat{y} = \sigma(z) \in (0, 1)$).
  - **Multi-Class Classification:** Softmax ($\hat{\mathbf{y}} = \text{softmax}(\mathbf{z})$, forming a valid probability distribution over $K$ mutually exclusive classes).
  - **Multi-Label Classification:** Independent Sigmoids across output units.

In a **fully connected (dense) layer**, every neuron in layer $l$ receives inputs from every neuron in the preceding layer $l-1$. The network's capacity is governed by two structural hyperparameters:
- **Width ($n_l$):** The number of parallel computational units (neurons) in layer $l$.
- **Depth ($L$):** The total number of parameterized layers in the network.

---

## Matrix Formulation of Forward Propagation

Formulating neural network computations using matrix and vector operations is essential both for mathematical clarity and for efficient execution on parallel hardware (GPUs and TPUs).

### Single Sample Forward Pass

Let:
- $L$ denote the total number of parameterized layers.
- $n_l$ denote the number of neurons in layer $l$, with $n_0 = d_{in}$ being the input dimensionality.
- $\mathbf{a}^{[l-1]} \in \mathbb{R}^{n_{l-1}}$ denote the activation vector from layer $l-1$ (with $\mathbf{a}^{[0]} = \mathbf{x}$).
- $\mathbf{W}^{[l]} \in \mathbb{R}^{n_l \times n_{l-1}}$ denote the weight matrix of layer $l$, where entry $W_{i,j}^{[l]}$ represents the weight connecting neuron $j$ in layer $l-1$ to neuron $i$ in layer $l$.
- $\mathbf{b}^{[l]} \in \mathbb{R}^{n_l}$ denote the bias vector of layer $l$.
- $\sigma^{[l]}(\cdot)$ denote the element-wise activation function of layer $l$.

For each layer $l = 1, 2, \dots, L$, forward propagation evaluates:

$$\mathbf{z}^{[l]} = \mathbf{W}^{[l]} \mathbf{a}^{[l-1]} + \mathbf{b}^{[l]}$$
$$\mathbf{a}^{[l]} = \sigma^{[l]}(\mathbf{z}^{[l]})$$

The final output is $\hat{\mathbf{y}} = \mathbf{a}^{[L]}$.

### Mini-Batch Vectorization

In practice, neural networks are trained on mini-batches of $m$ samples simultaneously to maximize hardware memory bandwidth and parallel matrix multiplication throughput.

Let $\mathbf{X} \in \mathbb{R}^{m \times n_0}$ be the input data matrix, where each row is an individual training sample $\mathbf{x}^{(i)T}$. The layer-wise equations become:

$$\mathbf{Z}^{[l]} = \mathbf{A}^{[l-1]} (\mathbf{W}^{[l]})^T + \mathbf{1}_m (\mathbf{b}^{[l]})^T \in \mathbb{R}^{m \times n_l}$$
$$\mathbf{A}^{[l]} = \sigma^{[l]}(\mathbf{Z}^{[l]}) \in \mathbb{R}^{m \times n_l}$$

where $\mathbf{A}^{[0]} = \mathbf{X}$, and $\mathbf{1}_m (\mathbf{b}^{[l]})^T$ represents row-wise broadcasting of the bias vector across all $m$ examples in the batch.

---

## The Role of Non-Linearity

A fundamental question in deep learning theory is: *Why can we not simply use linear activation functions ($\sigma(z) = z$) across all layers?*

### Mathematical Proof of Layer Collapse

Consider a 3-layer neural network with identity activations ($\sigma^{[l]}(\mathbf{z}) = \mathbf{z}$):

$$\mathbf{a}^{[1]} = \mathbf{W}^{[1]} \mathbf{x} + \mathbf{b}^{[1]}$$
$$\mathbf{a}^{[2]} = \mathbf{W}^{[2]} \mathbf{a}^{[1]} + \mathbf{b}^{[2]} = \mathbf{W}^{[2]} \left( \mathbf{W}^{[1]} \mathbf{x} + \mathbf{b}^{[1]} \right) + \mathbf{b}^{[2]}$$
$$\hat{\mathbf{y}} = \mathbf{a}^{[3]} = \mathbf{W}^{[3]} \mathbf{a}^{[2]} + \mathbf{b}^{[3]} = \mathbf{W}^{[3]} \left( \mathbf{W}^{[2]} \mathbf{W}^{[1]} \mathbf{x} + \mathbf{W}^{[2]} \mathbf{b}^{[1]} + \mathbf{b}^{[2]} \right) + \mathbf{b}^{[3]}$$

Expanding and grouping terms:

$$\hat{\mathbf{y}} = \underbrace{\left( \mathbf{W}^{[3]} \mathbf{W}^{[2]} \mathbf{W}^{[1]} \right)}_{\mathbf{W}'} \mathbf{x} + \underbrace{\left( \mathbf{W}^{[3]} \mathbf{W}^{[2]} \mathbf{b}^{[1]} + \mathbf{W}^{[3]} \mathbf{b}^{[2]} + \mathbf{b}^{[3]} \right)}_{\mathbf{b}'}$$

Notice that the product of matrices $\mathbf{W}' = \mathbf{W}^{[3]} \mathbf{W}^{[2]} \mathbf{W}^{[1]}$ is itself just a single matrix of dimension $n_3 \times n_0$, and $\mathbf{b}'$ is simply a vector of dimension $n_3 \times 1$. 

Therefore:
$$\hat{\mathbf{y}} = \mathbf{W}' \mathbf{x} + \mathbf{b}'$$

Regardless of how many layers a purely linear network contains—whether 3 or 10,000—it mathematically collapses into a single affine transformation equivalent to standard linear regression. It cannot learn decision boundaries more complex than hyperplanes. Introducing non-linear activation functions bends the coordinate space at each layer, enabling the model to construct arbitrarily complex, warped decision surfaces.

---

## Universal Approximation Theorem

The theoretical expressive power of feedforward neural networks is formalized by the **Universal Approximation Theorem** (established by George Cybenko in 1989 for sigmoidal activations, and generalized by Kurt Hornik in 1991 for arbitrary non-constant, bounded, continuous activation functions).

### Theorem Statement
> Let $\sigma(\cdot)$ be any continuous, non-constant, bounded activation function. Let $I_m \subset \mathbb{R}^m$ denote a compact (closed and bounded) subset of $\mathbb{R}^m$. The space of continuous functions on $I_m$ is denoted by $C(I_m)$.
> Then, for any given function $f \in C(I_m)$ and any arbitrary error tolerance $\epsilon > 0$, there exists an integer $N$ (number of hidden units), real constants $\alpha_i, b_i \in \mathbb{R}$, and real weight vectors $\mathbf{w}_i \in \mathbb{R}^m$ such that the single-hidden-layer network:
> $$F(\mathbf{x}) = \sum_{i=1}^{N} \alpha_i \sigma(\mathbf{w}_i^T \mathbf{x} + b_i)$$
> satisfies:
> $$\sup_{\mathbf{x} \in I_m} |F(\mathbf{x}) - f(\mathbf{x})| < \epsilon$$

### Depth vs. Width in Practice

While the theorem proves that a **single hidden layer with infinite width** can approximate any continuous function, it provides an *existence proof*, not an efficient construction. In practice:
1. Approximating highly oscillatory or compositional functions with a single flat layer may require an exponentially large number of neurons ($N \sim \mathcal{O}(2^d)$).
2. **Deep architectures (depth over width):** By composing multiple layers hierarchically, deep networks can compute compositional functions with exponentially fewer parameters. Each additional layer allows features to be recombined exponentially, creating a more parameter-efficient representation of real-world phenomena.

---

## Weight Initialization Strategies

Proper parameter initialization is critical to train deep networks successfully. If weights are initialized poorly, gradients will either vanish to zero or explode to infinity during backpropagation, preventing the network from learning.

### The Symmetry Problem of Zero Initialization

If all weights in a dense layer are initialized to the same constant (such as zero: $\mathbf{W}^{[l]} = \mathbf{0}$):
- For any input $\mathbf{x}$, every hidden neuron $i$ in layer 1 receives the exact same pre-activation $z_i^{[1]} = 0 + b_i$ and outputs the same activation $a_i^{[1]}$.
- During backpropagation, the gradients with respect to each weight connected to the same input will be completely identical:
  $$\frac{\partial \mathcal{L}}{\partial W_{i,j}^{[1]}} = \frac{\partial \mathcal{L}}{\partial W_{k,j}^{[1]}} \quad \forall i, k$$
- Gradient descent updates all neurons symmetrically. The hidden units never differentiate and continue to compute redundant features, reducing the effective width of the entire layer to a single neuron.

Weights must therefore be initialized **randomly** to break symmetry.

### Variance Preservation & Scaled Initialization

To prevent signal amplification or attenuation across layers, the variance of the activations during the forward pass and the variance of the gradients during the backward pass should remain approximately constant:

$$\text{Var}(z^{[l]}) \approx \text{Var}(z^{[l-1]})$$

Assuming zero-mean independent inputs and weights:
$$\text{Var}(z_i^{[l]}) = \sum_{j=1}^{n_{l-1}} \text{Var}(W_{ij}^{[l]} a_j^{[l-1]}) = n_{l-1} \text{Var}(W^{[l]}) \text{Var}(a^{[l-1]})$$

This relationship gives rise to modern standard initialization techniques:

| Method | Best Paired Activations | Uniform Distribution $\mathcal{U}(-a, a)$ | Normal Distribution $\mathcal{N}(0, \sigma^2)$ |
|---|---|---|---|
| **Xavier / Glorot** (Glorot & Bengio, 2010) | Sigmoid, Tanh, Linear | $a = \sqrt{\frac{6}{n_{in} + n_{out}}}$ | $\sigma^2 = \frac{2}{n_{in} + n_{out}}$ |
| **He / Kaiming** (He et al., 2015) | ReLU, Leaky ReLU, GELU | $a = \sqrt{\frac{6}{n_{in}}}$ | $\sigma^2 = \frac{2}{n_{in}}$ |
| **LeCun** (LeCun et al., 1998) | SELU, Tanh | $a = \sqrt{\frac{3}{n_{in}}}$ | $\sigma^2 = \frac{1}{n_{in}}$ |

*Note on He initialization:* Because ReLU zeroes out approximately half of all activations (when $z < 0$), the variance of the output is halved compared to linear units. He initialization compensates by scaling the variance by a factor of 2: $\text{Var}(W) = \frac{2}{n_{in}}$.

---

## Overfitting & Regularization in Neural Networks

Deep neural networks often have millions or billions of parameters, giving them the capacity to memorize training noise rather than learning generalizable underlying patterns. Regularization techniques constrain or penalize model capacity to ensure strong out-of-sample generalization.

### 1. Weight Decay ($L_2$ Regularization)

$L_2$ regularization augments the empirical loss $\mathcal{L}_0(\boldsymbol{\theta})$ with a penalty proportional to the squared Euclidean norm of the weight matrices:

$$\mathcal{L}_{\text{reg}}(\boldsymbol{\theta}) = \mathcal{L}_0(\boldsymbol{\theta}) + \frac{\lambda}{2} \sum_{l=1}^{L} \|\mathbf{W}^{[l]}\|_F^2$$

where $\|\mathbf{W}\|_F^2 = \sum_{i} \sum_{j} W_{ij}^2$, and $\lambda > 0$ is the regularization strength. The gradient with respect to a weight parameter is:

$$\nabla_{\mathbf{W}} \mathcal{L}_{\text{reg}} = \nabla_{\mathbf{W}} \mathcal{L}_0 + \lambda \mathbf{W}$$

Under standard gradient descent with learning rate $\eta$:
$$\mathbf{W} \leftarrow \mathbf{W} - \eta \left( \nabla_{\mathbf{W}} \mathcal{L}_0 + \lambda \mathbf{W} \right) = (1 - \eta \lambda)\mathbf{W} - \eta \nabla_{\mathbf{W}} \mathcal{L}_0$$

The factor $(1 - \eta \lambda) < 1$ shrinks the weights toward zero at every step, discouraging the network from relying heavily on any single feature or creating large, fragile parameter weights. *(Note: Biases are typically not regularized, as doing so introduces underfitting without preventing overfitting).*

### 2. Dropout (Srivastava et al., 2014)

Dropout is an efficient regularization technique that approximates training an ensemble of exponentially many thinned networks:

- **Training Phase:** For every forward pass on each training example, each neuron in layer $l$ is independently retained with probability $p$ (keep probability) or zeroed out with probability $1 - p$.
- Mathematically, a binary mask vector $\mathbf{r}^{[l]} \sim \text{Bernoulli}(p)$ is sampled and applied via element-wise multiplication:
  $$\widetilde{\mathbf{a}}^{[l]} = \mathbf{r}^{[l]} \odot \mathbf{a}^{[l]}$$
- **Inverted Dropout:** To keep the expected value of activations identical between training and test time without modifying the inference code, activations are scaled up by $\frac{1}{p}$ during training:
  $$\widetilde{\mathbf{a}}^{[l]} = \frac{\mathbf{r}^{[l]} \odot \mathbf{a}^{[l]}}{p}$$
- **Inference Phase:** Dropout is disabled. The full deterministic network evaluates test inputs directly without scaling.

Dropout prevents **co-adaptation** of features: no neuron can rely on the presence of a specific other neuron to correct its errors, forcing every unit to learn robust, self-reliant representations.

### 3. Early Stopping

During training, as model capacity is leveraged over hundreds of epochs:
1. **Training error** steadily decreases monotonically.
2. **Validation error** initially decreases, reaches a global minimum, and then begins to rise as the model overfits to the training set.

**Early stopping** monitors validation loss at the end of each epoch. If validation loss fails to improve for a pre-specified number of consecutive epochs (the **patience** hyperparameter), training is terminated, and the model weights from the epoch with the lowest validation loss are restored.

---

## Computational Graph Representation

Deep learning frameworks (such as PyTorch and TensorFlow) model neural computations as **Directed Acyclic Graphs (DAGs)**:

- **Nodes:** Represent mathematical operations (e.g., Matrix Multiply, Addition, ReLU) or state variables (Inputs, Weights, Biases).
- **Edges:** Represent directed data tensors flowing between operations.

```
       x (Input)        W[1] (Weights)
          \             /
           \           /
            v         v
        [ Matrix Multiply ]
                |
                v  (z_linear)       b[1] (Bias)
                + <------------------/
                |
                v  (z[1])
            [ ReLU ]
                |
                v  (a[1])
               ...
```

Computational graphs serve two major purposes:
1. **Forward Evaluation:** The framework executes a topological sort of the graph to compute intermediate tensors and the scalar loss $\mathcal{L}$.
2. **Automatic Differentiation:** By traversing the graph in reverse order from the loss node back to the parameters, the framework systematically applies the chain rule to accumulate gradients for every tensor where `requires_grad=True`.

Modern frameworks use **Dynamic Computational Graphs** (define-by-run), where the graph is constructed on the fly during the forward pass of each mini-batch. This enables dynamic control flow (such as Python `if` statements and loops inside model code) while maintaining exact automatic gradient computation.
