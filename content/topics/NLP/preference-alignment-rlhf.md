# Preference Alignment (RLHF)

**PREREQUISITE TOPICS:** GPT Architecture  
**LEARNING OUTCOMES:** Understand why raw pre-trained LLMs need alignment, how Reinforcement Learning from Human Feedback (RLHF) works, what a Reward Model is, and how Direct Preference Optimization (DPO) simplifies the process.

---

## Why Do Pre-Trained LLMs Need Alignment?

When an LLM finishes its initial pre-training, it has read billions of web pages and knows how to predict the next token. But it has three major problems:
1. **It is not an assistant:** If you prompt it *"How do I bake a cake?"*, it might just complete the sentence with *"How do I bake cookies? How do I bake bread?"* (like a search engine or forum list) instead of giving you a helpful recipe!
2. **It can be toxic or dangerous:** The internet contains hate speech, dangerous instructions, and scams. A raw model will happily repeat them.
3. **It can hallucinate:** It makes up believable-sounding falsehoods with high confidence.

**Preference Alignment** is the process of shaping the model's behavior so that it is **Helpful, Honest, and Harmless (The 3 Hs)**.

---

## The 3 Stages of Training a Modern Chatbot

1. **Pre-Training (Knowledge):** Model reads the internet to learn language, grammar, and facts. (Costs millions of dollars).
2. **Supervised Fine-Tuning (SFT / Instruction Tuning):** Model is trained on thousands of high-quality human demonstration dialogues (*"User: Help me write an email" $\implies$ "Assistant: Here is a draft..."*).
3. **Preference Alignment (RLHF / DPO):** Humans teach the model which style of response is preferred and which behaviors are unacceptable.

---

## How RLHF Works (Human in the Loop)

RLHF stands for **Reinforcement Learning from Human Feedback**. It works in three steps:

### Step 1: Collect Human Preferences
The model generates two different responses (Response A and Response B) to the same user prompt.
A human reviewer reviews them and clicks which one is better:
- *Response A:* Polite, clear, accurate $\implies$ **Winner ($y_w$)**
- *Response B:* Rude, rambling, or hallucinated $\implies$ **Loser ($y_l$)**

### Step 2: Train a Reward Model (The AI Judge)
We train a separate neural network called a **Reward Model**.
Its only job is to look at a prompt and a response, and output a score (e.g. $+5$ for helpful, $-5$ for harmful). It learns to mimic human preferences.

### Step 3: Optimize the LLM (PPO Algorithm)
The LLM generates responses, the Reward Model scores them, and an optimization algorithm (PPO) tweaks the LLM's weights so it generates higher-scoring responses in the future!

---

## Direct Preference Optimization (DPO): The Modern Shortcut

While RLHF with PPO works well, training a separate Reward Model and running reinforcement learning is notoriously unstable and crash-prone.

In 2023, Stanford researchers introduced **DPO (Direct Preference Optimization)**:
- DPO proved that you can optimize the LLM on human preferences **directly using standard cross-entropy loss**, with **no separate reward model and no reinforcement learning needed**!
- Today, most open-source models (like LLaMA-3 and Mistral) use DPO or similar direct alignment methods.

---

## Python Code Example: Formatting Preference Data for DPO

```python
# Sample DPO dataset format used by Hugging Face TRL (Transformer Reinforcement Learning)
dpo_training_sample = {
    "prompt": "Explain gravity in one sentence.",
    
    # Chosen response (Clear, accurate, helpful)
    "chosen": "Gravity is the invisible force that pulls objects toward one another, keeping planets in orbit and objects on the ground.",
    
    # Rejected response (Vague or low effort)
    "rejected": "Gravity is stuff that falls down when you drop it from your hand."
}

print("DPO Training Pair:")
print("Prompt:  ", dpo_training_sample["prompt"])
print("Chosen:  ", dpo_training_sample["chosen"])
print("Rejected:", dpo_training_sample["rejected"])
```

---

## Key Takeaways for Beginners

- Pre-trained models only predict the next word; **alignment** teaches them to behave like helpful, safe assistants.
- The gold standards of alignment are **Helpful, Honest, and Harmless**.
- **RLHF** uses human preference comparisons to train a Reward Model and tune the LLM.
- **DPO** is the modern, simpler standard that trains directly on pairs of good vs. bad responses without complex RL.
