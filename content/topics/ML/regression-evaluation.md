# Regression Evaluation

**PREREQUISITE TOPICS:** Simple Linear Regression, Multiple Linear Regression  
**LEARNING OUTCOMES:** Understand how to evaluate regression models, calculate MAE, MSE, RMSE, and $R^2$, and interpret what these metrics tell you in plain English.

---

## How Do We Know If a Regression Model Is Good?

Once you have trained a regression model, you need to test how well it performs on new, unseen data.

Unlike classification where you can simply say *"it got 90% of the answers right"*, regression predicts continuous numbers. Your prediction is almost never 100% exact to the penny. We need metrics that measure **how close** our predictions are to the true values.

---

## 1. Mean Absolute Error (MAE)

**MAE** calculates the average absolute distance between predictions and actual values:
$$\text{MAE} = \frac{1}{n} \sum_{i=1}^{n} |y_i - \hat{y}_i|$$

### Intuition:
- If you are predicting house prices and your MAE is **\$15,000**, it means that on average, your predictions are off by \$15,000.
- **Strength:** It is in the exact same units as your target, making it very easy to explain to non-technical stakeholders.

---

## 2. Mean Squared Error (MSE) & Root Mean Squared Error (RMSE)

### Mean Squared Error (MSE)
MSE squares the errors before averaging them:
$$\text{MSE} = \frac{1}{n} \sum_{i=1}^{n} (y_i - \hat{y}_i)^2$$
- Because it squares the errors, a mistake of \$10 becomes a penalty of 100, but a mistake of \$100 becomes a penalty of 10,000!
- It heavily penalizes large mistakes.

### Root Mean Squared Error (RMSE)
The downside of MSE is that its unit is squared (e.g., "dollars squared", which makes no sense to a human).
**RMSE** simply takes the square root of MSE to bring it back to original units:
$$\text{RMSE} = \sqrt{\text{MSE}}$$
- **Intuition:** Like MAE, RMSE is measured in real units (e.g. dollars). However, RMSE will always be higher than MAE if you have occasional huge blunders.

---

## 3. R-Squared ($R^2$ Score)

While MAE and RMSE tell you average error in units, they don't tell you how well your model explains the overall trend compared to a simple baseline.

**$R^2$ (Coefficient of Determination)** compares your model to the simplest possible guess: **always predicting the average (mean) value of $y$**.

### Formula:
$$R^2 = 1 - \frac{\text{Sum of Squared Residuals (Our Model's Errors)}}{\text{Total Sum of Squares (Baseline Average Errors)}}$$

### How to interpret $R^2$:
- **$R^2 = 1.0$ (100%):** Perfect model. Predictions match true values exactly.
- **$R^2 = 0.85$ (85%):** Great! Your model explains 85% of the variance in the target.
- **$R^2 = 0.0$ (0%):** Your model is no better than simply guessing the average every time.
- **Negative $R^2$:** Your model is actually *worse* than guessing the average!

---

## Quick Metric Comparison

| Metric | Units | Penalizes Outliers? | Ideal Value |
| :--- | :--- | :--- | :--- |
| **MAE** | Original units ($) | No (linear penalty) | $0.0$ |
| **RMSE** | Original units ($) | **Yes (heavy penalty for big blunders)** | $0.0$ |
| **$R^2$ Score** | Percentage (0 to 1) | Normalized comparison | $1.0$ ($100\%$) |

---

## Python Code Example: Evaluating Models in Scikit-Learn

```python
import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# True values vs. Model predictions (e.g., house prices in thousands)
y_true = np.array([250.0, 300.0, 180.0, 420.0, 500.0])
y_pred = np.array([245.0, 315.0, 175.0, 400.0, 490.0])

# 1. Calculate MAE
mae = mean_absolute_error(y_true, y_pred)
print(f"MAE:  ${mae:.2f}k (Average error)")

# 2. Calculate MSE and RMSE
mse = mean_squared_error(y_true, y_pred)
rmse = np.sqrt(mse)
print(f"RMSE: ${rmse:.2f}k (Penalizes big mistakes)")

# 3. Calculate R-squared
r2 = r2_score(y_true, y_pred)
print(f"R² Score: {r2:.3f} ({r2*100:.1f}% of variance explained)")
```

---

## Key Takeaways for Beginners

- **MAE** tells you the average error in plain, intuitive units.
- **RMSE** penalizes rare massive errors more severely than MAE.
- **$R^2$** gives a score between 0 and 1 showing how much of the data's pattern your model successfully captured.
