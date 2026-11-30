# Vision Transformers (ViT)

**PREREQUISITE TOPICS:** Transformer Architecture, Self-Attention Mechanism, Convolutional Neural Networks  
**LEARNING OUTCOMES:** Understand why Transformers were adapted for computer vision, how images are split into patches like words in a sentence, how Vision Transformers (ViT) process visual tokens, and the tradeoffs between CNNs and ViTs.

---

## The Vision Revolution: Can Transformers See?

From 2012 to 2020, CNNs completely dominated computer vision. Meanwhile, in NLP, the Transformer architecture took over language modeling (BERT, GPT).

This inspired researchers at Google in 2020 to ask an ambitious question:
> *"Why use CNNs at all? Can a pure Transformer read an image directly without any convolutions?"*

Their answer was the groundbreaking paper: **"An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale"** (introducing the **Vision Transformer / ViT**).

---

## The Big Idea: Slicing Images into "Words"

Transformers were built for sentences (sequences of words). But an image is a 2D grid of pixels. How can a Transformer read an image?

**ViT's Solution: The Patch Cutter**
1. Take an image (e.g. $224 \times 224$ pixels).
2. Cut the image into a grid of small square patches (typically **$16 \times 16$ pixels** each).
3. For a $224 \times 224$ image, this creates:
$$\frac{224}{16} \times \frac{224}{16} = 14 \times 14 = \mathbf{196\text{ patches}}$$
4. Treat each $16 \times 16$ image patch **exactly like a word in a sentence**!

```
[ Full Photo of a Dog ]
         │ (Cut into 16x16 grid)
         ▼
[ Patch 1: Ear ]  [ Patch 2: Eye ]  [ Patch 3: Nose ] ... [ Patch 196: Tail ]
         │ (Flatten & Project to Vectors)
         ▼
[ Visual Token 1, Visual Token 2, Visual Token 3 ... Visual Token 196 ]
         │
         ▼
    Standard Transformer Encoder (Self-Attention across all patches!)
```

---

## The 4 Steps of Vision Transformer (ViT)

1. **Patch Extraction & Linear Projection:** Each $16 \times 16 \times 3 = 768$ pixel patch is flattened into a 1D vector and multiplied by a matrix to create a visual embedding token.
2. **Prepend `[CLS]` Token:** Just like BERT, a special learnable token called `[CLS]` (Classification) is added at the beginning. Its final output vector will predict the image class (e.g. Dog, Cat).
3. **Add Positional Encodings:** Because self-attention doesn't know where patches are located, we add a positional number to each patch so the model knows which patch is top-left, center, or bottom-right.
4. **Standard Transformer Encoder:** The sequence of patch tokens passes through standard Multi-Head Self-Attention layers.

---

## CNN vs. Vision Transformer (ViT): Which is Better?

| Feature | Convolutional Network (CNN) | Vision Transformer (ViT) |
| :--- | :--- | :--- |
| **How it looks** | Local window (3x3 pixels at a time) | **Global view** (all patches attend to all patches simultaneously) |
| **Inductive Bias** | Assumes nearby pixels are related | Assumes nothing; learns relationships purely from data |
| **Small Datasets** | **Wins!** Great on small data | Struggles (tends to overfit without enough data) |
| **Massive Datasets** | Plateaus in accuracy | **Wins!** Scales higher and higher with more data |

---

## Vision Transformer in Python (Hugging Face)

```python
from transformers import ViTImageProcessor, ViTForImageClassification
import torch

# 1. Load pre-trained Vision Transformer (trained on ImageNet)
processor = ViTImageProcessor.from_pretrained('google/vit-base-patch16-224')
model = ViTForImageClassification.from_pretrained('google/vit-base-patch16-224')

# 2. Simulate a dummy 224x224 RGB image
dummy_image = torch.randn(3, 224, 224)

# 3. Model cuts image into 196 patches (16x16 each) and runs self-attention
inputs = processor(images=dummy_image, return_tensors="pt")
outputs = model(**inputs)

# 4. Predict class index
predicted_class_idx = outputs.logits.argmax(-1).item()
print("Predicted ImageNet Class Index:", predicted_class_idx)
```

---

## Key Takeaways for Beginners

- **Vision Transformers (ViT)** process images without convolution filters.
- An image is sliced into a sequence of small **$16 \times 16$ patches**, which are treated like words.
- **Self-attention** allows patches far apart (e.g. top-left and bottom-right) to communicate directly from layer 1.
- ViT outperforms CNNs when trained on massive web datasets, powering modern visual models like CLIP and multimodal LLMs.
