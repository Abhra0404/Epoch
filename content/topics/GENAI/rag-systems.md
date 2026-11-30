# Retrieval-Augmented Generation (RAG)

**PREREQUISITE TOPICS:** Intro to GenAI, Tokenization Methods, Self-Attention Mechanism, Vector Embeddings  
**LEARNING OUTCOMES:** Understand the theoretical motivation for RAG versus fine-tuning, design document ingestion and chunking pipelines, evaluate vector embeddings and similarity metrics, implement dense and hybrid retrieval with Cross-Encoder re-ranking, apply query transformation techniques (HyDE, Multi-Query), and benchmark RAG pipelines using the RAG Triad.

---

## Motivation: Parametric vs. Non-Parametric Memory

Large Language Models (LLMs) encode knowledge within their neural network weights (**parametric memory**). While parametric memory excels at abstract reasoning, language fluency, and pattern synthesis, it exhibits severe operational limitations:
1. **Static Knowledge Cutoff:** Models cannot access information created after their training window.
2. **Hallucination on Long-Tail Knowledge:** Specific facts (e.g., internal company policies, niche API specifications, recent legal statutes) are stored lossily, leading to fabricated answers.
3. **Lack of Provenance:** Parametric responses cannot natively cite specific source documents or page numbers.
4. **Prohibitive Retraining Costs:** Fine-tuning a 70B parameter model to update facts daily or weekly is economically and computationally infeasible.

**Retrieval-Augmented Generation (RAG)** (Lewis et al., 2020) couples the LLM's parametric reasoning capabilities with an external, dynamic, queryable knowledge store (**non-parametric memory**). 

```
                                     +-----------------------+
                                     |  External Knowledge   |
                                     | (Vector DB / Docs)    |
                                     +-----------+-----------+
                                                 |
                                                 | Relevant Chunks
                                                 v
User Query ----> [ Retrieval System ] ----> [ Context Assembler ] ----> [ LLM ] ----> Grounded Answer
```

Rather than expecting the LLM to memorize every enterprise document, the system retrieves the most relevant text passages for a given query and injects them directly into the LLM's context window as reference material.

---

## The RAG Architecture: Ingestion & Query Pipelines

A production RAG system operates across two decoupled lifecycles:

```
[ OFFLINE INGESTION PIPELINE ]
Raw Documents (PDF, HTML, MD)
      |
      v
[ Document Parsers / Cleaners ]
      |
      v
[ Chunking Strategy ] (Fixed / Recursive / Semantic)
      |
      v
[ Embedding Model ] (Dense 768 / 1536 dim vectors)
      |
      v
[ Vector Database ] (Index: HNSW / IVF)

---------------------------------------------------------------------------------

[ ONLINE QUERY PIPELINE ]
User Query
      |
      v
[ Query Transformation ] (HyDE / Multi-Query)
      |
      v
[ Hybrid Retrieval ] (Dense Vector + BM25 Sparse Keyword)
      |
      v
[ Re-Ranking ] (Cross-Encoder Scoring Top-K)
      |
      v
[ Context Assembly & Prompt Formatting ]
      |
      v
[ LLM Generation with Citations ]
```

---

## Chunking Strategies

Raw documents cannot be embedded in their entirety due to embedding model token limits (typically $512$ or $8192$ tokens) and the **needle-in-a-haystack** problem, where embedding overly large texts dilutes specific factual signals.

### 1. Fixed-Size Chunking with Overlap
Splits text into chunks of $N$ characters or tokens, with an overlap of $M$ tokens:
- **Example:** Chunk size $= 500$ tokens, Overlap $= 50$ tokens.
- **Purpose of Overlap:** Ensures that sentences and semantic entities spanning chunk boundaries are not arbitrarily severed, preserving semantic continuity.
- **Drawback:** Often slices across logical boundaries (tables, code blocks, paragraphs).

