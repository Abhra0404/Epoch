# Naive Bayes

**PREREQUISITE TOPICS:** Basic Probability  
**LEARNING OUTCOMES:** Understand Bayes' Theorem intuitively, why Naive Bayes is called "naive", how it calculates class probabilities, and why it is great for text and spam classification.

---

## The Core Idea: Bayes' Theorem

**Bayes' Theorem** is a simple formula for updating your belief about an event after seeing new evidence:
$$P(A \mid B) = \frac{P(B \mid A) \cdot P(A)}{P(B)}$$

In plain English:
$$\text{Probability of (Hypothesis given Evidence)} = \frac{\text{Probability of seeing this evidence if Hypothesis is true} \times \text{Prior belief}}{\text{Total probability of seeing this evidence}}$$

### The Medical Test Intuition:
Suppose a rare disease affects 1% of people ($P(\text{Disease}) = 0.01$).
A lab test is 90% accurate. If you test positive, what is the chance you actually have the disease?
Because the disease is so rare, most positive tests are actually false alarms! Bayes' Theorem allows us to combine the baseline probability (prior) with the test result to find the true likelihood.

---

## Why is it Called "Naive"?

To calculate probabilities with multiple features (like words in an email), standard probability requires knowing how words interact with each other.

**The "Naive" Assumption:**
Naive Bayes makes a ridiculously simple assumption:
> It assumes that **every feature is completely independent of every other feature**.

For example, in text processing, it assumes that seeing the word *"Free"* has zero relation to seeing the word *"Money"*.
Even though this assumption is obviously false in real human language, **Naive Bayes works shockingly well in practice**, especially for text filtering!

---

## Types of Naive Bayes Classifiers

1. **Multinomial Naive Bayes:** Used when features are word counts or frequencies (the go-to choice for **Spam detection** and **Text classification**).
2. **Bernoulli Naive Bayes:** Used when features are binary (0 or 1, e.g., word is either present or absent).
3. **Gaussian Naive Bayes:** Used when features are continuous numbers (like measurements or sensor readings) following a bell curve.

---

## Python Code Example: Building a Spam Filter

```python
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB

# Sample email text dataset
emails = [
    "Win a free lottery cash prize right now",
    "Meeting agenda for tomorrow morning discussion",
    "Exclusive discount offer claim free bonus",
    "Can you please review the attached project report",
    "Congratulations you won free cash money"
]
labels = [1, 0, 1, 0, 1] # 1 = Spam, 0 = Legitimate

# 1. Convert text into word count numbers
vectorizer = CountVectorizer()
X = vectorizer.fit_transform(emails)

# 2. Train Multinomial Naive Bayes
clf = MultinomialNB()
clf.fit(X, labels)

# 3. Test on a new email
test_email = ["Win cash bonus today"]
test_vector = vectorizer.transform(test_email)
prediction = clf.predict(test_vector)

print("Test Email:", test_email[0])
print("Prediction:", "SPAM" if prediction[0] == 1 else "NOT SPAM")
```

---

## Key Takeaways for Beginners

- **Naive Bayes** uses probability to classify data based on evidence.
- It is called **naive** because it assumes all features are completely independent of each other.
- It is **extremely fast to train and predict**, requiring minimal memory.
- It is a classic standard for **spam filtering**, sentiment analysis, and text classification.
