# Multiple Linear Regression

**PREREQUISITE TOPICS:** Simple Linear Regression  
**LEARNING OUTCOMES:** Understand how linear regression expands to multiple input features, how to interpret coefficients when multiple variables are involved, what multicollinearity is, and how to train a multiple regression model in Python.

---

## What is Multiple Linear Regression?

In the real world, an outcome is rarely decided by just one single factor.
For example, a house's price isn't determined only by its square footage—it also depends on the number of bedrooms, the age of the house, and the distance to the city center.

**Multiple Linear Regression** extends simple linear regression by using **two or more input features** ($x_1, x_2, \dots, x_k$) to predict the target ($y$).

---

## The Multiple Regression Equation

Instead of a single slope, we now have a coefficient for each input feature:
$$y = \beta_0 + \beta_1 x_1 + \beta_2 x_2 + \dots + \beta_k x_k$$

### Real-World House Price Example:
$$\text{House Price} = \beta_0 + (\beta_1 \times \text{Size}) + (\beta_2 \times \text{Bedrooms}) - (\beta_3 \times \text{Age})$$

Let's interpret what this means:
- **$\beta_0$ (Intercept):** The base price of a house when all features are zero.
- **$\beta_1$ (Size coefficient):** For every extra square foot, the price goes up by $\beta_1$ dollars (holding bedrooms and age constant).
- **$\beta_2$ (Bedroom coefficient):** For each extra bedroom, the price increases by $\beta_2$ dollars.
- **$\beta_3$ (Age coefficient):** For each year older the house is, the price decreases by $\beta_3$ dollars.

---

## Multicollinearity: When Features Fight Each Other

A common beginner trap in multiple regression is **multicollinearity**.

### What is it?
Multicollinearity happens when two or more of your input features are **strongly correlated with each other** (they carry the exact same information).

### Example:
Imagine predicting a runner's speed using:
- $x_1$: Height in centimeters
- $x_2$: Height in inches

Both features mean the exact same thing! When the model tries to figure out how much weight to give to $x_1$ vs. $x_2$, the math gets confused. The coefficients can fluctuate wildly and become unreliable.

### How to spot and fix it:
- Calculate correlations between input features. If two features have a correlation $> 0.85$, drop one of them.
- Check the **Variance Inflation Factor (VIF)**: a VIF score $> 5$ or $10$ indicates high multicollinearity.

---

## Feature Scaling (Standardization)

When features have completely different scales (e.g. House Size in thousands of square feet vs. Number of Bedrooms which is 1 to 5):
- The size numbers are huge ($2,000$), while bedroom numbers are small ($3$).
- This can make interpreting which feature is "more important" misleading.
- Feature scaling transforms all features so they have a mean of 0 and standard deviation of 1, placing them on an equal playing field.

---

## Python Code Example: Predicting House Prices

```python
import numpy as np
from sklearn.linear_model import LinearRegression

# Features: [Square Footage, Bedrooms, Age in Years]
X = np.array([
    [1200, 2, 10],
    [1500, 3, 5],
    [1800, 3, 20],
    [2400, 4, 2],
    [3000, 4, 15]
])

# House Prices (in thousands of dollars)
y = np.array([250, 320, 340, 480, 510])

# 1. Fit the multiple linear regression model
model = LinearRegression()
model.fit(X, y)

# 2. Inspect the learned weights
print("Base price (Intercept):", round(model.intercept_, 2))
print("Coefficients [Size, Bedrooms, Age]:", np.round(model.coef_, 2))

# 3. Predict price for a new house: 2000 sqft, 3 bedrooms, 8 years old
new_house = [[2000, 3, 8]]
predicted_price = model.predict(new_house)
print(f"Predicted Price: ${predicted_price[0]:,.2f}k")
```

---

## Key Takeaways for Beginners

- **Multiple Linear Regression** predicts a target using two or more features: $y = \beta_0 + \beta_1 x_1 + \beta_2 x_2 + \dots$
- Each coefficient tells you the effect of that specific feature while holding all other features unchanged.
- Avoid **multicollinearity** (including redundant features that measure the same thing).
- It forms a flat hyperplane in multidimensional space rather than just a 2D line.
