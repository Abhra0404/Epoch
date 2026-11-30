# CNN Architectures

**PREREQUISITE TOPICS:** Neural Network Fundamentals, Backpropagation & Gradient Flow, Linear Algebra (2D Arrays, Tensors)  
**LEARNING OUTCOMES:** Understand the mechanics of 2D convolutions, compute output spatial dimensions and receptive fields, contrast pooling strategies, analyze foundational architectures (LeNet-5, AlexNet, VGGNet), evaluate modern structural innovations (Inception, ResNet, DenseNet, MobileNet), and calculate parameter counts and FLOPs.

---

## Core Convolutional Operations

Standard Multi-Layer Perceptrons fail on image data for two primary reasons:
1. **Parameter Explosion:** A modest $256 \times 256 \times 3$ RGB image contains $196,608$ input values. Connecting this to a single hidden layer of $1024$ neurons requires over $200$ million weight parameters, leading to immediate overfitting and memory exhaustion.
2. **Loss of Spatial Topology:** Flattening an image into a 1D vector completely destroys the spatial relationships between adjacent pixels.

A **Convolutional Neural Network (CNN)** preserves spatial geometry by applying localized, sliding parameter tensors called **kernels** (or **filters**) across the input tensor.

```
   Input Tensor (W x H x C_in)         Kernel Filter (K x K x C_in)      Output Feature Map
   +---+---+---+---+                  +---+---+                          +---+---+---+
   | 1 | 2 | 0 | 1 |                  | 1 | 0 |                          | 6 | 8 | 4 |
   +---+---+---+---+      *           +---+---+               =          +---+---+---+
   | 0 | 3 | 2 | 1 |                  | 0 | 1 |                          | 7 | 5 | 9 |
   +---+---+---+---+                  +---+---+                          +---+---+---+
   | 2 | 1 | 4 | 0 |                                                     | 4 | 8 | 6 |
   +---+---+---+---+                                                     +---+---+---+
```

### Mathematical Formulation of 2D Convolution

In deep learning libraries, the convolution operation is formally implemented as **cross-correlation** (omitting the kernel reflection step of formal mathematical convolution).

For an input tensor $\mathbf{X} \in \mathbb{R}^{H_{in} \times W_{in} \times C_{in}}$, a convolutional layer with $C_{out}$ output channels uses a weight tensor $\mathbf{W} \in \mathbb{R}^{K_h \times K_w \times C_{in} \times C_{out}}$ and bias vector $\mathbf{b} \in \mathbb{R}^{C_{out}}$. The pre-activation at output position $(i, j)$ in channel $k$ is:

$$Z_{i, j, k} = \sum_{c=1}^{C_{in}} \sum_{m=0}^{K_h - 1} \sum_{n=0}^{K_w - 1} X_{i \cdot S + m - P, \; j \cdot S + n - P, \; c} \cdot W_{m, n, c, k} + b_k$$

where $S$ is the stride and $P$ is the padding.

### Spatial Dimension Formula

Given an input spatial dimension of width $W$, kernel width $K$, padding $P$, and stride $S$, the output spatial width $O$ is:

$$O = \left\lfloor \frac{W - K + 2P}{S} \right\rfloor + 1$$

- **Valid Padding ($P = 0$):** No padding applied; spatial dimensions shrink by $K - 1$ when $S = 1$.
- **Same Padding ($P = \frac{K - 1}{2}$ for odd $K$ with $S = 1$):** Zeros are padded symmetrically around borders so that output spatial dimensions exactly match input dimensions ($O = W$).

---

## Inductive Biases of CNNs

The superior generalization of CNNs on spatial data stems from two structural constraints (inductive biases):

1. **Local Connectivity (Sparse Interactions):** Unlike dense layers where every output unit connects to every input feature, each unit in a convolutional feature map connects only to a small, localized region of the input known as its **local receptive field**. This mirrors biological visual processing in the primary visual cortex (Hubel & Wiesel, 1959).
2. **Weight Sharing (Parameter Tying):** The exact same kernel weights are reused across every spatial patch of the image. This assumes that a visual pattern (such as an edge, texture, or corner) is equally meaningful regardless of where it appears in the frame.
3. **Translation Equivariance:** If an input image is shifted by translation operator $g$, the resulting feature map is shifted by the identical translation:
   $$f(g(\mathbf{x})) = g(f(\mathbf{x}))$$
   Translation *invariance* (producing identical classification output regardless of object position) is subsequently achieved through spatial pooling operations.

---

## Pooling & Receptive Field

### 1. Spatial Pooling

Pooling layers downsample feature maps along their spatial dimensions ($H, W$), reducing computational cost and memory footprint while increasing spatial invariance.

