# Multilingual NLP

**PREREQUISITE TOPICS:** Tokenization Methods, Transformer Architecture  
**LEARNING OUTCOMES:** Understand how models learn multiple languages, how cross-lingual representations work, what token fertility is, and how models like mBERT and XLM-RoBERTa transfer knowledge across languages.

---

## Why Multilingual AI is Challenging

There are over **7,000 languages** spoken in the world.
However, more than 50% of all internet text is in English, while languages like Hindi, Swahili, Bengali, and Vietnamese have far less digitized text available online.

How can an AI model understand and translate hundreds of different languages when the data is so uneven?

---

## The Shared Multilingual Space

Modern multilingual models (like **mBERT**, **XLM-RoBERTa**, and **NLLB**) are trained on a single massive text corpus containing 100+ languages simultaneously.

### The Rosetta Stone Intuition:
When the model trains on multiple languages, it learns to map sentences that mean the same thing to the **same neighborhood in vector space**, regardless of what language they are written in!
- *"The sky is blue"* (English)
- *"El cielo es azul"* (Spanish)
- *"Aasman neela hai"* (Hindi)
- *"Le ciel est bleu"* (French)

All four sentences get converted into nearly identical mathematical representations inside the model's hidden layers!

---

## Zero-Shot Cross-Lingual Transfer

Because concepts share the same mathematical space, multilingual models have an incredible superpower called **Zero-Shot Cross-Lingual Transfer**:
1. You fine-tune a model on **English customer reviews** to detect positive vs. negative sentiment.
2. You test the model on **Spanish or German reviews** without ever showing it a single labeled Spanish or German example!
3. The model classifies the Spanish reviews accurately because it already learned the concept of "complaint" or "praise" in its shared multilingual space!

---

## The Token Fertility Tax

A major challenge in multilingual NLP is **Token Fertility**—the average number of tokens required to represent a single word.

Because tokenizers are often trained predominantly on English text:
- The English word *"elephant"* is **1 token**.
- The same word in Hindi (*हाथी*) might get chopped into **4 separate subword pieces**!
- **Why this is unfair:** 
  - Non-English users consume the model's context window 3 to 4 times faster!
  - API costs (which charge per token) are significantly higher for non-Latin scripts.
- Modern models (like LLaMA-3 and Gemma) expand their token vocabularies (e.g. to 128,000 or 256,000 tokens) to ensure non-English languages are tokenized fairly and efficiently.

---

## Python Code Example: Multilingual Sentiment with XLM-RoBERTa

```python
from transformers import pipeline

# Load a multilingual sentiment classifier (works across 8+ languages)
multilingual_clf = pipeline(
    "sentiment-analysis", 
    model="cardiffnlp/twitter-xlm-roberta-base-sentiment"
)

# Test across English, Spanish, and French
sentences = [
    "I absolutely love this product! Highly recommended.",
    "¡Este restaurante es terrible y la comida estaba fría!",
    "C'est un travail magnifique, bravo à toute l'équipe!"
]

results = multilingual_clf(sentences)
for sentence, res in zip(sentences, results):
    print(f"\nText: {sentence}")
    print(f"Sentiment: {res['label']} (Confidence: {res['score']*100:.1f}%)")
```

---

## Key Takeaways for Beginners

- **Multilingual models** map different languages into a single shared mathematical conceptual space.
- **Zero-shot transfer** allows models fine-tuned in English to work on other languages without retraining.
- **Token fertility** measures how many token pieces a language needs—modern tokenizers strive to make this equal across world languages.
