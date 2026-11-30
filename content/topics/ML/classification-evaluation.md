# Classification Evaluation

**PREREQUISITE TOPICS:** Classification Fundamentals  
**LEARNING OUTCOMES:** Understand why accuracy is often misleading, how to read a Confusion Matrix, and how to calculate and interpret Precision, Recall, F1-Score, and ROC-AUC.

---

## Why Accuracy Lies (The Class Imbalance Trap)

Suppose you build an AI model to detect a rare disease that only 1 out of every 1,000 people has (0.1% of patients).

If you write a "dumb" program that **always says "You are healthy" to 100% of patients**:
- It will be right 999 times out of 1,000.
- Its **Accuracy is 99.9%**!
- Yet, it is completely useless—it missed every single sick person!

This is why we cannot rely solely on accuracy for classification problems. We need more nuanced metrics.

---

## The Confusion Matrix: The 4 Possible Outcomes

To properly evaluate a classifier, we compare predictions against actual truth in a 2x2 grid:

| | Predicted Positive | Predicted Negative |
| :--- | :--- | :--- |
| **Actually Positive** | **True Positive (TP)** <br> *(Correctly caught disease)* | **False Negative (FN)** <br> *(Missed sick patient! Danger!)* |
| **Actually Negative** | **False Positive (FP)** <br> *(False alarm)* | **True Negative (TN)** <br> *(Correctly cleared healthy patient)* |

---

## Precision vs. Recall: The Classic Tradeoff

### 1. Precision: "When you shout, are you right?"
$$\text{Precision} = \frac{\text{TP}}{\text{TP} + \text{FP}}$$
- Out of all the times the model predicted Positive, what fraction was actually correct?
- **High Precision matters when:** False alarms are annoying or costly (e.g. Spam filters—you don't want real emails lost in spam).

### 2. Recall: "Did you catch everything?"
$$\text{Recall} = \frac{\text{TP}}{\text{TP} + \text{FN}}$$
- Out of all actual positive cases in reality, what fraction did the model catch?
- **High Recall matters when:** Missing a positive is dangerous or fatal (e.g. Cancer detection, fraud detection, airport security).

---

## 3. F1-Score: The Harmonic Mean

When you want a single balanced metric that rewards both good Precision and good Recall, use the **F1-Score**:
$$\text{F1} = 2 \times \frac{\text{Precision} \times \text{Recall}}{\text{Precision} + \text{Recall}}$$

It gives equal weight to both and punishes models that sacrifice one for the other.

---

## 4. ROC Curve and AUC

- **ROC Curve:** Plots True Positive Rate (Recall) vs. False Positive Rate across all possible probability thresholds (from 0.0 to 1.0).
- **AUC (Area Under the Curve):**
  - **1.0:** Perfect model.
  - **0.5:** Random guessing (flipping a coin).
  - Gives a single score showing how well the model separates the two classes regardless of threshold.

---

## Python Code Example: Evaluating Classifiers

```python
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score

# True labels: 0 = Healthy, 1 = Disease
y_true = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1]
# Model predicted labels
y_pred = [0, 0, 0, 1, 0, 0, 1, 1, 1, 0]
# Model predicted probabilities for class 1
y_probs = [0.1, 0.2, 0.1, 0.6, 0.2, 0.3, 0.9, 0.85, 0.8, 0.4]

# 1. Confusion Matrix
print("Confusion Matrix:\n", confusion_matrix(y_true, y_pred))

# 2. Comprehensive Classification Report (Precision, Recall, F1)
print("\nClassification Report:")
print(classification_report(y_true, y_pred, target_names=["Healthy", "Disease"]))

# 3. ROC-AUC Score
auc = roc_auc_score(y_true, y_probs)
print(f"ROC-AUC Score: {auc:.2f}")
```

---

## Key Takeaways for Beginners

- Never rely solely on **Accuracy** when classes are imbalanced.
- **Precision** measures how trustworthy your positive predictions are (avoids false alarms).
- **Recall** measures your ability to find all positive cases (avoids missed detections).
- **F1-Score** is the sweet-spot combination of Precision and Recall.
- **AUC** measures overall ranking quality across all thresholds.