- **Max Pooling:** Extracts the maximum activation within a sliding $K \times K$ window (typically $2 \times 2$ with stride $S = 2$):
  $$Y_{i, j} = \max_{0 \le m, n < K} X_{i \cdot S + m, \; j \cdot S + n}$$
  Max pooling acts as a feature detector: it preserves whether a detected feature was present in the patch, discarding minor translational jitter.
- **Average Pooling:** Computes the arithmetic mean over the window, smoothing spatial activations.
- **Global Average Pooling (GAP):** Averages each entire $H \times W$ feature map into a single scalar ($1 \times 1 \times C$). GAP eliminates millions of fully connected parameters at the end of modern CNN backbones (such as ResNet), drastically mitigating overfitting.

---

### 2. Effective Receptive Field (ERF)

The **receptive field** of a neuron in layer $l$ is the spatial region in the original input image that contributes to that neuron's activation.

For a stack of layers with kernel sizes $k_l$ and strides $s_l$, the receptive field size $r_l$ expands recursively:

$$r_l = r_{l-1} + (k_l - 1) \cdot \prod_{i=1}^{l-1} s_i$$

**The Principle of Factorization (VGGNet):**
Two stacked $3 \times 3$ convolutions with stride 1 have an effective receptive field of:
$$r_2 = 3 + (3 - 1) \cdot 1 = 5 \quad (\text{equivalent to a single } 5 \times 5 \text{ convolution})$$
Three stacked $3 \times 3$ convolutions achieve an effective receptive field of:
$$r_3 = 5 + (3 - 1) \cdot 1 = 7 \quad (\text{equivalent to a single } 7 \times 7 \text{ convolution})$$

#### Why Stacking Small Filters is Superior:
- **Parameter Reduction:** A $7 \times 7$ kernel with $C$ channels has $7 \times 7 \times C^2 = 49 C^2$ weights. Three $3 \times 3$ kernels have $3 \times (3 \times 3 \times C^2) = 27 C^2$ weights—a **$45\%$ reduction in parameters**.
- **Increased Non-Linearity:** Three $3 \times 3$ layers incorporate three consecutive activation functions rather than one, allowing the network to learn significantly richer decision boundaries.

---

## Foundational CNN Architectures

```
LeNet-5 (1998)     AlexNet (2012)        VGGNet (2014)         ResNet (2015)
  [Conv 5x5]        [Conv 11x11]          [Conv 3x3] x2         [Conv 7x7]
      |                  |                     |                     |
   [AvgPool]          [MaxPool]             [MaxPool]           [Residual Block]
      |                  |                     |                  |-----+
  [Conv 5x5]        [Conv 5x5]            [Conv 3x3] x2          |     | (Skip)
      |                  |                     |                  | [F(x)]
   [AvgPool]          [MaxPool]             [MaxPool]             v     v
      |                  |                     |                  (+) <-+
   [Dense]            [Conv 3x3] x3         [Conv 3x3] x3            |
      |                  |                     |                [Global AvgPool]
   (Output)           [Dense 4096]          [Dense 4096]             |
                         |                     |                  (Output)
                      (Output)              (Output)
```

### 1. LeNet-5 (LeCun et al., 1998)
Pioneered the modern CNN paradigm for handwritten digit recognition (MNIST):
- Alternating layers of $5 \times 5$ convolutions and $2 \times 2$ average pooling followed by dense layers.
- Used sigmoid and tanh activations, which constrained network depth to 5 layers due to vanishing gradients.

### 2. AlexNet (Krizhevsky, Sutskever, & Hinton, 2012)
Won the ImageNet Challenge by an unprecedented margin, igniting the modern deep learning revolution:
- Scaled depth to 8 parameterized layers ($5$ convolutional, $3$ fully connected).
- Replaced saturating activations with **ReLU**, preventing vanishing gradients.
- Introduced **Dropout ($p = 0.5$)** and extensive data augmentation to combat overfitting in the $4096$-unit dense layers.
- Trained across two parallel GPUs using overlapping max pooling ($3 \times 3$ with stride $2$).

### 3. VGGNet (Simonyan & Zisserman, 2014)
Demonstrated that simplicity and depth matter more than specialized filter shapes:
- Replaced large filters ($11 \times 11, 5 \times 5$) entirely with homogeneous, repeated blocks of **$3 \times 3$ convolutions** with stride 1 and padding 1, punctuated by $2 \times 2$ max pooling.
- Scaled depth successfully to 16 (VGG-16) and 19 (VGG-19) layers.

---

## Modern Deep Architectural Paradigms

### 1. GoogLeNet / Inception (Szegedy et al., 2014)

Rather than forcing a single kernel size at each layer, the **Inception Block** computes multi-scale features in parallel:

```
                      Previous Layer
                       /    |    \     \
                      /     |     \     \
             [1x1 Conv] [1x1] [1x1] [3x3 MaxPool]
                 |        |     |         |
                 |      [3x3] [5x5]   [1x1 Conv]
                 \        |     /         /
                  \       |    /         /
                [ Filter Concatenation ]
```

