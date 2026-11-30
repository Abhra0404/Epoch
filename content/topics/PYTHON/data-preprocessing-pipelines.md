# Data Preprocessing Pipelines

**PREREQUISITE TOPICS:** Scikit-learn Basics, Pandas Data Manipulation  
**LEARNING OUTCOMES:** Understand why raw data must be preprocessed, how to handle numerical and categorical columns together, what data leakage is, and how Scikit-learn Pipelines automate the entire workflow.

---

## The Raw Data Challenge

Real-world datasets never arrive ready for a machine learning model:
- **Numerical columns** (like Salary: \$50,000) have wildly different scales than Age (25).
- **Categorical columns** (like "City": [Paris, New York, Tokyo]) are text strings, but machine learning models can only compute on numbers.
- **Missing values** (`NaN`) cause math operations to fail.

We have to clean and transform the data first. But doing this manually for every column leads to messy, bug-prone code and **Data Leakage**.

---

## What is Data Leakage?

**Data Leakage** happens when information from your test set accidentally leaks into your training process.

For example:
- If you calculate the average salary across your *entire dataset* to fill missing values before splitting, your model has already "peeked" at the test set!
- On your laptop, your test accuracy looks artificially amazing, but when deployed to production on real customer data, the model fails.

**The Golden Rule:** Always fit transformers strictly on the **Training Set only**, then apply them to the Test Set.

---

## What is a Scikit-Learn Pipeline?

A **Pipeline** chains together multiple preprocessing steps and your final machine learning model into **one single automated object**.

Instead of manually scaling, encoding, and fitting:
```
Raw Data ──> [ Imputer ] ──> [ Scaler ] ──> [ Model ] ──> Prediction
```
You simply call:
```python
pipeline.fit(X_train, y_train)
pipeline.predict(X_test)
```
The pipeline automatically handles the math, prevents data leakage, and ensures test data is transformed identically to train data!

---

## ColumnTransformer: Handling Numbers and Text Together

Most datasets contain both numbers (e.g., Age, Income) and text (e.g., Country, Gender).
`ColumnTransformer` lets you apply different steps to different columns:

```python
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

# 1. Sample messy customer data
data = pd.DataFrame({
    "Age": [25, np.nan, 35, 45, 52],
    "Income": [50000, 60000, 85000, np.nan, 120000],
    "Country": ["USA", "France", "USA", "Germany", "France"],
    "Bought": [0, 0, 1, 1, 1]
})

X = data[["Age", "Income", "Country"]]
y = data["Bought"]

# 2. Define preprocessing for Numerical columns
numeric_transformer = Pipeline(steps=[
    ("imputer", SimpleImputer(strategy="mean")),     # fill NaNs with column average
    ("scaler", StandardScaler())                     # scale numbers to mean=0, std=1
])

# 3. Define preprocessing for Categorical columns
categorical_transformer = Pipeline(steps=[
    ("imputer", SimpleImputer(strategy="most_frequent")), # fill NaNs with most common value
    ("onehot", OneHotEncoder(handle_unknown="ignore"))    # convert text to 0/1 columns
])

# 4. Combine them with ColumnTransformer
preprocessor = ColumnTransformer(transformers=[
    ("num", numeric_transformer, ["Age", "Income"]),
    ("cat", categorical_transformer, ["Country"])
])

# 5. Build the complete end-to-end Pipeline
full_pipeline = Pipeline(steps=[
    ("preprocessor", preprocessor),
    ("classifier", LogisticRegression())
])

# 6. Fit everything in ONE clean line!
full_pipeline.fit(X, y)
print("Pipeline trained successfully!")
```

---

## Key Takeaways for Beginners

- Never preprocess your full dataset before splitting—that causes **data leakage**.
- **Pipelines** bundle data cleaning, scaling, and the model into one single reliable object.
- **ColumnTransformer** lets you apply different cleaning steps to numerical vs. categorical columns.
- Calling `.fit()` and `.predict()` on a pipeline guarantees reproducible, production-ready machine learning.
