# RAG Systems

**PREREQUISITE TOPICS:** Intro to GenAI, Tokenization Methods  
**LEARNING OUTCOMES:** Understand what Retrieval-Augmented Generation (RAG) is, why it solves LLM limitations, how vector embeddings and vector databases work, and how the RAG pipeline operates from end to end.

---

## Why Do We Need RAG?

While large language models (like ChatGPT) are incredibly smart, they have two major weaknesses:
1. **Knowledge Cutoff:** An LLM only knows information up to the day it finished training. It knows nothing about today's news or recent events.
2. **No Access to Private Data:** An LLM has never read your company's internal HR policies, confidential customer tickets, or proprietary codebases.

### The Open-Book Exam Analogy:
- **Using a standard LLM:** Like a student taking a closed-book history exam from memory alone. They might forget details or make up plausible-sounding dates.
- **Using RAG:** Like giving the student an **open-book exam with a reference library**! Before answering, the student flips open the exact textbook page, reads the paragraph, and writes an accurate, factual answer with citations.

---

## How RAG Works: The 4 Steps

**RAG** stands for **R**etrieval-**A**ugmented **G**eneration:

```
[ User Question ] 
       │
       ▼
1. RETRIEVE: Search private database for relevant document chunks
       │
       ▼
2. AUGMENT: Stuff the user question + retrieved chunks into the prompt
       │
       ▼
3. GENERATE: LLM reads the context and generates an accurate answer!
```

Let's break down each step:

### Step 1: Chunking & Embedding
- You take your long PDF or document and slice it into small readable paragraphs (chunks of ~300 to 500 words).
- You run each chunk through an **Embedding Model**, which converts each paragraph into a list of numbers (a vector) that captures its semantic meaning.

### Step 2: Vector Database Storage
- The chunk vectors are stored in a specialized **Vector Database** (like Chroma, Pinecone, FAISS, or Weaviate).

### Step 3: Semantic Search
- When a user asks a question (*"How do I apply for parental leave?"*), you embed their question into a vector.
- The vector database finds the top 3 or 4 chunks whose vectors are closest in meaning to the question (using cosine similarity).

### Step 4: Generation with Context
- You send both the user question and the retrieved chunks to the LLM:
  > *"Context: [Page 14 of HR Handbook: Parental leave requires 30 days notice...]*  
  > *Question: How do I apply for parental leave?*  
  > *Answer based strictly on the context above."*
- The LLM writes a 100% accurate, factual answer based directly on your private document!

---

## What is a Vector Embedding?

An **embedding** turns words and sentences into coordinates in a multi-dimensional space where **concepts with similar meanings are close together**:
- The vector for *"puppy"* is very close to *"dog"*.
- The vector for *"king" - "man" + "woman"* lands near *"queen"*.
- Even if your search query uses different words than the document (*"automobile upkeep"* vs. *"car maintenance"*), embeddings recognize they mean the exact same thing!

---

## Minimal RAG Example in Python

```python
# A simple 10-line demonstration of semantic search
import numpy as np

# Suppose we have 3 document chunks
documents = [
    "Company policy: employees get 20 days of paid vacation per year.",
    "Our offices are open from 9 AM to 5 PM Monday through Friday.",
    "Health insurance benefits begin on the first day of employment."
]

# In real life, an embedding model turns these into vectors
# When a user asks: "How much time off do I get?"
# The retriever selects Chunk 1 as the closest semantic match!
retrieved_chunk = documents[0]

# Now we craft the prompt for the LLM:
prompt = f"""Use the following document to answer the question.
Document: {retrieved_chunk}
Question: How many vacation days do I get?
Answer:"""

print("Generated Augmented Prompt:\n")
print(prompt)
```

---

## Key Takeaways for Beginners

- **RAG** connects an LLM to your own private or up-to-date documents.
- It acts like an **open-book exam**, eliminating hallucinations and providing source citations.
- **Embeddings** convert text into mathematical coordinates based on meaning.
- **Vector databases** store and rapidly search embeddings to retrieve the most relevant paragraphs.
