# Random Forest

**PREREQUISITE TOPICS:** Decision Tree Fundamentals, Ensemble Learning and Bagging  
**LEARNING OUTCOMES:** Understand how Random Forest improves on decision trees, what feature randomness means, how Out-of-Bag (OOB) error works, and how to train a Random Forest in Python.

---

## What is a Random Forest?

If a single decision tree is like consulting one advisor, a **Random Forest** is like consulting an entire committee of 100 diverse experts and taking a vote.

A Random Forest is a collection of dozens or hundreds of decision trees. Each tree gets a slightly different view of the data, and when making a prediction, the forest takes the majority vote (for classification) or average (for regression).

---

## The Secret Sauce: Two Levels of Randomness

Why not just train 100 identical trees on the same data? Because if all trees look at the exact same data and features, they will all make the exact same mistakes!

Random Forest introduces **two levels of randomness** to ensure every tree is unique and independent:

### 1. Row Randomness (Bootstrapping)
Each tree is trained on a randomly selected subset of data rows (sampled with replacement).

### 2. Feature Randomness (Random Subspace Method)
At every single split, instead of considering all available features, the tree is only allowed to look at a small random subset of features (typically $\sqrt{\text{total features}}$).
- **Why this is genius:** If your dataset has one dominant feature (e.g., Salary), every plain decision tree would pick Salary first. By hiding Salary from some splits, other useful features get a chance to be discovered!

---

## What is Out-of-Bag (OOB) Error?

Because each tree only trains on about 63% of the data rows (due to sampling with replacement), roughly 37% of the rows are left out for each tree. These unseen rows are called **Out-of-Bag (OOB) samples**.

We can test each tree on its own left-out rows!
- This gives you a free, built-in validation score without needing a separate test set.

---

## Feature Importance: Which Features Mattered Most?

A great bonus of Random Forest is that it automatically measures which features contributed the most to reducing impurity across all trees.

If a feature like `Age` consistently created clean, high-purity splits across 100 trees, its **Feature Importance** score will be high. If a feature like `Shoe Size` was rarely helpful, its importance will be close to 0.

---

## Building a Random Forest in Python

```python
from sklearn.ensemble import RandomForestClassifier
from sklearn.datasets import load_iris
import pandas as pd

# 1. Load data
iris = load_iris()
X, y = iris.data, iris.target

# 2. Create Random Forest with 100 trees and OOB evaluation enabled
rf = RandomForestClassifier(n_estimators=100, oob_score=True, random_state=42)
rf.fit(X, y)

# 3. Check Out-of-Bag accuracy
print(f"OOB Accuracy: {rf.oob_score_ * 100:.2f}%")

# 4. Inspect Feature Importances
importance_df = pd.DataFrame({
    'Feature': iris.feature_names,
    'Importance (%)': rf.feature_importances_ * 100
}).sort_values(by='Importance (%)', ascending=False)

print("\nFeature Importances:")
print(importance_df.to_string(index=False))
```

---

## Key Takeaways for Beginners

- **Random Forest** builds an ensemble of many decision trees and combines their votes.
- It uses **random data rows** and **random feature subsets** to make trees diverse.
- It solves the primary weakness of decision trees: **overfitting**.
- It is one of the most reliable "plug-and-play" algorithms in machine learning—rarely needs tuning to get good results.
