# Scikit-learn Basics

**PREREQUISITE TOPICS:** NumPy Fundamentals, Pandas Data Manipulation  
**LEARNING OUTCOMES:** Understand the standard Scikit-learn workflow, the `fit()`, `transform()`, and `predict()` API, how to split data into train and test sets, and how to train your first model.

---

## What is Scikit-learn?

**Scikit-learn** (`sklearn`) is the most popular, reliable, and user-friendly machine learning library in Python.

It provides simple, consistent tools for:
- **Classification:** Predicting categories (Logistic Regression, Random Forest, SVM).
- **Regression:** Predicting numbers (Linear Regression, Ridge, Lasso).
- **Clustering:** Finding hidden groups (K-Means).
- **Data Preprocessing:** Scaling numbers, encoding text categories, handling missing values.

---

## The Universal Scikit-learn Pattern: 4 Simple Steps

The beauty of Scikit-learn is that **every single model follows the exact same 4-step workflow**:

```
1. Import the model class
   from sklearn.linear_model import LogisticRegression

2. Instantiate the model
   model = LogisticRegression()

3. Train on data (.fit)
   model.fit(X_train, y_train)

4. Make predictions (.predict)
   predictions = model.predict(X_test)
```

Whether you are using Linear Regression, Random Forest, or a Support Vector Machine, the code looks almost identical!

---

## Splitting Data: Train vs. Test Sets

Before training any model, you must never test the model on the exact same data it learned from. That would be like giving a student the exam questions with the answer key beforehand!

We split our data into:
- **Training Set (typically 80%):** Used by the model to learn patterns.
- **Testing Set (typically 20%):** Kept hidden until the end to evaluate real-world performance.

```python
from sklearn.model_selection import train_test_split
from sklearn.datasets import load_iris

# Load sample Iris flower dataset
iris = load_iris()
X = iris.data    # Measurements (features)
y = iris.target  # Flower species (labels)

# Split: 80% train, 20% test
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

print(f"Total samples: {len(X)}")
print(f"Training samples: {len(X_train)}, Testing samples: {len(X_test)}")
```

---

## `fit()` vs. `transform()` vs. `predict()`

Beginners often get confused between these three core methods:

1. **`fit(X, y)`:** **The Learning Phase.**
   - Calculates the necessary math (e.g., slopes for regression, mean/std for scaling, or split rules for trees).
2. **`transform(X)`:** **The Preprocessing Phase.**
   - Applies the learned transformation to the data (e.g. scales numbers or encodes categories).
3. **`fit_transform(X)`:**
   - Combines both: learns parameters from training data and transforms it in one step.
4. **`predict(X)`:** **The Prediction Phase.**
   - Takes new inputs and uses the learned model to output predictions.

---

## Full End-to-End Example: Training a Classifier

```python
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score

# 1. Load data
cancer_data = load_breast_cancer()
X, y = cancer_data.data, cancer_data.target

# 2. Split into train & test
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=42)

# 3. Create model and fit
clf = RandomForestClassifier(n_estimators=50, random_state=42)
clf.fit(X_train, y_train)

# 4. Predict on unseen test data
y_pred = clf.predict(X_test)

# 5. Measure accuracy
acc = accuracy_score(y_test, y_pred)
print(f"Model Accuracy on Test Data: {acc * 100:.2f}%")
```

---

## Key Takeaways for Beginners

- **Scikit-learn** uses a uniform API: `fit()` to train, `predict()` to infer, and `transform()` to preprocess.
- Always use `train_test_split()` to separate training data from testing data.
- Feature matrix $X$ is always 2D (rows and columns); target $y$ is 1D (a single list/array of answers).
