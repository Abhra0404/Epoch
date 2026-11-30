# Loss Function and Gradient Descent

**PREREQUISITE TOPICS:** Simple Linear Regression  
**LEARNING OUTCOMES:** Understand how machine learning models measure their mistakes with loss functions, how gradient descent updates parameters step-by-step, and how to choose the right learning rate.

---

## What is a Loss Function?

When a machine learning model starts, its predictions are purely random guesses.
A **loss function** is simply a scoreboard that tells the computer: *"How wrong are your predictions?"*

For regression problems, the most popular loss function is **Mean Squared Error (MSE)**:
$$\text{MSE} = \frac{1}{n} \sum_{i=1}^{n} (y_i - \hat{y}_i)^2$$

In words:
1. Take the difference between real answer ($y$) and prediction ($\hat{y}$).
2. Square it so negative errors don't cancel out positive errors.
3. Average this across all training examples.

A lower MSE means the model is making better predictions.

---

## What is Gradient Descent?

**Gradient Descent** is the optimization engine behind almost all modern machine learning and deep learning.

### The Foggy Mountain Intuition:
Imagine you are hiking on a mountain covered in dense fog. You want to reach the bottom of the valley (minimum error), but you can't see more than 2 feet in front of you.
What do you do?
1. Look at the ground directly beneath your feet to see which way slopes downward.
2. Take a small step downhill.
3. Repeat this process over and over until the ground feels flat.

In math:
- The **slope/gradient** tells you which way is uphill.
- You take a step in the **opposite direction** (downhill) to reduce the loss.

---

## The Update Rule

For any parameter $w$ (like a slope or weight), gradient descent updates it using this simple formula:
$$w_{\text{new}} = w_{\text{old}} - (\alpha \times \text{gradient})$$

Here, $\alpha$ (alpha) is the **learning rate**.

### The Learning Rate ($\alpha$)
The learning rate controls how big of a step you take down the mountain:
- **Too Large (e.g. $\alpha = 1.0$):** You take giant leaps. You might overshoot the valley completely and jump out of the mountain (divergence).
- **Too Small (e.g. $\alpha = 0.000001$):** You take microscopic baby steps. It will take hours or days to reach the bottom.
- **Good Default:** Typically values like `0.01`, `0.001`, or `0.0001` work well.

---

## Batch vs. Stochastic vs. Mini-Batch Gradient Descent

How much data should the algorithm look at before taking a step?

1. **Batch Gradient Descent:**
   - Looks at **all data points** before taking a single step.
   - Very stable, but very slow if your dataset has millions of rows.
2. **Stochastic Gradient Descent (SGD):**
   - Looks at **1 single random data point**, calculates error, and takes a step immediately.
   - Super fast, but the steps jump around erratically like a drunk walk.
3. **Mini-Batch Gradient Descent (Best of both worlds):**
   - Looks at a small cluster of points (e.g. 32 or 64 samples at a time).
   - Fast, smooth, and standard in modern machine learning.

---

## Gradient Descent in Python from Scratch

Here is a 15-line implementation of gradient descent finding the slope $m$ for $y = 2x$:

```python
import numpy as np

# Training data: y = 2 * x
X = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([2.0, 4.0, 6.0, 8.0])

# Start with a random guess for slope m
m = 0.0
learning_rate = 0.05
epochs = 50

for epoch in range(epochs):
    # 1. Forward prediction: y_pred = m * X
    y_pred = m * X
    
    # 2. Calculate MSE error
    error = y_pred - y
    loss = np.mean(error ** 2)
    
    # 3. Calculate gradient (derivative of MSE with respect to m)
    gradient = (2 / len(X)) * np.sum(error * X)
    
    # 4. Update m by taking a step downhill
    m = m - (learning_rate * gradient)
    
    if (epoch + 1) % 10 == 0:
        print(f"Epoch {epoch+1}: Slope m = {m:.3f}, Loss = {loss:.4f}")

print(f"\nFinal learned slope: {m:.2f} (Target was 2.0)")
```

---

## Key Takeaways for Beginners

- A **loss function** measures how far off your predictions are.
- **Gradient Descent** is an iterative algorithm that adjusts weights downhill to minimize the loss.
- The **learning rate** controls the step size: too big overshoots, too small is too slow.
- **Mini-batch gradient descent** is the practical standard that balances speed and stability.
