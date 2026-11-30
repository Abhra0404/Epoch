# Ensemble Learning and Bagging

**PREREQUISITE TOPICS:** Decision Tree Fundamentals  
**LEARNING OUTCOMES:** Understand the wisdom of the crowd in machine learning, how ensemble learning works, what Bootstrap Aggregating (Bagging) is, and why combining models reduces variance.

---

## The Wisdom of Crowds

Imagine you go to a county fair and there is a giant jar of jellybeans. If you ask one single person to guess how many beans are in the jar, their guess will probably be way off.
However, if you ask **500 diverse people** and take the **average of all their guesses**, the crowd's average guess is almost always shockingly close to the true number!

This is the foundational idea of **Ensemble Learning**:
Instead of relying on a single machine learning model, we train a team of models and let them vote!

---

## The Two Main Ensemble Families

1. **Bagging (Parallel):** Train many models independently and in parallel on different random slices of data, then average their predictions (e.g., **Random Forest**).
2. **Boosting (Sequential):** Train models one after another in a chain, where each new model focuses specifically on correcting the mistakes made by the previous ones (e.g., **XGBoost**, **LightGBM**).

---

## What is Bagging? (Bootstrap Aggregating)

**Bagging** stands for **B**ootstrap **Agg**regat**ing**. It has two simple steps:

### 1. Bootstrapping (Creating random subsets)
Suppose you have a training dataset of 1,000 rows.
Instead of giving all 1,000 rows to every tree:
- You randomly pick 1,000 rows **with replacement** (meaning some rows might be picked twice, and some might not be picked at all).
- You repeat this to create 100 different randomized subsets.

### 2. Aggregating (Voting)
- For each subset, you train an independent model (usually a decision tree).
- When a new test point arrives, all 100 trees make their prediction.
- **For Classification:** The class with the most votes wins (**Majority Voting**).
- **For Regression:** Take the simple **average** of all predictions.

---

## Why Does Bagging Work So Well?

Individual decision trees have **high variance**—they are sensitive to tiny changes in the training data and easily overfit.

When you train 100 trees on slightly different data and average their votes:
- Individual tree errors cancel each other out.
- The ensemble becomes much more stable, reliable, and resistant to overfitting.

---

## Using Bagging in Python

```python
from sklearn.ensemble import BaggingClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split

# 1. Load sample dataset
X, y = load_wine(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)

# 2. Train a single decision tree
single_tree = DecisionTreeClassifier(random_state=42)
single_tree.fit(X_train, y_train)
print(f"Single Tree Test Accuracy: {single_tree.score(X_test, y_test)*100:.1f}%")

# 3. Train a Bagging Ensemble of 50 decision trees
bagging_ensemble = BaggingClassifier(
    estimator=DecisionTreeClassifier(),
    n_estimators=50,
    random_state=42
)
bagging_ensemble.fit(X_train, y_train)
print(f"Bagging Ensemble Accuracy:  {bagging_ensemble.score(X_test, y_test)*100:.1f}%")
```

---

## Key Takeaways for Beginners

- **Ensemble Learning** combines predictions from multiple models to achieve better accuracy than any single model alone.
- **Bagging** trains models independently in parallel on randomly sampled subsets of data.
- It dramatically reduces **overfitting (variance)** without hurting accuracy.
- **Random Forest** is the most famous and widely used bagging algorithm.
