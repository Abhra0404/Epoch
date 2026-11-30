# BERT Architecture

**PREREQUISITE TOPICS:** Transformer Architecture, Self-Attention Mechanism  
**LEARNING OUTCOMES:** Understand what BERT is, why its bidirectional attention was revolutionary, how Masked Language Modeling works, and how to use BERT for classification tasks.

---

## What is BERT?

**BERT** stands for **B**idirectional **E**ncoder **R**epresentations from **T**ransformers. Released by Google in 2018, it transformed natural language processing.

Before BERT, models read text strictly from left to right (like reading through a straw). But in human language, understanding a word often requires knowing the words that come **after** it as well as before it!

**BERT's Big Innovation:**
BERT is **bidirectional**—it looks at the entire sentence at the same time, seeing both the left and right context simultaneously.

---

## How BERT was Trained: Two Pre-Training Tasks

BERT was trained on billions of words from Wikipedia and Google Books using two clever self-supervised games:

### 1. Masked Language Modeling (Fill in the Blank)
- Google hid 15% of the words in every sentence with a special `[MASK]` tag.
- BERT's job: guess the missing word based on the clues around it!
- *Example:* *"The dog barked at the `[MASK]` running up the tree."* $\implies$ BERT predicts *"squirrel"*.
- Because BERT had to look in both directions to fill in the blank, it developed a deep understanding of grammar, facts, and context.

### 2. Next Sentence Prediction (NSP)
- BERT was given two sentences (Sentence A and Sentence B).
- BERT's job: decide whether Sentence B logically follows Sentence A, or is just a random sentence from a different book.

---

## BERT Special Tokens

BERT uses a few special tokens to organize text:
- **`[CLS]` (Classification Token):** Added at the very beginning of every sentence. Its final vector captures the summary meaning of the entire sentence (used for sentiment analysis or spam filtering).
- **`[SEP]` (Separator Token):** Placed between two sentences to separate them.
- **`[MASK]`:** Represents hidden words during pre-training.

---

## When Should You Use BERT?

BERT is an **Encoder-only** model. This means:
- **It is great at:** *Understanding, analyzing, and classifying text* (e.g. Sentiment analysis, spam detection, question answering, search engines).
- **It is NOT good at:** *Generating long creative stories or chatting* (that is what GPT-style Decoder models do!).

---

## Python Code Example: Sentiment Analysis with BERT

```python
from transformers import pipeline

# 1. Load a pre-trained BERT sentiment classifier
classifier = pipeline("sentiment-analysis", model="distilbert-base-uncased-finetuned-sst-2-english")

# 2. Test with sample reviews
reviews = [
    "This movie was an absolute masterpiece with incredible acting!",
    "I was completely bored and the plot made no sense at all."
]

results = classifier(reviews)
for review, res in zip(reviews, results):
    print(f"\nReview: '{review}'")
    print(f"Sentiment: {res['label']} (Confidence: {res['score']*100:.1f}%)")
```

---

## Key Takeaways for Beginners

- **BERT** is an **Encoder-only** Transformer that looks in both directions (left and right) simultaneously.
- It was trained by filling in masked blanks (`[MASK]`) and predicting next sentences.
- It is the ideal tool for **text classification**, **search**, and **information extraction**.
