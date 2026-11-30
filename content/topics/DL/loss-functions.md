# Loss Functions

**PREREQUISITE TOPICS:** Neural Network Fundamentals, Basic Algebra  
**LEARNING OUTCOMES:** Understand what a loss function does, how it measures error, and when to use MSE, MAE, Binary Cross-Entropy, and Categorical Cross-Entropy.

---

## What is a Loss Function?

A **loss function** (also called a cost function or objective function) measures **how wrong** a neural network's predictions are compared to the true correct answers.

- **High loss:** The model's predictions are way off.
- **Low loss:** The model's predictions are close to the true values.
- **Zero loss:** Perfect predictions (rarely happens in practice).

During training, the goal of the optimizer (like Gradient Descent) is to adjust the network's weights to make the loss as small as possible.

---

## Loss Functions for Regression (Predicting Numbers)

When your goal is to predict a continuous number (such as a house price, tomorrow's temperature, or stock price), you use **Regression Loss Functions**.

### 1. Mean Squared Error (MSE / L2 Loss)
MSE calculates the difference between prediction and actual value, squares that difference, and averages it across all samples.

#### Formula:
$$\text{MSE} = \frac{1}{n} \sum_{i=1}^{n} (y_i - \hat{y}_i)^2$$

- **Why square the difference?**
  1. It turns negative errors into positive numbers so they don't cancel each other out.
  2. It heavily penalizes large mistakes! If your prediction is off by 2, penalty is 4. If you are off by 10, penalty is 100!
- **When to use:** The standard default choice for regression problems.

### 2. Mean Absolute Error (MAE / L1 Loss)
MAE calculates the absolute difference between prediction and actual value without squaring it.

#### Formula:
$$\text{MAE} = \frac{1}{n} \sum_{i=1}^{n} |y_i - \hat{y}_i|$$

- **When to use MAE:** When your dataset contains **outliers** (extreme weird values). Because MAE doesn't square the error, a single huge mistake won't distort your entire model.

---

## Loss Functions for Classification (Predicting Categories)

When your goal is to sort data into categories, you use **Cross-Entropy Loss**.

### 1. Binary Cross-Entropy (BCE)
Used when there are only **two possible classes** (e.g., Spam vs. Not Spam, Fraud vs. Legitimate).

#### Formula:
$$\text{BCE} = - \frac{1}{n} \sum_{i=1}^{n} \Big[ y_i \log(\hat{y}_i) + (1 - y_i) \log(1 - \hat{y}_i) \Big]$$

#### How it works intuitively:
- If the true answer is **1** ($y=1$): the loss is $-\log(\hat{y})$. If the model predicts $0.99$, the loss is almost 0. If it predicts $0.01$, $-\log(0.01)$ gives a huge penalty!
- If the true answer is **0** ($y=0$): the second term kicks in, heavily penalizing predictions close to 1.

### 2. Categorical Cross-Entropy
Used when there are **3 or more mutually exclusive classes** (e.g., Cat, Dog, Bird).

#### Formula:
$$\text{Loss} = - \sum_{k=1}^{K} y_k \log(\hat{y}_k)$$

Where $y$ is a one-hot encoded vector (e.g., `[1, 0, 0]` for Cat) and $\hat{y}$ are the Softmax probabilities predicted by the model.

---

## Summary Selection Guide

| Problem Type | Model Output | Output Activation | Recommended Loss Function |
| :--- | :--- | :--- | :--- |
| **Predicting a value** (Price, Age) | Single real number | None (Linear) | **MSE** (or **MAE** if many outliers) |
| **Yes/No Classification** (Spam/Not Spam) | Probability (0 to 1) | Sigmoid | **Binary Cross-Entropy (BCELoss)** |
| **Multi-class Choice** (Cat, Dog, Bird) | Probability distribution | Softmax | **Cross-Entropy Loss** |

---

## Code Example: Using Loss Functions in PyTorch

```python
import torch
import torch.nn as nn

# --- 1. Regression Example (MSE) ---
mse_loss = nn.MSELoss()
predicted_prices = torch.tensor([250.0, 310.0, 180.0]) # in thousands
actual_prices = torch.tensor([260.0, 300.0, 190.0])
loss_reg = mse_loss(predicted_prices, actual_prices)
print("MSE Loss:", loss_reg.item())

# --- 2. Binary Classification (BCE) ---
bce_loss = nn.BCELoss()
predicted_probs = torch.tensor([0.9, 0.1, 0.8]) # model confidence for spam
true_labels = torch.tensor([1.0, 0.0, 1.0])     # actual labels (1=spam, 0=ham)
loss_bce = bce_loss(predicted_probs, true_labels)
print("Binary Cross-Entropy Loss:", loss_bce.item())

# --- 3. Multi-Class Classification ---
# PyTorch's nn.CrossEntropyLoss automatically combines Softmax + CrossEntropy
ce_loss = nn.CrossEntropyLoss()
# Raw scores (logits) for 2 images across 3 classes [Cat, Dog, Bird]
predicted_logits = torch.tensor([[2.5, 0.5, 0.1],   # image 1 looks like Cat (idx 0)
                                 [0.2, 3.1, 0.8]])  # image 2 looks like Dog (idx 1)
true_classes = torch.tensor([0, 1]) # true indices: Image 1 is Cat (0), Image 2 is Dog (1)
loss_ce = ce_loss(predicted_logits, true_classes)
print("Categorical Cross-Entropy Loss:", loss_ce.item())
```

---

## Key Takeaways for Beginners

- A **loss function** gives a numerical score for how wrong the model is.
- For **regression** (predicting numbers), use **MSE**.
- For **binary classification** (2 choices), use **Binary Cross-Entropy**.
- For **multi-class classification** (3+ choices), use **Categorical Cross-Entropy**.
- During training, the optimizer tweaks weights so that this loss gets as close to zero as possible.
