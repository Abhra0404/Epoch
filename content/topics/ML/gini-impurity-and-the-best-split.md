# Gini Impurity and the Best Split

**PREREQUISITE TOPICS:** Decision Tree Fundamentals  
**LEARNING OUTCOMES:** Understand what Gini Impurity measures, how decision trees calculate impurity, and how trees use Gini to find the single best question to split on.

---

## What is Gini Impurity?

When a decision tree splits data, it wants each group to be as **pure** as possible (meaning all items in the group belong to the exact same class).

**Gini Impurity** is a metric that measures **how mixed up or chaotic** a group of items is:
- **Pure (Gini = 0.0):** Every single item in the bucket belongs to the same class (e.g., 100% Apples). Zero impurity!
- **Impure (Gini > 0.0):** A messy mix of classes (e.g., 50% Apples and 50% Oranges). High impurity!

The tree's goal is simple: **pick the split that reduces Gini Impurity the most.**

---

## The Gini Impurity Formula Made Simple

For a group with different classes, the formula is:
$$\text{Gini} = 1 - \sum_{i=1}^{C} p_i^2$$

Where $p_i$ is the fraction of items belonging to class $i$.

### Let's Calculate Two Simple Examples:

#### Example 1: A Completely Pure Bucket
Suppose a bucket has 10 Apples and 0 Oranges:
- Fraction of Apples: $p_1 = 10/10 = 1.0$
- Fraction of Oranges: $p_2 = 0/10 = 0.0$
$$\text{Gini} = 1 - (1.0^2 + 0.0^2) = 1 - 1.0 = \mathbf{0.0}$$
Gini is **0.0** — perfectly pure!

#### Example 2: A 50/50 Messy Mix
Suppose a bucket has 5 Apples and 5 Oranges:
- Fraction of Apples: $p_1 = 5/10 = 0.5$
- Fraction of Oranges: $p_2 = 5/10 = 0.5$
$$\text{Gini} = 1 - (0.5^2 + 0.5^2) = 1 - (0.25 + 0.25) = 1 - 0.5 = \mathbf{0.5}$$
Gini is **0.5** — maximum impurity for 2 classes!

---

## How a Tree Finds the "Best Split"

At any node with data, the algorithm tests many possible splits (e.g., *"Is Size > 3?"*, *"Is Color == Red?"*).

For each candidate question:
1. It splits the items into a **Left branch** and a **Right branch**.
2. It calculates the Gini impurity of the Left branch and the Right branch.
3. It computes the **Weighted Average Gini**:
$$\text{Gini}_{\text{split}} = \left(\frac{N_{\text{left}}}{N} \times \text{Gini}_{\text{left}}\right) + \left(\frac{N_{\text{right}}}{N} \times \text{Gini}_{\text{right}}\right)$$
4. The question that gives the **lowest weighted Gini** is chosen as the winner!

---

## Python Code Example: Calculating Gini

```python
def calculate_gini(labels):
    total = len(labels)
    if total == 0:
        return 0.0
    
    # Count occurrences of each class
    counts = {}
    for item in labels:
        counts[item] = counts.get(item, 0) + 1
        
    # Apply formula: 1 - sum(p^2)
    sum_p_squared = sum((count / total) ** 2 for count in counts.values())
    return 1.0 - sum_p_squared

# Test 1: Completely pure (all Apples)
pure_bucket = ["Apple", "Apple", "Apple", "Apple"]
print(f"Pure Bucket Gini:   {calculate_gini(pure_bucket):.2f}") # 0.00

# Test 2: 50/50 Mix
mixed_bucket = ["Apple", "Orange", "Apple", "Orange"]
print(f"Mixed Bucket Gini:  {calculate_gini(mixed_bucket):.2f}") # 0.50
```

---

## Key Takeaways for Beginners

- **Gini Impurity** measures how mixed a group is.
- **Gini = 0.0** means pure (ideal).
- Decision trees evaluate different candidate questions and choose the one that reduces Gini the most.
- It is the default splitting criterion used by Scikit-Learn's `DecisionTreeClassifier`.