### 2. Recursive Character Text Splitting
The industry standard heuristic chunking method (e.g., LangChain's `RecursiveCharacterTextSplitter`). It attempts to split on a prioritized hierarchy of natural language separators:
1. Double newlines (`\n\n` — Paragraphs)
2. Single newlines (`\n` — Sentences/Lines)
3. Spaces (` ` — Words)
4. Characters (last resort)

It preserves the largest coherent paragraphs and structural blocks under the designated character limit.

### 3. Semantic Chunking
Analyzes the cosine distance between the embeddings of adjacent sentences:
1. Embed sentence $s_i$ and sentence $s_{i+1}$.
2. If the distance $\text{dist}(s_i, s_{i+1})$ exceeds a dynamic statistical threshold (e.g., $95^{\text{th}}$ percentile of distances in the document), a chunk boundary is placed.
3. Groups semantically homogeneous thoughts together regardless of arbitrary character counts.

---

## Vector Embeddings & Vector Databases

### 1. Dense Semantic Embeddings
Embedding models (such as `text-embedding-3-small`, BGE, E5) map variable-length text chunks into fixed-dimensional vectors $\mathbf{v} \in \mathbb{R}^d$ ($d \in [384, 3072]$). 
Semantically similar texts map to vectors with high directional alignment.

#### Similarity Metrics:
- **Cosine Similarity:** Measures the cosine of the angle between two vectors, normalized for length:
  $$\text{Cosine}(\mathbf{u}, \mathbf{v}) = \frac{\mathbf{u} \cdot \mathbf{v}}{\|\mathbf{u}\|_2 \|\mathbf{v}\|_2} = \frac{\sum_{i=1}^d u_i v_i}{\sqrt{\sum_{i=1}^d u_i^2} \sqrt{\sum_{i=1}^d v_i^2}} \in [-1, 1]$$
- **Dot Product:** If embeddings are $L_2$-normalized ($\|\mathbf{u}\|_2 = 1$), dot product equals cosine similarity and avoids division:
  $$\text{Sim}(\mathbf{u}, \mathbf{v}) = \mathbf{u} \cdot \mathbf{v}$$
- **Euclidean (L2) Distance:** Measures straight-line distance in space ($d(\mathbf{u}, \mathbf{v}) = \|\mathbf{u} - \mathbf{v}\|_2$).

### 2. Vector Indexing Algorithms
Exact nearest-neighbor search ($\mathcal{O}(N \cdot d)$ brute-force comparison) does not scale to millions of chunks. Modern Vector Databases (Pinecone, Qdrant, Chroma, Weaviate, Milvus, pgvector) use **Approximate Nearest Neighbor (ANN)** indexing:

- **HNSW (Hierarchical Navigable Small World):** Constructs a multi-layer graph where upper layers have long-range skip edges for fast global navigation, and lower layers have dense local connections for precise search. Delivers sub-millisecond retrieval with high recall.
- **IVF (Inverted File Index):** Partitions vector space into Voronoi cells via $k$-means clustering. At query time, only vectors inside the nearest centroid clusters are inspected.

---

## Advanced Retrieval: Hybrid Search & Re-Ranking

Relying solely on dense vector search causes distinct failure modes:
- Dense embeddings often miss **exact keyword matches** (e.g., product SKUs like `SN-9821-X`, error codes `ERR_404_TIMEOUT`, or uncommon proper names).

### 1. Hybrid Search (Dense + Sparse)
Combines dense semantic retrieval with sparse keyword retrieval (**BM25**):
- **BM25 (Best Matching 25):** Term-frequency / inverse-document-frequency ranking algorithm that rewards exact keyword matches.
- **Dense Vector Search:** Captures semantic meaning, synonyms, and conceptual intent.

#### Fusion via Reciprocal Rank Fusion (RRF):
To combine rank scores without calibrating incompatible raw score scales:

$$\text{RRF\_Score}(d) = \sum_{m \in \{\text{Dense}, \text{Sparse}\}} \frac{1}{k + \text{Rank}_m(d)}$$

where $k \approx 60$ is a smoothing constant. Documents appearing near the top in both retrieval modalities receive the highest combined priority.

---

### 2. Cross-Encoder Re-Ranking

Standard vector search uses a **Bi-Encoder** architecture: queries and documents are embedded into vectors independently ($\mathbf{u} = \text{Embed}(q)$, $\mathbf{v} = \text{Embed}(d)$) so that documents can be pre-indexed. However, this prevents all token-to-token cross-attention between query and document.

A **Cross-Encoder Re-Ranker** (e.g., Cohere Rerank, BGE-Reranker) consumes the concatenated pair `[CLS] Query [SEP] Document [SEP]` simultaneously through full bidirectional Transformer attention:

```
Bi-Encoder (Fast, Approximate):
Query  ---> [ Encoder ] ---> vector \
                                     (Dot Product) ---> Top 50 Chunks
Doc_i  ---> [ Encoder ] ---> vector /

Cross-Encoder (Deep, Exact):
[ Query + Chunk_1 ] ---> [ Full Cross-Attention ] ---> Relevance Score \
[ Query + Chunk_2 ] ---> [ Full Cross-Attention ] ---> Relevance Score  +-> Top 5 Chunks
```

- **Production Pipeline:** Use fast Bi-Encoder retrieval to pull the Top-$50$ candidate chunks from the Vector DB, then apply a Cross-Encoder Re-Ranker to select the Top-$5$ highest-scoring chunks to pass to the LLM.

---

## Query Transformation Techniques

Real-world user queries are frequently poorly formulated, ambiguous, or multi-faceted. Query transformation rewrites the input prior to retrieval:

### 1. HyDE (Hypothetical Document Embeddings; Gao et al., 2022)
1. Pass the user query to an LLM: *"Write a hypothetical, plausible paragraph that answers this question."*
2. Embed the **generated hypothetical answer** rather than the raw query.
3. The embedding of a full descriptive answer is closer in vector space to real document chunks than a brief 5-word question.

### 2. Multi-Query Expansion
An LLM generates 3-5 alternative phrasings and perspectives of the user query. The system runs parallel retrievers across all variations and deduplicates the merged result set, ensuring comprehensive coverage.

### 3. Sub-Question Decomposition
Complex multi-hop questions (*"Compare the revenue growth of Apple and Microsoft in Q3 2024"*) are split by an LLM into discrete single-hop sub-queries:
- Sub-query 1: *"Apple revenue Q3 2024"*
- Sub-query 2: *"Microsoft revenue Q3 2024"*
Each sub-query executes independently, and the aggregated contexts are assembled for the final synthesis.

---

## Evaluation: The RAG Triad

Evaluating RAG requires decomposing performance into retrieval quality and generation quality. The **RAG Triad** (formalized by TruLens and Ragas) defines three core metrics:

```
                      +-------------------+
                      |    User Query     |
                      +---------+---------+
                               / \
            Context Relevance /   \ Answer Relevance
                             /     \
                            v       v
             +-----------------+  Groundedness  +------------------+
             |    Retrieved    | -------------> |    Generated     |
             |     Context     | (Faithfulness) |      Answer      |
             +-----------------+                +------------------+
```

1. **Context Relevance:** Evaluates whether the retrieved chunks are relevant to the user's question without containing excessive distracting noise.
2. **Groundedness (Faithfulness):** Evaluates whether every claim in the generated answer can be mathematically traced back to the retrieved context (detecting hallucinations).
   $$\text{Faithfulness} = \frac{\text{Number of claims in answer supported by context}}{\text{Total number of claims in answer}}$$
3. **Answer Relevance:** Evaluates whether the final response directly addresses the user's original query without digressing into irrelevant topics.
