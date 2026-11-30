# Activation Functions

**PREREQUISITE TOPICS:** Neural Network Fundamentals  
**LEARNING OUTCOMES:** Understand what an activation function does, why non-linearity is essential, and when to use popular activation functions like ReLU, Sigmoid, Tanh, Leaky ReLU, and Softmax.

---

## Why Do We Need Activation Functions?

In any neural network, every neuron calculates:
$$z = w_1 x_1 + w_2 x_2 + \dots + b$$

This formula is **linear** (it's just a combination of straight lines).

If we connect hundreds of neurons together without activation functions, the entire network—no matter how many layers or neurons it has—can only ever draw a straight line or flat plane. It would never be able to classify complex shapes, curves, pictures, or voice audio.

An **activation function** takes that linear number $z$ and bends it (adds **non-linearity**):
$$\text{output} = f(z)$$

This simple bending allows the network to approximate any curve, boundary, or pattern in the universe.

---

## Common Activation Functions Overview

Here is a quick cheat-sheet of the most popular activation functions and where they are used:

| Activation Function | Output Range | Main Use Case | Key Strength |
| :--- | :--- | :--- | :--- |
| **ReLU** | $[0, \infty)$ | Hidden layers (Default choice) | Super fast, avoids vanishing gradients |
| **Leaky ReLU** | $(-\infty, \infty)$ | Hidden layers | Prevents neurons from permanently "dying" |
| **Sigmoid** | $(0, 1)$ | Output layer for Yes/No decisions | Outputs a clean probability |
| **Softmax** | $(0, 1)$, sums to 1 | Output layer for Multi-class choices | Turns scores into a probability distribution |
| **Tanh** | $(-1, 1)$ | Hidden layers / RNNs | Zero-centered outputs |

---

## 1. ReLU (Rectified Linear Unit)

**ReLU** is the most widely used activation function in modern deep learning for hidden layers.

### Formula:
$$f(z) = \max(0, z)$$

### How it works:
- If the input $z$ is positive, it keeps the exact same number ($f(z) = z$).
- If the input $z$ is negative, it turns it into zero ($f(z) = 0$).

### Why ReLU is so popular:
1. **Extremely fast to compute:** The computer just checks if a number is greater than zero. No exponents or square roots needed.
2. **No vanishing gradient for positive values:** The slope for positive numbers is always 1, meaning gradients flow freely without shrinking.

### The "Dying ReLU" Problem:
If a neuron gets a very large negative bias during training, it might output 0 for every single data point. When that happens, its slope is 0, so its gradient is 0, and it can never update its weights again—it effectively "dies."

---

## 2. Leaky ReLU

**Leaky ReLU** is a variation designed specifically to solve the "Dying ReLU" issue.

### Formula:
$$f(z) = \begin{cases} z & \text{if } z > 0 \\ 0.01 z & \text{if } z \le 0 \end{cases}$$

Instead of flattening negative numbers to zero, it gives them a tiny slope (like $0.01$). This keeps a tiny gradient alive so the neuron can recover and learn again.

---

## 3. Sigmoid

The **Sigmoid** function takes any number (from negative infinity to positive infinity) and squashes it into a smooth value between 0 and 1.

### Formula:
$$\sigma(z) = \frac{1}{1 + e^{-z}}$$

### When to use Sigmoid:
- **Output layer for Binary Classification:** Because its output is always between 0 and 1, it is perfect for representing a probability (e.g. "There is an 85% chance this email is spam").
- **Avoid in hidden layers:** For very large positive or negative values, the curve flattens out, causing the gradient to become nearly zero (vanishing gradient problem).

---

## 4. Tanh (Hyperbolic Tangent)

The **Tanh** function looks like an S-curve similar to Sigmoid, but it squashes numbers between **-1 and +1**.

### Formula:
$$\tanh(z) = \frac{e^z - e^{-z}}{e^z + e^{-z}}$$

### Why choose Tanh over Sigmoid:
- **Zero-centered:** Its output average is around 0 rather than 0.5. This helps keep data balanced as it flows into the next layer.
- Often used in Recurrent Neural Networks (RNNs) and LSTMs.

---

## 5. Softmax

**Softmax** is used almost exclusively in the **final output layer** when you have multiple mutually exclusive categories (e.g., classifying an image into Cat, Dog, or Bird).

### How it works:
1. It takes raw scores (called **logits**) from the last layer.
2. Exponentiates them to make them all positive.
3. Divides each by the sum of all exponentiated scores.

### Formula:
$$\text{Softmax}(z_i) = \frac{e^{z_i}}{\sum_{j=1}^{K} e^{z_j}}$$

### Example:
If raw output scores are: `[Cat: 2.0, Dog: 1.0, Bird: 0.1]`
Softmax converts them to: `[Cat: 0.65 (65%), Dog: 0.24 (24%), Bird: 0.11 (11%)]`
Notice that all numbers are between 0 and 1, and they **sum up to exactly 1.0 (100%)**!

---

## Practical PyTorch Code Example

```python
import torch
import torch.nn.functional as F

# Sample raw scores (logits) from a neuron
raw_values = torch.tensor([-2.0, -0.5, 0.0, 1.5, 3.0])

# 1. ReLU
print("ReLU:", F.relu(raw_values))
# Output: [0., 0., 0., 1.5, 3.0]

# 2. Leaky ReLU
print("Leaky ReLU:", F.leaky_relu(raw_values, negative_slope=0.01))

# 3. Sigmoid (between 0 and 1)
print("Sigmoid:", torch.sigmoid(raw_values))

# 4. Softmax (turns scores into percentages that sum to 1)
class_logits = torch.tensor([2.0, 1.0, 0.1])
probabilities = F.softmax(class_logits, dim=0)
print("Softmax Probabilities:", probabilities)
print("Sum of Probabilities:", probabilities.sum().item()) # Exactly 1.0
```

---

## Beginner Rule of Thumb

- **For Hidden Layers:** Always start with **ReLU**. If you notice dead neurons during training, try **Leaky ReLU**.
- **For Output Layer:**
  - Predicting a single number (e.g., price, temperature): **No activation** (Linear).
  - Predicting Yes/No (Binary classification): **Sigmoid**.
  - Predicting 1 of several categories (Multi-class): **Softmax**.
