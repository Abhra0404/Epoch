# Tokenization Methods

**PREREQUISITE TOPICS:** Basic Python Strings  
**LEARNING OUTCOMES:** Understand what tokenization is, why computers can't read raw words directly, the difference between word, character, and subword tokenization, and how Byte-Pair Encoding (BPE) works.

---

## Why Do We Need Tokenization?

Computers do not understand words, letters, or emotions—they only understand **numbers**.

Before an AI model (like ChatGPT, Claude, or BERT) can read a sentence, the text must be chopped up into small pieces called **tokens**, and each token must be converted into a unique identification number (Token ID).

```
"Learning AI is fun!" 
       │ (Chop into pieces)
       ▼
["Learning", " AI", " is", " fun", "!"]
       │ (Convert to numbers from a dictionary)
       ▼
[4622, 9552, 318, 1257, 0]
```

This translation process—from raw text into a list of numbers—is called **Tokenization**.

---

## 3 Ways to Chop Up Text

Historically, NLP tried two obvious methods before finding the modern sweet spot:

### 1. Word-Level Tokenization (Chop by spaces)
- Splits text by spaces: `"I love coding"` $\implies$ `["I", "love", "coding"]`.
- **The Problem:** The dictionary of words (vocabulary) becomes massive (millions of words)! If someone misidentifies a word or makes a typo like `"learniing"`, the model doesn't know it and replaces it with an unknown error tag `[UNK]`.

### 2. Character-Level Tokenization (Chop letter by letter)
- Splits text into individual letters: `"cat"` $\implies$ `['c', 'a', 't']`.
- **The Good:** Tiny dictionary (just 26 alphabet letters + punctuation). No unknown words ever!
- **The Bad:** Sentences become huge lists of letters. The model has to spend enormous computational power just figuring out how letters form words.

### 3. Subword Tokenization (The Gold Standard)
- Keeps common words whole (e.g. `"the"`, `"cat"`, `"house"`).
- Splits rare or complex words into smaller meaningful chunks:
  - `"unbreakable"` $\implies$ `["un", "break", "able"]`
  - `"smartest"` $\implies$ `["smart", "est"]`
- **Why it wins:** Small dictionary size (~30,000 to 100,000 tokens), zero unknown words, and keeps meaningful word roots together!

---

## How Byte-Pair Encoding (BPE) Works

**Byte-Pair Encoding (BPE)** is the subword algorithm used by models like GPT-4 and LLaMA.

### The BPE Recipe in 3 Steps:
1. **Start with characters:** Begin by breaking all training words into individual characters.
2. **Count pairs:** Count which pair of characters appears next to each other most frequently across the text.
3. **Merge the winner:** Combine that winning pair into a single new token.
4. **Repeat:** Keep merging the most frequent pairs until your vocabulary reaches your desired size (e.g. 50,000 tokens).

### Quick Example:
Suppose our text has: `"low"`, `"lower"`, `"newest"`, `"widest"`.
- We see `"e"` followed by `"s"` and `"t"` constantly (`"est"`).
- BPE merges `e + s` $\implies$ `es`, and `es + t` $\implies$ `est`.
- Now, whenever the model encounters any new word ending in `"est"` (like `"brightest"`), it instantly understands it as `"bright"` + `"est"`!

---

## Other Notable Subword Tokenizers

While BPE is used by GPT and LLaMA, two other algorithms are widely used:
- **WordPiece (Used by BERT):** Similar to BPE, but instead of picking the most frequent pair, it picks the pair that maximizes the likelihood of the training data (favors pairs that give the most statistical information).
- **SentencePiece (Used by T5 and LLaMA):** Treats the input as a raw byte stream including spaces (often marked with an underscore `_`). It does not require language-specific pre-splitting rules, making it ideal for languages without spaces (like Chinese or Japanese).

---

## Trying Tokenizers in Python (Hugging Face)

```python
from transformers import AutoTokenizer

# Load the tokenizer used by GPT-2
tokenizer = AutoTokenizer.from_pretrained("gpt2")

# Let's tokenize a sentence
text = "Tokenization is unbelievably fascinating!"
tokens = tokenizer.tokenize(text)
token_ids = tokenizer.encode(text)

print("Original Text:", text)
print("Subword Tokens:", tokens)
print("Token IDs (Numbers):", token_ids)

# Convert numbers back to text
decoded_text = tokenizer.decode(token_ids)
print("Decoded back:", decoded_text)
```

---

## Key Takeaways for Beginners

- **Tokenization** is the bridge between human text and computer numbers.
- **Subword tokenization** (like BPE and WordPiece) is the modern standard used by all LLMs.
- It breaks common words into full tokens and rare words into subwords (`"un"`, `"stopp"`, `"able"`), so the model never encounters an "unknown word".
- 1 token is roughly equivalent to 4 characters or about 0.75 words in English.
