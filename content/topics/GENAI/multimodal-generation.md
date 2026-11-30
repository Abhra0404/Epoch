# Multimodal Generation

**PREREQUISITE TOPICS:** Intro to GenAI, CNN Architectures  
**LEARNING OUTCOMES:** Understand what multimodal AI is, how models process text, images, and audio together, how Vision-Language Models (VLMs) work, and how CLIP aligns images with words.

---

## What is Multimodal AI?

For years, AI models were specialists in just one sense:
- NLP models could only read text.
- Computer vision models could only analyze images.
- Speech models could only process audio.

Humans don't experience the world that way. When you watch a movie or talk to a friend, you see, hear, and read all at the same time.

**Multimodal AI** refers to models that can understand, connect, and generate information across multiple modes—such as **text, images, audio, and video**—in a single unified system (e.g., GPT-4o, Google Gemini, Claude 3.5 Sonnet).

---

## 1. Vision-Language Models (VLMs)

A **Vision-Language Model (VLM)** is an LLM with "eyes":
- You can upload a photo of your refrigerator and ask: *"What can I cook with these ingredients?"*
- You can upload a screenshot of an error in your code and ask: *"How do I fix this bug?"*
- You can upload a chart or graph and ask: *"What were the Q3 sales trends?"*

### How does the model "see"?
1. A **Vision Encoder** (like a Vision Transformer or CNN) chops the image into a grid of small visual patches.
2. It turns those visual patches into numerical vectors (tokens).
3. The LLM treats these image tokens just like regular words in a sentence!

---

## 2. CLIP: The Bridge Connecting Images and Words

Developed by OpenAI, **CLIP** (Contrastive Language-Image Pre-Training) taught computers how images and text relate.

### How CLIP was Trained:
- OpenAI collected 400 million images from the internet with their captions.
- It trained two neural networks simultaneously: an **Image Encoder** and a **Text Encoder**.
- It pulled matching image-caption pairs close together in vector space, while pushing mismatched pairs far apart.
- As a result, the vector for a photo of a dog lands in the exact same spot as the text vector for *"a cute golden retriever puppy"*.

CLIP is the vision backbone behind image generators like **DALL-E** and **Stable Diffusion**!

---

## Python Code Example: Analyzing an Image with a Multimodal LLM

```python
from openai import OpenAI

# Initialize client
client = OpenAI()

# Passing an image URL to a multimodal model
response = client.chat.completions.create(
    model="gpt-4o-mini",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "Describe what is unusual about this photo and explain why it is funny."},
                {
                    "type": "image_url",
                    "image_url": {"url": "https://example.com/funny_dog.jpg"}
                }
            ]
        }
    ]
)

print(response.choices[0].message.content)
```

---

## Key Takeaways for Beginners

- **Multimodal AI** works across text, images, audio, and video simultaneously.
- **Vision-Language Models (VLMs)** convert image patches into visual tokens that LLMs can read like words.
- **CLIP** maps pictures and text descriptions into the same mathematical space.
- Multimodal models power modern visual assistants, image search, document analysis, and creative generation.
