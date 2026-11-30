# Optimization Techniques

**PREREQUISITE TOPICS:** Neural Network Fundamentals, Backpropagation & Gradient Flow  
**LEARNING OUTCOMES:** Understand what an optimizer does, how learning rate impacts training, and the differences between SGD, Momentum, RMSprop, and Adam.

---

## What is an Optimizer?

Once backpropagation calculates the gradients (which direction each weight needs to change), the **optimizer** is the algorithm that actually updates the weights to minimize the loss.

Think of it like driving a car down a mountain into a valley:
- The **gradient** is the steepness of the road.
- The **optimizer** is how you steer, press the gas pedal, and brake.
- If you drive too fast, you might fly off the cliff (overshoot). If you drive too slow, it will take days to reach the bottom.

---

## The Learning Rate ($\alpha$)

The **learning rate** is the single most important hyperparameter in training neural networks. It determines the size of the step the optimizer takes in each iteration:
$$w_{\text{new}} = w_{\text{old}} - \alpha \times \text{gradient}$$

### What happens if the Learning Rate is:
- **Too large:** The weights jump wildly back and forth across the valley, failing to settle down, and training diverges (exploding loss).
- **Too small:** The model takes microscopic baby steps. Training is painfully slow and may get stuck before reaching good performance.
- **Just right:** The model steadily moves downhill and settles smoothly at the bottom of the loss landscape.

---

## 1. Stochastic Gradient Descent (SGD) & Mini-Batch

Standard gradient descent computes the gradient using the *entire* dataset before updating weights once. If you have 1 million images, calculating all of them for one single update is way too slow!

### Three Flavors of Gradient Descent:
1. **Batch Gradient Descent:** Uses 100% of the training data for each step. Stable but very slow on big data.
2. **Stochastic Gradient Descent (SGD):** Picks **1 random sample** at a time to update weights. Very fast, but updates jump around noisily.
3. **Mini-Batch Gradient Descent (Modern Standard):** Picks a small batch (e.g., 32, 64, or 128 samples) at a time. It combines the speed of hardware vectorization with stable updates.

---

## 2. SGD with Momentum

### The Problem with Plain SGD:
In steep ravines (valleys where one direction is very steep and the path to the bottom is gentle), plain SGD bounces aggressively side-to-side between the walls while making very slow progress toward the exit.

### The Solution: Momentum
Think of a heavy bowling ball rolling downhill:
- As it rolls in the right direction, it builds up **momentum** (velocity).
- Small sideways bumps cancel out, while forward speed continues to accelerate.

In code, momentum keeps a running history of previous steps:
$$v_t = \beta \cdot v_{t-1} + \alpha \cdot \text{gradient}$$
$$w_{\text{new}} = w_{\text{old}} - v_t$$
(Usually, $\beta = 0.9$).

---

## 3. RMSprop (Root Mean Squared Propagation)

Different weights learn at different speeds. Some features change frequently, while others are rare.

**RMSprop** adapts the learning rate for each individual parameter:
- If a weight's gradient has been consistently huge, RMSprop divides its learning rate by a running average of squares, slowing it down.
- If a weight's gradient has been tiny, RMSprop boosts its step size.

This prevents any single parameter from blowing up and helps navigate tricky ravines.

---

## 4. Adam (Adaptive Moment Estimation)

**Adam** is the gold-standard optimizer used by default in almost all modern deep learning.

### Why is Adam so good?
It combines the best of both worlds:
1. **Momentum:** It tracks the direction of movement to speed up downhill progress.
2. **RMSprop:** It adapts the step size individually for every single parameter.

Because of this combination, Adam works out of the box with default settings on nearly any problem.

---

## Comparing Optimizers: Beginner Cheat Sheet

| Optimizer | Analogy | When to Use | Default Learning Rate |
| :--- | :--- | :--- | :--- |
| **SGD** | Walking carefully step-by-step | Simple problems, baselines | `0.01` to `0.1` |
| **SGD + Momentum** | Heavy bowling ball rolling downhill | Computer vision (often paired with cosine schedules) | `0.01` |
| **RMSprop** | Adaptive shock absorbers | Recurrent networks (RNNs) | `0.001` |
| **Adam** | Smart self-driving car on cruise control | **Default choice for almost everything** | `0.001` or `3e-4` |

---

## Using Optimizers in PyTorch

```python
import torch
import torch.nn as nn
import torch.optim as optim

# Create a simple linear model
model = nn.Linear(10, 1)

# Option 1: Plain SGD
optimizer_sgd = optim.SGD(model.parameters(), lr=0.01)

# Option 2: SGD with Momentum
optimizer_momentum = optim.SGD(model.parameters(), lr=0.01, momentum=0.9)

# Option 3: Adam (Recommended Default!)
optimizer_adam = optim.Adam(model.parameters(), lr=0.001)

# Inside your training loop:
# 1. Clear old gradients
optimizer_adam.zero_grad()

# 2. Forward pass & compute loss
x_sample = torch.randn(32, 10) # batch of 32
prediction = model(x_sample)
loss = prediction.sum()

# 3. Calculate gradients
loss.backward()

# 4. Take a step!
optimizer_adam.step()
```

---

## Key Takeaways for Beginners

- The **optimizer** updates weights based on gradients to reduce loss.
- The **learning rate** controls step size—start with `0.001` when in doubt.
- **SGD** takes noisy steps; **Momentum** adds inertia to smooth out the path.
- **Adam** combines Momentum and adaptive step sizes, making it the most reliable default choice for beginners.
