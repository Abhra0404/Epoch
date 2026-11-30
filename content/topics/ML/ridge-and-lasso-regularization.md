# Ridge and Lasso Regularization

**PREREQUISITE TOPICS:** Multiple Linear Regression, Loss Function and Gradient Descent  
**LEARNING OUTCOMES:** Understand what overfitting is, why models need regularization, and how Ridge (L2) and Lasso (L1) prevent models from memorizing noise.

---

## What is Overfitting?

When you train a machine learning model, you want it to learn the **general pattern**, not memorize the training data.

### The Student Analogy:
- **Good Learning:** A student understands math concepts. When presented with a brand new exam question, they can solve it easily.
- **Overfitting:** A student memorizes the exact numbers in the practice textbook. They get 100% on homework, but completely fail the real exam when numbers change!

In linear regression, overfitting happens when a model has too many features and assigns giant, wild coefficients to fit every tiny random fluctuation in the training set.

---

## What is Regularization?

**Regularization** is a technique that penalizes models for having excessively large or complex coefficients.

Think of it like adding a "speed ticket" penalty to the loss function:
$$\text{Total Loss} = \text{Prediction Error} + \text{Penalty for Large Weights}$$

If a model tries to set huge weights to fit noise, the penalty skyrockets. This forces the model to stay simpler and more general.

---

## 1. Ridge Regression (L2 Regularization)

Ridge regression adds a penalty proportional to the **sum of squared weights**:
$$\text{Loss}_{\text{Ridge}} = \text{MSE} + \lambda \sum_{j=1}^{p} w_j^2$$

Here, $\lambda$ (lambda, called `alpha` in scikit-learn) controls how strong the penalty is:
- If $\lambda = 0$: It behaves like standard linear regression (no penalty).
- If $\lambda$ is large: Weights are shrunk closer and closer to zero.

### Key Property of Ridge:
Ridge shrinks weights evenly toward zero, but **never makes them exactly zero**. Every feature remains in the model, just with a smaller influence.

---

## 2. Lasso Regression (L1 Regularization)

Lasso (Least Absolute Shrinkage and Selection Operator) adds a penalty proportional to the **sum of absolute weights**:
$$\text{Loss}_{\text{Lasso}} = \text{MSE} + \lambda \sum_{j=1}^{p} |w_j|$$

### Key Property of Lasso: Automatic Feature Selection!
Because of the sharp geometry of absolute values, Lasso actually drives unimportant weights to **exactly zero**!
- If you give Lasso 100 features, and only 5 of them actually matter, Lasso will set the other 95 weights to 0.0.
- It acts as an automatic filter for useless features.

---

## Ridge vs. Lasso: Quick Comparison

| Property | Ridge (L2) | Lasso (L1) |
| :--- | :--- | :--- |
| **Penalty Term** | Squared weights ($\sum w^2$) | Absolute weights ($\sum \|w\|$) |
| **Can weights reach 0?** | No (only gets very close) | **Yes (exact zeros)** |
| **Feature Selection** | Retains all features | Performs automatic feature selection |
| **Best when...** | Many features contribute small effects | You have many irrelevant or noisy features |

---

## Using Ridge and Lasso in Python

```python
import numpy as np
from sklearn.linear_model import Ridge, Lasso
from sklearn.preprocessing import StandardScaler

# Sample data with 4 features (some might be useless noise)
X = np.array([
    [10, 200, 0.5, 99],
    [12, 220, 0.4, 101],
    [15, 250, 0.6, 98],
    [18, 280, 0.8, 105],
    [20, 310, 0.9, 102]
])
y = np.array([100, 115, 130, 150, 170])

# Important: Always scale features before regularizing!
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# 1. Ridge Regression (alpha = lambda penalty strength)
ridge = Ridge(alpha=1.0)
ridge.fit(X_scaled, y)
print("Ridge coefficients (shrunk, non-zero):", np.round(ridge.coef_, 2))

# 2. Lasso Regression
lasso = Lasso(alpha=2.0)
lasso.fit(X_scaled, y)
print("Lasso coefficients (some set to 0.0):", np.round(lasso.coef_, 2))
```

---

## Key Takeaways for Beginners

- **Overfitting** happens when a model learns training noise instead of real patterns.
- **Regularization** adds a penalty to prevent weights from growing too large.
- **Ridge (L2)** shrinks all weights smoothly, keeping all features.
- **Lasso (L1)** eliminates unimportant features completely by forcing their weights to 0.
- **Always standardize/scale your data** before using Ridge or Lasso, so features on large scales aren't penalized unfairly.
