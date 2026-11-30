# Logistic Regression and the Sigmoid Function

**PREREQUISITE TOPICS:** Simple Linear Regression  
**LEARNING OUTCOMES:** Understand why linear regression fails for classification, how the Sigmoid function turns numbers into probabilities, how decision boundaries work, and how to train a logistic regression model in Python.

---

## Why Not Linear Regression for Classification?

Imagine you want to predict whether an email is **Spam (1)** or **Not Spam (0)**:
- Linear regression draws a straight line: $y = \beta_0 + \beta_1 x$.
- A straight line can output **any number**—like $-5.2$ or $+14.8$!
- But probabilities can only ever be between **0.0 (0%)** and **1.0 (100%)**.

If you use linear regression to predict categories, the predictions make no sense and a single extreme data point can tilt the line completely, ruining your predictions.

---

## The Solution: The Sigmoid Function

**Logistic Regression** solves this problem by taking the straight line and running it through an S-shaped curve called the **Sigmoid Function** (or logistic curve).

### The Formula:
$$P(y=1) = \sigma(z) = \frac{1}{1 + e^{-z}}$$
where $z = \beta_0 + \beta_1 x$.

### How Sigmoid Works:
- If $z$ is a very large positive number (e.g. $+10$): $\sigma(z) \approx 1.0$ (Almost 100% chance).
- If $z$ is a very large negative number (e.g. $-10$): $\sigma(z) \approx 0.0$ (Almost 0% chance).
- If $z = 0$: $\sigma(0) = \frac{1}{1+1} = 0.5$ (Exactly 50/50 coin toss).

The Sigmoid function acts like a squashing machine that turns any number into a clean probability between 0 and 1!

---

## The Decision Boundary (Thresholding)

Once the model outputs a probability (e.g., $P = 0.78$), how does it make a final Yes/No decision?

We set a **decision threshold** (by default, **0.5**):
- If $P \ge 0.5 \implies$ Classify as **1 (Spam)**
- If $P < 0.5 \implies$ Classify as **0 (Not Spam)**

The line or surface where $P = 0.5$ is called the **Decision Boundary**.

### Adjusting Thresholds in the Real World:
- **Spam Filter:** You might raise the threshold to $0.8$ because you really don't want an important email accidentally sent to Spam.
- **Cancer Detection:** You might lower the threshold to $0.2$ because you'd rather run an extra test on a healthy person than miss a real cancer diagnosis!

---

## Python Code Example: Spam Classifier with Scikit-Learn

```python
import numpy as np
from sklearn.linear_model import LogisticRegression

# Feature: Number of suspicious keywords found in an email
X = np.array([[0], [1], [2], [3], [4], [5], [6], [7]])
# Label: 0 = Not Spam, 1 = Spam
y = np.array([0, 0, 0, 0, 1, 1, 1, 1])

# 1. Train the Logistic Regression model
model = LogisticRegression()
model.fit(X, y)

# 2. Predict probability for an email with 3 keywords vs 5 keywords
test_emails = np.array([[3], [5]])
probs = model.predict_proba(test_emails)
preds = model.predict(test_emails)

for count, prob, pred in zip([3, 5], probs, preds):
    label = "SPAM" if pred == 1 else "NOT SPAM"
    print(f"Keywords: {count} -> Spam Probability: {prob[1]*100:.1f}% -> Decision: {label}")
```

---

## Key Takeaways for Beginners

- Despite its name, **Logistic Regression is a classification algorithm**, not regression.
- It calculates a weighted sum and squashes it through the **Sigmoid function** to output a probability between 0 and 1.
- By default, probabilities $\ge 0.5$ are assigned to Class 1.
- You can tune the decision threshold depending on the cost of making false alarms vs. missed detections.
