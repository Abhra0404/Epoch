# Simple Linear Regression

**PREREQUISITE TOPICS:** Basic High School Math (equation of a line: $y = mx + b$)  
**LEARNING OUTCOMES:** Understand how linear regression finds the best-fit line, what slope and intercept mean in the real world, how errors (residuals) are measured, and how to build a regression model in Python.

---

## What is Simple Linear Regression?

**Simple Linear Regression** is one of the simplest and most widely used machine learning algorithms. It is used to predict a continuous number (the **target**, $y$) using a single feature (the **input**, $x$).

### Real-World Intuition
Think of simple everyday relationships:
- As the **number of hours you study** ($x$) goes up, your **exam score** ($y$) goes up.
- As the **square footage of an apartment** ($x$) increases, the **rent** ($y$) increases.
- As the **outdoor temperature** ($x$) rises, **ice cream sales** ($y$) rise.

Simple linear regression simply draws the **single best straight line** through your data points so you can make predictions on new, unseen data!

---

## The Line Equation: Slope & Intercept

You probably remember the equation of a line from school:
$$y = mx + b$$

In machine learning and statistics, we write the exact same equation like this:
$$y = \beta_0 + \beta_1 x$$

Let's break down each part in plain English:
- **$y$ (Target):** What you are trying to predict (e.g. Exam Score).
- **$x$ (Feature):** The input you know (e.g. Hours Studied).
- **$\beta_0$ (Intercept / Baseline):** The value of $y$ when $x = 0$. (For example, what score would someone get if they studied 0 hours? Maybe a baseline score of 40 points).
- **$\beta_1$ (Slope / Rate of Change):** How much $y$ changes for every 1-unit increase in $x$. (If $\beta_1 = 5$, studying 1 extra hour increases your score by 5 points).

---

## What is a Residual (Error)?

No straight line can pass perfectly through every real-world data point. Some points will be slightly above the line, and some will be slightly below.

The distance between the actual real data point ($y$) and the line's prediction ($\hat{y}$) is called the **residual** or **error**:
$$\text{Residual} = y - \hat{y}$$

- A point **above the line** has a positive residual (the model underestimated).
- A point **below the line** has a negative residual (the model overestimated).

---

## How Does It Find the "Best" Line? (Ordinary Least Squares)

Out of infinite possible straight lines, which one is the "best"?

The standard method is called **Ordinary Least Squares (OLS)**:
1. For every data point, measure the residual (distance to the line).
2. **Square each residual** (so negative errors become positive and large errors are penalized).
3. Add up all the squared errors:
$$\text{Sum of Squared Errors} = \sum (y_i - \hat{y}_i)^2$$
4. The line that produces the **smallest possible sum of squared errors** is declared the winner!

---

## Assumptions Made Simple

Linear regression works best when a few common-sense conditions are met:
1. **Linear Relationship:** The data actually follows a straight-line pattern (not a U-shape or wave).
2. **Independent Observations:** Each data point is separate and not heavily influencing the next.
3. **Consistent Spread (Homoscedasticity):** The dots scatter evenly around the line, rather than fanning out into a huge cone.

---

## Building Linear Regression in Python with Scikit-Learn

Here is how you can train and use a linear regression model in just a few beginner-friendly lines of code:

```python
import numpy as np
from sklearn.linear_model import LinearRegression

# 1. Prepare sample data: Hours studied (X) vs. Exam Score (y)
# Note: X must be a 2D array in scikit-learn
X = np.array([[1], [2], [3], [4], [5], [6]])
y = np.array([50, 55, 65, 70, 80, 88])

# 2. Create and train the model
model = LinearRegression()
model.fit(X, y)

# 3. Look at the learned slope and intercept
print("Baseline score (Intercept, beta_0):", round(model.intercept_, 2))
print("Points gained per study hour (Slope, beta_1):", round(model.coef_[0], 2))

# 4. Predict score for a student studying 7 hours
predicted_score = model.predict([[7]])
print("Predicted score for 7 hours:", round(predicted_score[0], 2))
```

---

## Key Takeaways for Beginners

- **Simple Linear Regression** fits a straight line ($y = \beta_0 + \beta_1 x$) through data to predict a continuous target.
- **Slope ($\beta_1$)** shows how much the target changes when the input increases by 1.
- **Intercept ($\beta_0$)** is the baseline value when the input is 0.
- **Ordinary Least Squares (OLS)** finds the line that minimizes total squared prediction errors.
