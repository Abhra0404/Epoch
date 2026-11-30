# Matplotlib Visualization

**PREREQUISITE TOPICS:** Basic Python  
**LEARNING OUTCOMES:** Understand how Matplotlib creates charts, the difference between Pyplot and the Object-Oriented interface, how to create line charts, bar plots, scatter plots, and histograms, and how to customize chart styling.

---

## What is Matplotlib?

**Matplotlib** is the granddaddy of data visualization libraries in Python. Virtually all other Python plotting libraries (including Seaborn and Pandas plotting) are built on top of Matplotlib!

A quick picture is worth a thousand rows of data. Visualizing data helps you:
- Spot patterns, correlations, and trends instantly.
- Identify strange outliers or errors in your data.
- Communicate machine learning findings clearly to other people.

---

## The Two Ways to Plot in Matplotlib

Matplotlib has two different interfaces:

### 1. Pyplot Interface (Quick & Script-like)
Fast and convenient for quick exploratory sketches:
```python
import matplotlib.pyplot as plt

plt.plot([1, 2, 3], [10, 20, 30])
plt.title("Quick Plot")
plt.show()
```

### 2. Object-Oriented (OO) Interface (Recommended Best Practice!)
Creates explicit **Figure** and **Axes** objects. It gives you complete control over multiple subplots, axes, labels, and formatting:
```python
fig, ax = plt.subplots()
ax.plot([1, 2, 3], [10, 20, 30])
ax.set_title("Professional Clean Plot")
```
- **Figure (`fig`):** The entire canvas or window.
- **Axes (`ax`):** The actual chart with x-axis, y-axis, and data.

---

## The 4 Most Essential Charts for Machine Learning

### 1. Line Plot (Tracking trends over time)
```python
import matplotlib.pyplot as plt

epochs = [1, 2, 3, 4, 5]
training_loss = [0.85, 0.52, 0.31, 0.20, 0.12]

fig, ax = plt.subplots(figsize=(6, 4))
ax.plot(epochs, training_loss, marker='o', color='crimson', linewidth=2, label="Training Loss")
ax.set_xlabel("Epoch")
ax.set_ylabel("Loss")
ax.set_title("Model Learning Curve")
ax.grid(True, linestyle="--", alpha=0.6)
ax.legend()
plt.tight_layout()
plt.show()
```

### 2. Scatter Plot (Checking relationships between 2 features)
```python
study_hours = [1, 2, 3, 4, 5, 6, 7, 8]
exam_scores = [50, 55, 62, 70, 75, 83, 89, 95]

fig, ax = plt.subplots(figsize=(6, 4))
ax.scatter(study_hours, exam_scores, color='royalblue', s=80, alpha=0.8)
ax.set_xlabel("Hours Studied")
ax.set_ylabel("Exam Score")
ax.set_title("Study Hours vs. Exam Score")
plt.show()
```

### 3. Histogram (Checking how data is distributed)
```python
import numpy as np

# 500 random heights centered around 170cm
heights = np.random.normal(loc=170, scale=10, size=500)

fig, ax = plt.subplots(figsize=(6, 4))
ax.hist(heights, bins=20, color='mediumseagreen', edgecolor='black')
ax.set_xlabel("Height (cm)")
ax.set_ylabel("Frequency")
ax.set_title("Height Distribution")
plt.show()
```

### 4. Bar Chart (Comparing discrete categories)
```python
models = ["Logistic Reg", "Decision Tree", "Random Forest", "SVM"]
accuracies = [82.5, 78.0, 91.2, 88.4]

fig, ax = plt.subplots(figsize=(6, 4))
ax.bar(models, accuracies, color='coral', edgecolor='black')
ax.set_ylabel("Accuracy (%)")
ax.set_title("Model Comparison")
ax.set_ylim(0, 100)
plt.show()
```

---

## Key Takeaways for Beginners

- **Matplotlib** is the foundational charting tool in Python.
- Prefer the **Object-Oriented API** (`fig, ax = plt.subplots()`) for cleaner, reproducible code.
- Use **Scatter plots** for feature relationships, **Histograms** for distribution of values, **Line plots** for progress over time, and **Bar charts** for category comparisons.
- Always add titles, axis labels, and grids to make charts readable.
