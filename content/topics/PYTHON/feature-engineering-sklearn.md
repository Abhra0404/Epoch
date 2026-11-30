# Feature Engineering with Scikit-learn

**PREREQUISITE TOPICS:** Scikit-learn Basics, Pandas Data Manipulation  
**LEARNING OUTCOMES:** Understand what feature engineering is, how to encode categorical variables (One-Hot vs. Ordinal), when to use StandardScaler vs. MinMaxScaler, and how to create interaction terms.

---

## What is Feature Engineering?

There is a famous saying in machine learning:
> *"Better data and better features beat better algorithms every time."*

**Feature Engineering** is the art of transforming raw data into new, informative representations that make it easier for machine learning models to spot patterns.

---

## 1. Encoding Categorical Variables

Computers only understand numbers. If you have a column called `Color` with values `["Red", "Green", "Blue"]`, how do you turn it into numbers?

### Method A: One-Hot Encoding (Nominal Categories - No Order)
Used when categories have **no natural ranking or order** (e.g. Red, Green, Blue, or New York, Tokyo, London).
- Creates a new binary (0 or 1) column for each category:
  - `Color_Red`: [1, 0, 0]
  - `Color_Green`: [0, 1, 0]
  - `Color_Blue`: [0, 0, 1]

```python
from sklearn.preprocessing import OneHotEncoder

encoder = OneHotEncoder(sparse_output=False)
colors = [["Red"], ["Green"], ["Blue"], ["Red"]]
encoded = encoder.fit_transform(colors)
print("One-Hot Encoded:\n", encoded)
```

### Method B: Ordinal Encoding (Ordered Categories)
Used when categories have a **clear, natural ranking**:
- `["Small", "Medium", "Large"]` $\implies [0, 1, 2]$
- `["High School", "Bachelors", "PhD"]` $\implies [0, 1, 2]$

```python
from sklearn.preprocessing import OrdinalEncoder

edu_levels = [["Bachelors"], ["PhD"], ["High School"], ["Bachelors"]]
encoder = OrdinalEncoder(categories=[["High School", "Bachelors", "PhD"]])
print("Ordinal Encoded:\n", encoder.fit_transform(edu_levels))
```

---

## 2. Feature Scaling: StandardScaler vs. MinMaxScaler

When features have different ranges (e.g. Age: 20-70 vs. Salary: \$30,000-\$150,000), distance-based models (like KNN, SVM, and Neural Networks) will be heavily biased toward the larger numbers.

### StandardScaler (Z-score Normalization)
Transforms data so that the **mean is 0** and the **standard deviation is 1**:
$$z = \frac{x - \mu}{\sigma}$$
- **Best for:** Most general algorithms, regression, neural networks, and datasets with normal bell-curve distributions.

### MinMaxScaler
Squashes all values into a fixed range between **0 and 1**:
$$x_{\text{scaled}} = \frac{x - x_{\text{min}}}{x_{\text{max}} - x_{\text{min}}}$$
- **Best for:** Image pixel brightness (0 to 255 $\implies$ 0.0 to 1.0) or algorithms that require strictly positive numbers.

```python
from sklearn.preprocessing import StandardScaler, MinMaxScaler
import numpy as np

salaries = np.array([[30000], [50000], [90000], [120000]])

# StandardScaler (Mean=0, Std=1)
std_scaled = StandardScaler().fit_transform(salaries)
print("Standard Scaler:\n", np.round(std_scaled, 2))

# MinMaxScaler (Between 0 and 1)
minmax_scaled = MinMaxScaler().fit_transform(salaries)
print("\nMinMax Scaler (0 to 1):\n", np.round(minmax_scaled, 2))
```

---

## 3. Creating Interaction Terms (PolynomialFeatures)

Sometimes the relationship between two features is multiplicative.
For example, to predict house price, knowing **Width** and **Length** separately is okay, but multiplying them together gives **Area (Width $\times$ Length)**, which is vastly more predictive!

```python
from sklearn.preprocessing import PolynomialFeatures

# Features: [Width, Length]
dimensions = np.array([[10, 20], [15, 30]])

# Create polynomial and interaction features (Width^2, Length^2, Width * Length)
poly = PolynomialFeatures(degree=2, include_bias=False)
features_poly = poly.fit_transform(dimensions)

print("Original [Width, Length]:\n", dimensions)
print("Engineered [Width, Length, Width^2, Width*Length, Length^2]:\n", features_poly)
```

---

## Key Takeaways for Beginners

- **One-Hot Encoding** is for categories with no rank (Colors, Cities).
- **Ordinal Encoding** is for categories with an order (Small, Medium, Large).
- **StandardScaler** centers data at mean 0 with variance 1; **MinMaxScaler** squashes data into $[0, 1]$.
- Creating combination features (like multiplying related features) often helps linear models capture complex patterns.
