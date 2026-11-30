# Classification Fundamentals

**PREREQUISITE TOPICS:** Basic Machine Learning Concepts  
**LEARNING OUTCOMES:** Understand the difference between regression and classification, learn the main types of classification problems, and understand how classifiers draw decision boundaries.

---

## What is Classification?

In machine learning, tasks are broadly divided into two categories:
1. **Regression:** Predicting a continuous quantity (e.g., house price, temperature, stock return).
2. **Classification:** Assigning an input into discrete categories or labels (e.g., Cat vs. Dog, Spam vs. Not Spam).

---

## Types of Classification Problems

### 1. Binary Classification (Two Choices)
There are only two possible outcomes:
- Yes or No
- Spam or Ham
- Fraud or Legitimate
- Disease Present or Healthy

### 2. Multi-Class Classification (One of Many Choices)
There are three or more classes, and each sample belongs to **exactly one** class:
- Classifying handwritten digits (0 through 9).
- Identifying a species of flower (Rose, Tulip, Sunflower).

### 3. Multi-Label Classification (Multiple Tags)
Each sample can belong to **more than one** category simultaneously:
- Tagging a movie: an action movie can also be comedy and sci-fi.
- Tagging an article: [AI, Python, Beginner].

---

## Decision Boundaries Explained

Every classification algorithm tries to draw a line, curve, or boundary that separates the classes in feature space. This line is called the **Decision Boundary**:
- **Linear Classifiers** (like Logistic Regression and Linear SVM) draw a straight line or flat plane.
- **Non-Linear Classifiers** (like Decision Trees, Random Forests, KNN, and Neural Networks) can bend and curve around complicated clusters of data.

---

## Popular Classification Algorithms at a Glance

| Algorithm | How it Thinks | Best For |
| :--- | :--- | :--- |
| **Logistic Regression** | Finds a straight probability dividing line | Simple, fast baseline |
| **Decision Trees** | Asks a sequence of Yes/No questions | Easy to explain to humans |
| **Random Forest** | Combines votes from 100 decision trees | Highly accurate, robust default |
| **K-Nearest Neighbors (KNN)** | Looks at the closest neighbors in data | Small datasets, intuitive |
| **Support Vector Machines (SVM)** | Finds the widest highway between classes | High-dimensional data |
| **Naive Bayes** | Uses probability and Bayes' Theorem | Text and spam classification |

---

## Key Takeaways for Beginners

- **Classification** predicts discrete categories rather than continuous numbers.
- **Binary** means 2 classes; **Multi-class** means 3+ mutually exclusive classes.
- The **Decision Boundary** is the line or curve that divides one class from another.
- Choose your algorithm based on whether you need simple explanations (Decision Trees) or high accuracy (Random Forest).
