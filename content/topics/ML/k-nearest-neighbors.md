# K-Nearest Neighbors

**PREREQUISITE TOPICS:** Basic Distance (Pythagorean Theorem)  
**LEARNING OUTCOMES:** Understand how KNN makes predictions based on proximity, what the distance metric means, how to pick the best value of $K$, and why feature scaling is critical for KNN.

---

## What is K-Nearest Neighbors (KNN)?

**K-Nearest Neighbors (KNN)** is one of the most intuitive algorithms in machine learning. Its core principle is simple:
> *"Birds of a feather flock together."*

If you want to know whether a mysterious fruit is an Apple or an Orange, simply look at the fruits closest to it in terms of size, color, and weight. If its closest neighbors are Apples, it is probably an Apple!

---

## How KNN Works Step-by-Step

When a new unseen data point arrives:
1. **Calculate distance:** Measure the distance between this new point and every single point in the training dataset (usually using standard **Euclidean Distance**).
2. **Find the $K$ closest:** Pick the $K$ closest points (e.g., $K = 5$).
3. **Take a vote:**
   - **For Classification:** The most frequent category among the $K$ neighbors wins.
   - **For Regression:** Average the target values of the $K$ neighbors.

---

## How to Choose $K$

The choice of $K$ (number of neighbors) has a huge impact on your model:

### 1. If $K$ is too small (e.g. $K = 1$):
- The model looks only at its single closest neighbor.
- If that single neighbor happens to be noisy or mislabeled, your prediction will be completely wrong!
- Result: **Overfitting (High Variance)**.

### 2. If $K$ is too large (e.g. $K = 100$ on a 150-sample dataset):
- The model looks at almost everyone in the room. The majority class will always win regardless of location.
- Result: **Underfitting (High Bias)**.

### Rule of Thumb:
- Try odd numbers like $K = 3, 5, 7$ (odd numbers prevent 50/50 tie votes in binary classification).
- Use cross-validation to find the optimal $K$.

---

## Why Feature Scaling is Mandatory for KNN!

Imagine classifying customers using two features:
- **Salary:** \$30,000 to \$150,000 (huge numbers).
- **Age:** 20 to 60 (small numbers).

When calculating Euclidean distance:
$$\text{Distance} = \sqrt{(\text{Salary}_1 - \text{Salary}_2)^2 + (\text{Age}_1 - \text{Age}_2)^2}$$

The difference in salary (\$10,000) will completely overpower the difference in age (5 years). Age will have virtually zero impact on the distance calculation!
**Always scale your features** (e.g. using `StandardScaler` or `MinMaxScaler`) before running KNN.

---

## Python Code Example: KNN with Scikit-Learn

```python
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.datasets import load_iris

# 1. Load data
iris = load_iris()
X_train, X_test, y_train, y_test = train_test_split(iris.data, iris.target, test_size=0.2, random_state=42)

# 2. Scale features (MANDATORY for KNN!)
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# 3. Train KNN classifier with K = 5
knn = KNeighborsClassifier(n_neighbors=5)
knn.fit(X_train_scaled, y_train)

# 4. Predict
accuracy = knn.score(X_test_scaled, y_test)
print(f"KNN Test Accuracy (K=5): {accuracy * 100:.1f}%")
```

---

## Key Takeaways for Beginners

- **KNN** classifies new points by taking a majority vote of its $K$ nearest neighbors.
- It is a **lazy learner**: it doesn't learn a formula; it simply stores the training data and searches it during prediction.
- Pick an odd value of $K$ (e.g. 3 or 5) to avoid ties.
- **Never forget to scale your data** before using KNN!
