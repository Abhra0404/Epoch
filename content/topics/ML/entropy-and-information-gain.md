# Entropy and Information Gain

**PREREQUISITE TOPICS:** Decision Tree Fundamentals, Basic Probability  
**LEARNING OUTCOMES:** Understand what entropy is, how it measures uncertainty, what Information Gain means, and how algorithms like ID3 and C4.5 use it to build decision trees.

---

## What is Entropy?

In physics and information theory, **Entropy** is a measure of **disorder, surprise, or uncertainty**.

### Real-World Coin Toss Analogy:
- **Two-Headed Coin:** You know for 100% certain it will land on Heads. There is zero surprise and zero uncertainty. Its **Entropy is 0**.
- **Fair Coin (50% Heads, 50% Tails):** It is impossible to predict what will happen next. Uncertainty is at its absolute maximum. Its **Entropy is 1.0**.

In machine learning:
- If a group of data has only 1 class $\implies$ **Entropy = 0** (no uncertainty).
- If a group is split evenly between classes $\implies$ **Entropy is high** (high uncertainty).

---

## The Entropy Formula

Entropy ($H$) is defined using logarithms (base 2):
$$H(S) = - \sum_{i=1}^{C} p_i \log_2(p_i)$$

Where $p_i$ is the probability/fraction of class $i$.

### Example:
For an even 50/50 split of 2 classes:
$$H = - [0.5 \log_2(0.5) + 0.5 \log_2(0.5)] = - [0.5(-1) + 0.5(-1)] = - [-1] = \mathbf{1.0}$$

---

## What is Information Gain?

**Information Gain** measures **how much uncertainty we remove** by splitting our data on a specific feature.

### Formula:
$$\text{Information Gain} = \text{Entropy before split} - \text{Weighted Entropy after split}$$

### Intuition:
- If a question separates messy data into completely clean groups, uncertainty drops from 1.0 to 0.0. The **Information Gain is huge**!
- If a question doesn't help at all and the groups are still messy 50/50 mixes, the **Information Gain is 0**.
- The decision tree picks the question with the **highest Information Gain**.

---

## Entropy vs. Gini Impurity: Which is Better?

| Feature | Gini Impurity | Entropy |
| :--- | :--- | :--- |
| **Formula** | $1 - \sum p_i^2$ | $-\sum p_i \log_2(p_i)$ |
| **Speed** | Faster (no logarithms) | Slightly slower (computes logs) |
| **Range (2 classes)** | $0.0$ to $0.5$ | $0.0$ to $1.0$ |
| **Performance** | In 98% of cases, both produce virtually identical trees! |

---

## Using Entropy in Scikit-Learn

In scikit-learn, you can choose between Gini and Entropy with a single setting:

```python
from sklearn.tree import DecisionTreeClassifier

# Use Gini (default)
tree_gini = DecisionTreeClassifier(criterion="gini")

# Use Entropy (Information Gain)
tree_entropy = DecisionTreeClassifier(criterion="entropy")
```

---

## Key Takeaways for Beginners

- **Entropy** measures uncertainty or disorder in data.
- **Information Gain** is the reduction in entropy achieved by asking a question.
- Decision trees pick questions that maximize Information Gain.
- In practice, **Gini** and **Entropy** give almost identical results, but Gini is slightly faster to compute.
