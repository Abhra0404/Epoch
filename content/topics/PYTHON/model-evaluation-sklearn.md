# Model Evaluation with Scikit-learn

**PREREQUISITE TOPICS:** Scikit-learn Basics, Classification Evaluation  
**LEARNING OUTCOMES:** Understand how to properly evaluate models in Scikit-learn, why K-Fold Cross-Validation prevents lucky test splits, how to use `GridSearchCV` to tune hyperparameters, and how to generate classification and regression reports.

---

## The Danger of a Single Train/Test Split

When you split your data once with `train_test_split()`, you might get lucky or unlucky:
- What if by pure random chance, all the difficult outlier examples ended up in the test set? Your model looks terrible!
- What if all the easy examples ended up in the test set? Your model looks artificially perfect!

To truly trust your model, you should test it across multiple different slices of data.

---

## K-Fold Cross-Validation

**K-Fold Cross-Validation** is the industry standard for evaluating machine learning models.

### How it works (e.g. 5-Fold Cross-Validation):
1. Split your dataset into **5 equal parts (folds)**.
2. **Round 1:** Train on folds 1, 2, 3, 4 $\implies$ Test on fold 5.
3. **Round 2:** Train on folds 1, 2, 3, 5 $\implies$ Test on fold 4.
4. Repeat 5 times so every single fold gets a turn as the test set!
5. Average the 5 scores to get a rock-solid, reliable performance metric.

```python
from sklearn.model_selection import cross_val_score
from sklearn.ensemble import RandomForestClassifier
from sklearn.datasets import load_iris

iris = load_iris()
clf = RandomForestClassifier(random_state=42)

# Perform 5-fold cross-validation
scores = cross_val_score(clf, iris.data, iris.target, cv=5)

print("Scores across 5 folds:", [round(s, 2) for s in scores])
print(f"Average Accuracy: {scores.mean() * 100:.1f}% (+/- {scores.std() * 100:.1f}%)")
```

---

## Hyperparameter Tuning with GridSearchCV

Every machine learning model has settings you must configure before training (called **hyperparameters**):
- For Random Forest: How many trees (`n_estimators`)? What depth (`max_depth`)?
- For Ridge/Lasso: What penalty strength (`alpha`)?

Instead of manually guessing combinations in a loop, **`GridSearchCV`** automatically tests every possible combination and finds the winning settings for you!

```python
from sklearn.model_selection import GridSearchCV
from sklearn.svm import SVC
from sklearn.datasets import load_breast_cancer

data = load_breast_cancer()

# 1. Define the grid of parameters to test
param_grid = {
    'C': [0.1, 1, 10],
    'kernel': ['linear', 'rbf']
}

# 2. Run Grid Search with 5-fold cross-validation
grid_search = GridSearchCV(SVC(), param_grid, cv=5)
grid_search.fit(data.data, data.target)

# 3. View the best parameters found
print("Best Parameters:", grid_search.best_params_)
print(f"Best Cross-Validation Score: {grid_search.best_score_ * 100:.1f}%")
```

---

## Quick Evaluation Reports

### 1. Classification: Precision, Recall, and Confusion Matrix
```python
from sklearn.metrics import classification_report, confusion_matrix

y_true = [0, 1, 0, 0, 1, 1, 0, 1]
y_pred = [0, 1, 0, 0, 0, 1, 0, 1]

print("Confusion Matrix:\n", confusion_matrix(y_true, y_pred))
print("\nClassification Report:\n", classification_report(y_true, y_pred, target_names=["Class 0", "Class 1"]))
```

### 2. Regression: MAE and $R^2$
```python
from sklearn.metrics import mean_absolute_error, r2_score

y_actual = [100.0, 150.0, 200.0, 250.0]
y_predicted = [105.0, 142.0, 195.0, 260.0]

print(f"MAE:      ${mean_absolute_error(y_actual, y_predicted):.2f}")
print(f"R² Score: {r2_score(y_actual, y_predicted):.3f}")
```

---

## Key Takeaways for Beginners

- A single train/test split can be lucky or unlucky; **K-Fold Cross-Validation** gives a much more reliable measurement.
- **GridSearchCV** automates the search for optimal model settings (hyperparameters).
- Always evaluate models using domain-appropriate metrics (Precision/Recall for imbalanced classes, MAE/RMSE for regression).
