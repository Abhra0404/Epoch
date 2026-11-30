# NumPy Fundamentals

**PREREQUISITE TOPICS:** Basic Python (Lists and Loops)  
**LEARNING OUTCOMES:** Understand what NumPy is, why it is vastly faster than Python lists, how to create and reshape arrays, how vectorization eliminates loops, and how broadcasting works.

---

## What is NumPy and Why Do We Need It?

**NumPy** (Numerical Python) is the foundational library for scientific computing and machine learning in Python.

### Why not just use regular Python lists?
Suppose you have a list of 1,000,000 prices and want to add \$5 tax to every price:
- In pure Python, you must write a `for` loop to inspect each item one by one. Python lists store elements as scattered pointers across memory, which is slow and memory-heavy.
- In **NumPy**, you simply write `prices + 5`.
- NumPy is written in optimized C. It stores numbers sequentially in memory, making calculations **up to 50 times faster**!

---

## 1. Creating NumPy Arrays

The core object in NumPy is the **`ndarray`** (N-Dimensional Array):

```python
import numpy as np

# 1D Array (Vector)
a = np.array([1, 2, 3, 4, 5])
print("1D Array:", a)
print("Shape:", a.shape)  # (5,)

# 2D Array (Matrix: 2 rows, 3 columns)
b = np.array([
    [1, 2, 3],
    [4, 5, 6]
])
print("\n2D Array:\n", b)
print("Shape:", b.shape)  # (2, 3) -> (rows, columns)

# Handy helper functions
zeros = np.zeros((2, 4))       # 2x4 matrix filled with 0.0
ones = np.ones((3, 3))         # 3x3 matrix filled with 1.0
sequence = np.arange(0, 10, 2) # [0, 2, 4, 6, 8]
```

---

## 2. Vectorization (Say Goodbye to For-Loops!)

In NumPy, mathematical operations happen element-by-element automatically across the entire array. This is called **vectorization**.

```python
import numpy as np

scores = np.array([70, 85, 90, 65, 80])

# Add 5 bonus points to everyone
print("Scores + 5:", scores + 5)

# Multiply all by 1.1 (10% curve)
print("Curved scores:", scores * 1.1)

# Square every score
print("Squared:", scores ** 2)
```

No loops required!

---

## 3. What is Broadcasting?

What happens when you add arrays of different shapes together?
NumPy uses **Broadcasting** to stretch the smaller array across the larger array so their shapes match.

### Example: Adding a single row to a 2D matrix
```python
matrix = np.array([
    [1, 2, 3],
    [4, 5, 6]
])

row = np.array([10, 20, 30])

# NumPy automatically stretches 'row' to match both rows of 'matrix'!
result = matrix + row
print("Broadcasting Result:\n", result)
# [[11, 22, 33],
#  [14, 25, 36]]
```

---

## 4. Slicing and Filtering (Boolean Indexing)

Extracting specific rows, columns, or data matching a condition is simple and fast:

```python
data = np.array([15, 42, 88, 23, 91, 5, 67])

# 1. Basic slicing: elements from index 1 to 4
print("Slice [1:4]:", data[1:4])  # [42, 88, 23]

# 2. Boolean filtering: find all scores > 50
passed = data > 50
print("True/False Mask:", passed)
print("Values > 50:", data[passed]) # [88, 91, 67]
```

---

## 5. Essential Math Functions

```python
numbers = np.array([10, 20, 30, 40, 50])

print("Sum:    ", np.sum(numbers))     # 150
print("Mean:   ", np.mean(numbers))    # 30.0
print("Max:    ", np.max(numbers))     # 50
print("Standard Deviation:", round(np.std(numbers), 2))
```

---

## Key Takeaways for Beginners

- **NumPy arrays (`ndarray`)** store numbers contiguously in memory, making them up to 50x faster than Python lists.
- **Vectorization** lets you do math on entire arrays without slow `for` loops (`arr * 2`).
- **Broadcasting** automatically expands smaller arrays to match larger shapes during operations.
- **Boolean Indexing** makes filtering data (`data[data > 50]`) clean and easy.
