# Seaborn Statistical Plots

**PREREQUISITE TOPICS:** Matplotlib Visualization, Pandas Data Manipulation  
**LEARNING OUTCOMES:** Understand what Seaborn is, how it works seamlessly with Pandas DataFrames, and how to create beautiful correlation heatmaps, pairplots, boxplots, and countplots with minimal code.

---

## What is Seaborn?

While Matplotlib gives you full control over every pixel, making charts look modern and stylish requires writing a lot of custom styling code.

**Seaborn** is a high-level data visualization library built directly on top of Matplotlib:
- It comes with gorgeous, modern color palettes and themes out of the box.
- It understands **Pandas DataFrames natively**—you simply pass `data=df, x="column1", y="column2"`.
- It specializes in statistical plots: showing distributions, confidence intervals, and feature correlations with just 1 or 2 lines of code!

---

## 1. Setting Themes

You can make your plots look clean and professional with a single line:

```python
import seaborn as sns
import matplotlib.pyplot as plt

# Choose a clean modern theme
sns.set_theme(style="whitegrid", palette="muted")
```

---

## 2. Correlation Heatmap (The Data Scientist's Best Friend)

Before training a machine learning model, you want to know which features correlate with each other. A **Heatmap** displays a color-coded matrix of correlation scores:

```python
import seaborn as sns
import matplotlib.pyplot as plt
from sklearn.datasets import load_iris
import pandas as pd

# Load sample data
iris = load_iris(as_frame=True)
df = iris.frame

# Compute correlation matrix
corr_matrix = df.iloc[:, :4].corr()

# Create heatmap
plt.figure(figsize=(6, 4))
sns.heatmap(corr_matrix, annot=True, cmap="coolwarm", fmt=".2f", linewidths=0.5)
plt.title("Iris Feature Correlation Matrix")
plt.tight_layout()
plt.show()
```
- Red means strong positive correlation (as feature 1 rises, feature 2 rises).
- Blue means negative correlation.

---

## 3. Box Plots (Spotting Outliers and Spread)

A **Box Plot** shows the median, quartiles, and extreme outlier dots across different categories:

```python
# Load sample tips dataset
tips = sns.load_dataset("tips")

# Compare total bill distribution across days of the week
plt.figure(figsize=(6, 4))
sns.boxplot(data=tips, x="day", y="total_bill", hue="sex")
plt.title("Bill Amount by Day and Gender")
plt.show()
```

---

## 4. Count Plots (Visualizing Category Frequencies)

Like a bar chart, but Seaborn counts the occurrences for you automatically!

```python
# Load Titanic passenger survival dataset
titanic = sns.load_dataset("titanic")

# Count how many passengers survived vs died in each passenger class
plt.figure(figsize=(6, 4))
sns.countplot(data=titanic, x="class", hue="survived")
plt.title("Survival Count by Ticket Class")
plt.show()
```

---

## 5. Pair Plots (The All-in-One Overview)

Want to see scatter plots between **every pair of features** in your dataset all at once?
Use `sns.pairplot()`:

```python
# Plots pairwise scatter plots for all numerical columns color-coded by species
sns.pairplot(df, hue="target", palette="Set2")
plt.show()
```
In one single line of code, you get a full multi-panel overview of your entire dataset!

---

## Key Takeaways for Beginners

- **Seaborn** makes statistical visualization effortless and visually stunning.
- It works directly with Pandas DataFrames using column names as strings.
- Use **Heatmaps** to inspect feature correlations.
- Use **Box plots** to detect outliers and inspect spread.
- Use **Pair plots** for instant exploratory data analysis across all features.