- **$1 \times 1$ Bottleneck Convolutions:** Applying a $1 \times 1 \times C_{in}$ convolution projects feature maps into a lower channel dimension ($C_{out} < C_{in}$), functioning as a cross-channel linear combination that drastically reduces FLOPs before expensive $3 \times 3$ or $5 \times 5$ spatial convolutions.

---

### 2. ResNet (Residual Networks; He et al., 2015)

Prior to ResNet, stacking layers beyond $\sim 20-30$ led to the **degradation problem**: deeper networks exhibited *higher training error* than shallower counterparts, an issue distinct from overfitting or vanishing gradients.

ResNet reformulates the learning objective: instead of training a stack of layers to fit an underlying mapping $\mathcal{H}(\mathbf{x})$, the layers explicitly learn a **residual mapping** $\mathcal{F}(\mathbf{x}) = \mathcal{H}(\mathbf{x}) - \mathbf{x}$:

$$\mathbf{y} = \mathcal{F}(\mathbf{x}, \{\mathbf{W}_i\}) + \mathbf{x}$$

where $\mathbf{x}$ is injected via an **identity skip connection**.

- If an identity mapping is optimal, the network easily drives the weights of $\mathcal{F}(\mathbf{x}) \to \mathbf{0}$, ensuring that a deeper model performs at least as well as its shallower baseline.
- As derived in gradient flow theory, the identity connection creates an uninterrupted highway:
  $$\frac{\partial \mathcal{L}}{\partial \mathbf{x}} = \frac{\partial \mathcal{L}}{\partial \mathbf{y}} \left( \frac{\partial \mathcal{F}}{\partial \mathbf{x}} + \mathbf{I} \right)$$
  allowing gradients to flow directly back to the earliest layers without exponential decay, enabling architectures of 152 layers and beyond.

---

### 3. DenseNet (Densely Connected Networks; Huang et al., 2017)

DenseNet connects *every layer to every subsequent layer* via **concatenation** rather than summation:

$$\mathbf{x}_l = H_l\left( \left[ \mathbf{x}_0, \mathbf{x}_1, \dots, \mathbf{x}_{l-1} \right] \right)$$

- Each layer receives the concatenated feature maps of all preceding layers as input.
- Promotes maximum feature reuse, alleviates vanishing gradients, and requires fewer parameters per layer (using a low **growth rate** $k \approx 32$).

---

### 4. MobileNet & Depthwise Separable Convolutions (Howard et al., 2017)

To run deep models efficiently on edge devices, MobileNet factorizes standard convolution into two decoupled steps:

```
Standard Convolution:             Depthwise Separable Convolution:
[Input] -> [Spatial + Channel]    [Input] -> [Depthwise: Spatial only] -> [Pointwise: 1x1 Channel]
```

1. **Depthwise Convolution:** Applies a single spatial $K \times K$ filter per input channel independently (computational cost: $H \times W \times K^2 \times C_{in}$).
2. **Pointwise Convolution:** Applies a standard $1 \times 1$ convolution across all channels to linearly combine spatial features (computational cost: $H \times W \times 1^2 \times C_{in} \times C_{out}$).

#### Computational Savings Ratio:
$$\frac{\text{Cost}_{\text{Depthwise Separable}}}{\text{Cost}_{\text{Standard}}} = \frac{H W K^2 C_{in} + H W C_{in} C_{out}}{H W K^2 C_{in} C_{out}} = \frac{1}{C_{out}} + \frac{1}{K^2}$$

For standard $3 \times 3$ filters ($K = 3$):
$$\approx \frac{1}{9} \approx 0.11$$
Depthwise separable convolutions reduce computation by **$8-9\times$** with only a minor ($1-2\%$) drop in ImageNet Top-1 accuracy.

---

## Parameter Count & FLOPs Calculations

Understanding computational budgeting is fundamental for deploying vision models:

### 1. Convolutional Layer Parameter Count
For a layer with kernel size $K \times K$, $C_{in}$ input channels, and $C_{out}$ output filters with biases:

$$\text{Parameters} = \left( K \times K \times C_{in} + 1 \right) \times C_{out}$$

*Example:* A $3 \times 3$ conv layer with $64$ input channels and $128$ output channels:
$$\text{Params} = (3 \times 3 \times 64 + 1) \times 128 = (576 + 1) \times 128 = 73,856 \text{ parameters}$$

### 2. Computational Complexity (FLOPs)
For an output feature map of spatial dimensions $H_{out} \times W_{out}$:

$$\text{MACs (Multiply-Accumulates)} = H_{out} \times W_{out} \times K^2 \times C_{in} \times C_{out}$$
$$\text{FLOPs} \approx 2 \times \text{MACs}$$
