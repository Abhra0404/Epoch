# Intro to GenAI

**PREREQUISITE TOPICS:** Transformer Architecture, GPT Architecture, Loss Functions, Probability & Maximum Likelihood  
**LEARNING OUTCOMES:** Distinguish discriminative from generative modeling, analyze the primary generative families (Autoregressive models, Diffusion, VAEs, GANs), evaluate decoding and sampling algorithms (Temperature, Top-k, Top-p, Min-p), map the foundation model training lifecycle (Pre-training to Alignment), and understand hallucination mechanisms and mitigation strategies.

---

## Discriminative vs. Generative Modeling

In statistical machine learning, models are fundamentally categorized into two mathematical paradigms based on how they handle probability distributions over features $\mathbf{x} \in \mathcal{X}$ and targets or labels $\mathbf{y} \in \mathcal{Y}$:

### 1. Discriminative Modeling
Discriminative models learn the **conditional probability distribution** $p(\mathbf{y} \mid \mathbf{x})$, directly mapping an input $\mathbf{x}$ to a target label or value $\mathbf{y}$:
- **Objective:** Model the decision boundary that separates classes or predicts continuous targets.
- **Examples:** Logistic Regression, Support Vector Machines (SVMs), standard convolutional image classifiers (e.g., ResNet predicting class logits), and BERT sequence classifiers.
- **Limitation:** A discriminative model cannot create new data points $\mathbf{x}$; it can only assign a probability to an existing observation $\mathbf{x}$.

