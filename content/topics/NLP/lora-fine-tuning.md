# LoRA Fine-Tuning

**PREREQUISITE TOPICS:** GPT Architecture, Neural Network Fundamentals  
**LEARNING OUTCOMES:** Understand why fine-tuning large models is difficult, what Parameter-Efficient Fine-Tuning (PEFT) is, how Low-Rank Adaptation (LoRA) works, and why it saves massive GPU memory.

---

## The Problem: Modern LLMs are Huge!

Suppose you want to fine-tune a model like LLaMA-3 (8 Billion parameters) or LLaMA-70B to answer questions about your company's internal medical documents.

### Full Fine-Tuning is Extremely Expensive:
- Updating all 70 billion parameters requires storing gradients and optimizer states for every single weight.
- You would need multiple \$30,000 enterprise GPUs just to train a single model!
- Saving each fine-tuned checkpoint takes up 140+ Gigabytes on your hard drive.

Is there a way to teach a model a new skill without modifying all billions of parameters?
**Yes! That is what LoRA does.**

---

## What is LoRA? (Low-Rank Adaptation)

**LoRA** is the most popular **Parameter-Efficient Fine-Tuning (PEFT)** technique.

### The Sticky Note Analogy:
Imagine you have an expensive 1,000-page medical encyclopedia (the pre-trained model):
- **Full fine-tuning:** Erasing and rewriting thousands of sentences directly in the book. Risky, slow, and ruins the original book.
- **LoRA fine-tuning:** Leaving the encyclopedia completely **frozen** (untouched), and adding tiny, lightweight **sticky notes** in the margins with your custom domain notes!

During training:
1. We **freeze** 100% of the original model weights ($W$).
2. We add tiny, low-rank adapter matrices ($A$ and $B$) alongside the frozen weights.
3. We **only train the tiny adapter weights**!

$$\text{New Output} = W_{\text{frozen}} \cdot x + (B \cdot A) \cdot x$$

---

## How Matrix Factorization Saves Space (The Rank $r$)

Suppose a weight layer has size $4096 \times 4096 \approx 16.7\text{ million parameters}$.

Instead of training a whole new $4096 \times 4096$ matrix, LoRA splits it into two skinny matrices:
- Matrix $A$: size $4096 \times r$
- Matrix $B$: size $r \times 4096$

If we choose rank $r = 8$:
- Total parameters in $A$ and $B$: $(4096 \times 8) + (8 \times 4096) \approx 65,000\text{ parameters}$.
- That is a **99.6% reduction in parameters**!
- You can fine-tune the model on a single consumer GPU, and the resulting adapter file is tiny (just a few megabytes!).

---

## What is QLoRA? (Quantized LoRA)

**QLoRA** takes LoRA one step further:
- It compresses the frozen base model weights down to **4-bit precision** (cutting memory by 75%).
- It allows you to fine-tune a massive 70-billion-parameter model on a single hobbyist GPU!

---

## Using LoRA in Python (Hugging Face PEFT)

```python
from peft import LoraConfig, get_peft_model
from transformers import AutoModelForCausalLM

# 1. Load a pre-trained base model
model = AutoModelForCausalLM.from_pretrained("gpt2")

# 2. Define LoRA configuration
lora_config = LoraConfig(
    r=8,                     # rank: width of the skinny matrices
    lora_alpha=32,           # scaling factor
    target_modules=["c_attn"], # which attention matrices to adapt
    lora_dropout=0.05,
    bias="none"
)

# 3. Wrap model with LoRA adapters
peft_model = get_peft_model(model, lora_config)

# 4. Check how many parameters we are actually training!
peft_model.print_trainable_parameters()
# Output: trainable params: ~294,912 || all params: 124,734,720 || trainable%: ~0.24%
```

---

## Key Takeaways for Beginners

- **Full fine-tuning** is too expensive and memory-heavy for massive LLMs.
- **LoRA** keeps the original base model frozen and only trains tiny adapter matrices.
- Reduces trainable parameters by **over 99%**, allowing fine-tuning on consumer hardware.
- The resulting adapter checkpoint is tiny (a few MBs) and can be easily swapped or shared.
