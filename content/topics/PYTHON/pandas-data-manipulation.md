# Pandas Data Manipulation

**PREREQUISITE TOPICS:** NumPy Fundamentals, Basic Python  
**LEARNING OUTCOMES:** Understand what Pandas is, the difference between a Series and a DataFrame, how to load CSV files, how to filter and clean missing data, and how to use `groupby`.

---

## What is Pandas?

If NumPy is the engine for fast matrix math, **Pandas** is the ultimate tool for working with tabular data—think of it like **Excel or SQL inside Python**!

In data science and machine learning, you spend 80% of your time cleaning, filtering, and preparing data. Pandas is the library you will use every single day.

---

## The Two Core Data Structures

Pandas has two primary objects:

1. **Series (1D):** A single column of data with labeled indices (like a single column in a spreadsheet).
2. **DataFrame (2D):** A complete table with rows and named columns (like an entire Excel sheet).

```python
import pandas as pd

# Creating a DataFrame from a dictionary
data = {
    "Name": ["Alice", "Bob", "Charlie", "Diana"],
    "Age": [25, 30, 35, 28],
    "City": ["New York", "London", "Paris", "Tokyo"],
    "Salary": [70000, 85000, 92000, 68000]
}

df = pd.DataFrame(data)
print(df)
```

---

## 1. Inspecting Your Data

When you load a new dataset, you should always inspect it first:

```python
# View first 5 rows
print(df.head())

# Dimensions: (number of rows, number of columns)
print("Shape:", df.shape)

# Summary of column data types and missing values
df.info()

# Quick statistical summary of numerical columns (mean, min, max, quartiles)
print(df.describe())
```

---

## 2. Selecting and Filtering Data

### Selecting Columns:
```python
# Single column (returns a Series)
ages = df["Age"]

# Multiple columns (returns a DataFrame)
subset = df[["Name", "Salary"]]
```

### Filtering Rows with Conditions:
```python
# Find all people older than 28
older_than_28 = df[df["Age"] > 28]
print(older_than_28)

# Multiple conditions using & (AND) or | (OR)
high_earning_london = df[(df["Salary"] > 80000) & (df["City"] == "London")]
```

---

## 3. Handling Missing Data (NaNs)

Real-world datasets are messy and frequently have missing values (`NaN` - Not a Number).

```python
# Check how many missing values exist in each column
print(df.isnull().sum())

# Option A: Drop any row that contains a missing value
df_clean = df.dropna()

# Option B: Fill missing values with the column average (mean)
df["Salary"] = df["Salary"].fillna(df["Salary"].mean())
```

---

## 4. GroupBy: Aggregating Data Like SQL

The `groupby()` method lets you split data into categories and calculate statistics for each category:

```python
# Sample sales data
sales_data = pd.DataFrame({
    "Department": ["Electronics", "Clothing", "Electronics", "Clothing", "Home"],
    "Revenue": [1200, 450, 850, 600, 300]
})

# Total revenue by department
dept_revenue = sales_data.groupby("Department")["Revenue"].sum()
print("Revenue by Department:\n", dept_revenue)

# Average revenue by department
dept_avg = sales_data.groupby("Department")["Revenue"].mean()
print("\nAverage Revenue:\n", dept_avg)
```

---

## Key Takeaways for Beginners

- A **DataFrame** is a table of rows and columns; a **Series** is a single column.
- Use `df.head()`, `df.info()`, and `df.describe()` to quickly understand any new dataset.
- Filter rows cleanly using boolean conditions: `df[df["Age"] > 25]`.
- Handle missing values with `.fillna()` or `.dropna()`.
- Use `.groupby()` to calculate summaries (sum, mean, count) across categories.