### 2. Generative Modeling
Generative models capture either the **joint probability distribution** $p(\mathbf{x}, \mathbf{y})$ or the **unconditional data distribution** $p(\mathbf{x})$:
- **Objective:** Learn the underlying probability density function from which the training data was sampled, allowing the model to sample novel, synthetic instances $\tilde{\mathbf{x}} \sim p_{\boldsymbol{\theta}}(\mathbf{x})$ that resemble real-world data.
- By Bayes' rule, a generative model that captures $p(\mathbf{x}, \mathbf{y})$ can also perform classification via:
  $$p(\mathbf{y} \mid \mathbf{x}) = \frac{p(\mathbf{x}, \mathbf{y})}{p(\mathbf{x})} = \frac{p(\mathbf{x} \mid \mathbf{y}) p(\mathbf{y})}{\sum_{\mathbf{y}'} p(\mathbf{x} \mid \mathbf{y}') p(\mathbf{y}')}$$
- In modern Generative AI (GenAI), the focus centers on high-dimensional unstructured data—generating coherent natural language text, photorealistic imagery, audio waveforms, video sequences, and code.

---

## The Taxonomy of Generative Architectures

Modern generative artificial intelligence relies on four primary mathematical frameworks, each optimizing a distinct formulation of density estimation:

```
                          Generative Model Families
                                     |
    +-----------------+--------------+-----------------+------------------+
    |                 |                                |                  |
Autoregressive     Diffusion                         VAEs               GANs
Models (LLMs)      Models (Images/Video)     (Latent Variable)   (Adversarial Minimax)
p(x) = Prod p(x_t) Reverse Langevin SDE       ELBO Variational    min_G max_D V(D, G)
```

### 1. Autoregressive Sequence Models (e.g., GPT, LLaMA, Claude)
Decompose the joint probability of a sequence of tokens $\mathbf{x} = (x_1, x_2, \dots, x_T)$ into an exact product of conditional probabilities via the probabilistic chain rule:

$$p(\mathbf{x}) = \prod_{t=1}^{T} p\left(x_t \;\middle|\; x_1, x_2, \dots, x_{t-1}; \boldsymbol{\theta}\right)$$

Trained via causal language modeling (predicting the next token) on trillions of internet tokens using cross-entropy loss. They represent the current state of the art for reasoning, natural language understanding, and code generation.

### 2. Diffusion Models (e.g., Stable Diffusion, Midjourney, Sora)
Formulate data generation as the reverse process of a parameterized Markov chain:
- **Forward Process ($q$):** Gradually injects Gaussian noise into an image over $T$ discrete steps until the signal degrades into pure isotropic noise $\mathcal{N}(\mathbf{0}, \mathbf{I})$.
- **Reverse Process ($p_{\boldsymbol{\theta}}$):** A neural network (typically a U-Net or Diffusion Transformer / DiT) learns to predict and subtract the added noise at each step, progressively reconstructing high-fidelity images from pure noise.

### 3. Variational Autoencoders (VAEs)
Introduce continuous latent variables $\mathbf{z} \sim p(\mathbf{z}) = \mathcal{N}(\mathbf{0}, \mathbf{I})$. Because the marginal likelihood $p(\mathbf{x}) = \int p(\mathbf{x} \mid \mathbf{z}) p(\mathbf{z}) d\mathbf{z}$ is intractable, VAEs optimize the **Evidence Lower Bound (ELBO)** using an encoder network $q_{\boldsymbol{\phi}}(\mathbf{z} \mid \mathbf{x})$ and decoder network $p_{\boldsymbol{\theta}}(\mathbf{x} \mid \mathbf{z})$:

$$\log p(\mathbf{x}) \ge \mathbb{E}_{q_{\boldsymbol{\phi}}(\mathbf{z} \mid \mathbf{x})}\left[ \log p_{\boldsymbol{\theta}}(\mathbf{x} \mid \mathbf{z}) \right] - D_{\text{KL}}\left( q_{\boldsymbol{\phi}}(\mathbf{z} \mid \mathbf{x}) \;\middle\|\; p(\mathbf{z}) \right)$$

### 4. Generative Adversarial Networks (GANs)
Frame generation as a zero-sum game between two networks without explicit density estimation:
- A **Generator** $G(\mathbf{z})$ maps random noise $\mathbf{z}$ to synthetic samples.
- A **Discriminator** $D(\mathbf{x})$ estimates the probability that an input came from real data rather than $G$.
- Optimizes the minimax objective:
  $$\min_G \max_D V(D, G) = \mathbb{E}_{\mathbf{x} \sim p_{\text{data}}}[\log D(\mathbf{x})] + \mathbb{E}_{\mathbf{z} \sim p_{\mathbf{z}}}[\log(1 - D(G(\mathbf{z})))]$$

---

## Autoregressive Sampling & Decoding Strategies

During autoregressive inference, the model produces a vector of un-normalized logits $\mathbf{z}_t \in \mathbb{R}^{V}$ over a vocabulary of size $V$ at each generation step. How the next token is selected from these logits determines whether the output is repetitive, creative, or incoherent.

```
Logits z_t ---> [ / Temperature tau ] ---> [ Softmax ] ---> Filtering (Top-k / Top-p) ---> Sample
```

### 1. Greedy Decoding
Selects the token with the highest predicted probability:
$$x_t = \arg\max_{w \in \mathcal{V}} P(x_t = w \mid \mathbf{x}_{<t})$$
- **Properties:** Completely deterministic. Highly effective for mathematical computations, code generation, and factual retrieval.
- **Flaws:** Prone to severe repetitive loops ("the the the") and fails to explore diverse, high-quality semantic trajectories because local optima do not guarantee global sequence optimality.

### 2. Temperature Scaling ($\tau$)
Modulates the sharpness of the probability distribution by dividing logits by temperature parameter $\tau > 0$ before the Softmax operator:

$$P(x_t = i \mid \mathbf{x}_{<t}) = \frac{\exp(z_i / \tau)}{\sum_{j=1}^{V} \exp(z_j / \tau)}$$

- **$\tau \to 0$:** Collapses to greedy argmax decoding.
- **$\tau = 1.0$:** True model probability distribution.
- **$\tau > 1.0$:** Flattens the distribution, increasing the sampling probability of rare and tail tokens (higher creativity, but increased risk of hallucinations).

### 3. Top-$k$ Truncation
Restricts sampling strictly to the $k$ most probable tokens, zeroing out all tokens outside the top $k$ candidates:
- Prevents sampling from the long, pathological tail of nonsensical tokens.
- **Limitation:** Fixed $k$ does not adapt to distribution variance: when the model is confident (one dominant token), $k=50$ still includes unlikely tokens; when the model is uncertain (flat distribution), $k=50$ truncates plausible options.

### 4. Top-$p$ (Nucleus) Sampling (Holtzman et al., 2019)
Dynamically bounds the candidate pool to the smallest set of tokens whose cumulative probability exceeds a threshold $p \in (0, 1]$ (typically $p = 0.9$):

$$V^{(p)} = \left\{ w \in \mathcal{V} \;\middle|\; \sum_{w_i \in V^{(p)}} P(w_i \mid \mathbf{x}_{<t}) \ge p \right\}$$

- When the model is certain, the nucleus shrinks to $1-2$ tokens.
- When the model is uncertain, the nucleus expands automatically to dozens of candidates, maintaining high lexical diversity while filtering out tail errors.

### 5. Min-$p$ Sampling
An emerging alternative that sets a dynamic threshold relative to the top token's probability:
$$\text{Threshold} = p_{\text{base}} \times \max_{j} P(w_j)$$
Tokens with probability below this dynamic threshold are discarded. This allows the cutoff to scale directly with model confidence.

---

## Foundation Model Training Lifecycle

Developing state-of-the-art Generative AI models follows a strict four-stage maturation pipeline:

```
[ Massive Raw Internet Text ]
             |
             v
+---------------------------+
| 1. Pre-Training           |  --> Produces "Base Model" (Token Completer)
+---------------------------+
             |
             v
+---------------------------+
| 2. Supervised Fine-Tuning |  --> Produces "Instruct Model" (Answers Prompts)
+---------------------------+
             |
             v
+---------------------------+
| 3. Preference Alignment   |  --> Produces "Aligned Model" (Helpful & Safe)
|    (RLHF / DPO / ORPO)    |
+---------------------------+
             |
             v
+---------------------------+
| 4. System Deployment      |  --> Inference with RAG, Tool Use & Guardrails
+---------------------------+
```

1. **Pre-Training:**
   - **Data:** Trillions of tokens (Common Crawl, GitHub, books, scientific papers, Wikipedia).
   - **Objective:** Causal next-token prediction ($\mathcal{L}_{\text{CLM}} = -\sum \log P(x_t \mid x_{<t})$).
   - **Output:** A **Base Model** (e.g., LLaMA-3-8B-Base). It is a pure probability density estimator; given a question, it might output another related question rather than an answer.
2. **Supervised Fine-Tuning (SFT / Instruction Tuning):**
   - **Data:** Tens of thousands of curated `(system, user_prompt, assistant_response)` demonstrations written by human experts.
   - **Objective:** Trains the model to follow the conversational turn structure, answer user queries directly, and maintain consistent persona formatting.
3. **Preference Alignment (RLHF / DPO):**
   - **Data:** Pairs of model responses $(y_w, y_l)$ ranked by human or AI annotators.
   - **Objective:** Steers outputs away from toxicity, dangerous capabilities, and sycophancy while reinforcing helpful, honest behavior.
4. **In-Context Learning (Prompting & RAG):**
   - Once deployed, parameters remain frozen. The model adapts to specific downstream domains by leveraging in-context examples, retrieved external documents, and structured tool interactions.

---

## Hallucinations, Grounding & Safety Constraints

A **hallucination** occurs when a generative language model produces text that is grammatically fluent and semantically plausible, but factually false or ungrounded in external reality.

### Root Causes of Hallucinations
1. **Next-Token Probability vs. Truth:** LLMs are trained to maximize likelihood under their training distribution, not truthfulness. If a fictional or incorrect sequence is statistically common on the web, the model will generate it with high confidence.
2. **Knowledge Cutoffs & Parametric Memory Compression:** A model compresses hundreds of terabytes of text into billions of float16 weights. Factual details (dates, citations, numerical stats) are compressed lossily into statistical associations.
3. **Sycophancy:** Aligned models often agree with incorrect premises stated by the user in the prompt to maximize perceived helpfulness.

### Grounding & Mitigation Strategies
- **Retrieval-Augmented Generation (RAG):** Dynamically injects verified, up-to-date factual documents directly into the prompt context at inference time.
- **Tool Augmentation:** Equips the model with execution sandboxes, calculators, and verified web APIs to compute factual results deterministically.
- **Guardrails & Structured Decoding:** Enforces strict JSON/Pydantic schemas and deploys secondary validation models (such as NeMo Guardrails or Llama Guard) to filter ungrounded outputs before displaying them to users.
