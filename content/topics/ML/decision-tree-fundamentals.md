# Decision Tree Fundamentals

**PREREQUISITE TOPICS:** Basic Logic (If/Else statements)  
**LEARNING OUTCOMES:** Understand how decision trees make predictions by asking yes/no questions, what nodes and leaves are, why decision trees tend to overfit, and how to prune them.

---

## What is a Decision Tree?

A **Decision Tree** is a machine learning algorithm that works just like the game of *20 Questions*.

To classify an item or predict a number, it starts at the top and asks a series of simple Yes/No questions about the features, branching down until it reaches an answer.

### Real-World Example: "Should I Play Tennis Today?"
```
                  [ Is it Raining? ]
                     /          \
                (No)/            \(Yes)
                   v              v
        [ Is Humidity High? ]    [ Is it Windy? ]
            /         \              /        \
       (No)/           \(Yes)   (No)/          \(Yes)
          v             v          v            v
      Play Tennis   Stay Inside  Play Tennis  Stay Inside
```

---

## Tree Anatomy: Nodes and Leaves

A decision tree consists of:
1. **Root Node:** The very first question at the top of the tree.
2. **Decision (Internal) Nodes:** Intermediate questions along the branches.
3. **Branches:** The outcomes of each question (e.g. Yes vs. No, or $x > 5$ vs. $x \le 5$).
4. **Leaf Nodes:** The final destinations at the bottom that contain the prediction (e.g., "Play Tennis" or "Stay Inside").

---

## How Does the Tree Decide Which Question to Ask First?

A decision tree considers every possible feature and every possible cutoff value (e.g., *"Is Age > 30?"*, *"Is Salary > 50k?"*).

It chooses the question that **splits the data most cleanly**:
- A bad split mixes classes 50/50 (pure confusion).
- A good split separates classes cleanly (e.g., all Cats go left, all Dogs go right).

To measure "cleanliness", the tree uses mathematical scores called **Gini Impurity** or **Entropy (Information Gain)**.

---

## The Big Danger: Overfitting

Decision trees are intuitive and easy to visualize, but they have a major flaw: **they love to overfit**.

If you let a decision tree grow unchecked:
- It will keep creating branches until every single leaf has only 1 data point.
- It ends up memorizing noise, strange outliers, and quirks of your training set.
- When tested on new data, its accuracy drops significantly.

### How We Prevent Overfitting (Pruning & Constraints):
1. **`max_depth`:** Limit the maximum depth of the tree (e.g. stop after 3 or 4 levels).
2. **`min_samples_split`:** Require at least 10 or 20 samples in a node before allowing it to split again.
3. **`min_samples_leaf`:** Ensure every leaf node contains at least a few samples.

---

## Building a Decision Tree in Python

```python
from sklearn.datasets import load_iris
from sklearn.tree import DecisionTreeClassifier, export_text

# 1. Load Iris flower dataset
iris = load_iris()
X, y = iris.data, iris.target

# 2. Train a Decision Tree with a max depth of 3 to prevent overfitting
clf = DecisionTreeClassifier(max_depth=3, random_state=42)
clf.fit(X, y)

# 3. Print the tree logic in plain text!
tree_rules = export_text(clf, feature_names=iris.feature_names)
print(tree_rules)

# 4. Predict a new flower
sample = [[5.1, 3.5, 1.4, 0.2]]
predicted_class = clf.predict(sample)
print("Predicted Flower Class:", iris.target_names[predicted_class[0]])
```

---

## Key Takeaways for Beginners

- **Decision Trees** split data by asking hierarchical Yes/No questions.
- They are very easy to interpret and visualize.
- They require no feature scaling or normalization.
- Without restrictions, they **overfit easily**. Always set `max_depth` to keep them simple and general.
