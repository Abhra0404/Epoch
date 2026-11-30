# Diffusion Models for Vision

**PREREQUISITE TOPICS:** Intro to GenAI, Convolutional Neural Networks  
**LEARNING OUTCOMES:** Understand how diffusion models create images from noise, the forward and reverse diffusion processes, how U-Net acts as a denoiser, and how Latent Diffusion (Stable Diffusion) generates photorealistic art from text prompts.

---

## What are Diffusion Models?

If you have ever used **Midjourney**, **Stable Diffusion**, or **DALL-E 3** to generate photorealistic art or photos from a text description, you have interacted with a **Diffusion Model**.

Earlier image generation models (like GANs) tried to create an entire image in one single instant. This often caused artifacts, distorted faces, and training instability.

Diffusion models took a completely different, nature-inspired approach:
> **They learn how to create images by learning how to remove noise!**

---

## The Two Steps: Forward & Reverse Process

### 1. The Forward Process (Adding Noise - The Destruction Phase)
- Take a clear, high-resolution photo of a cat.
- Add a tiny amount of random grain (Gaussian noise) at Step 1.
- Add a bit more noise at Step 2... Step 100... Step 1000.
- By Step 1000, the cat photo is **100% pure static television noise**—all original information is completely erased!
- *Note:* This step requires no AI; it is simple math.

### 2. The Reverse Process (Denoising - The Creation Phase)
- Now, train a neural network (typically a **U-Net**) to do the reverse!
- You show the network a noisy image at Step $t$ and ask: *"What noise was added? Can you subtract a tiny fraction of it?"*
- The network predicts the noise, subtracts it, and produces a slightly cleaner image at Step $t-1$.
- Repeat this 50 times starting from pure random noise:
$$\text{Pure Static Noise} \implies \text{Faint outlines} \implies \text{Shapes & Fur} \implies \text{Photorealistic Cat!}$$

---

## The Sculptor Analogy

Think of a master sculptor looking at an uncut block of rough marble:
1. The block of marble is pure random noise.
2. With each careful tap of the chisel (denoising step), unwanted rock is chipped away.
3. After 50 careful taps, a breathtaking statue of a person emerges from what used to be a shapeless rock!

---

## Conditioning: Directing the Image with Text Prompts

How does the model know to sculpt a *Cat* instead of a *Sports Car*? Through **Conditioning**:

1. You type a prompt: *"An astronaut riding a horse on Mars, photorealistic, 4k"*.
2. A text encoder (like **CLIP**) turns your words into text embedding vectors.
3. These text vectors are injected into the U-Net denoiser using **Cross-Attention** layers at every single denoising step.
4. The text steers the noise removal: *"Remove noise in a way that looks like an astronaut suit and red Mars sand!"*

---

## Latent Diffusion: Why Stable Diffusion is So Fast

Generating a $1024 \times 1024$ image pixel-by-pixel across 50 steps requires millions of heavy calculations, requiring supercomputers.

**The Latent Diffusion Breakthrough:**
Instead of operating on raw pixels in image space, **Stable Diffusion** compresses the image into a compact **Latent Space** using an Autoencoder (VAE):
- A $512 \times 512$ pixel image is compressed into a tiny $64 \times 64$ latent representation (64x less data!).
- The diffusion denoising happens inside this tiny latent space.
- Once finished, the VAE Decoder blows the clean latent representation back up into a full-resolution $512 \times 512$ image!
- This is why Stable Diffusion can run on everyday consumer laptops and gaming GPUs!

---

## Python Example: Generating an Image with Diffusers

```python
from diffusers import StableDiffusionPipeline
import torch

# 1. Load pre-trained Stable Diffusion pipeline
pipe = StableDiffusionPipeline.from_pretrained(
    "runwayml/stable-diffusion-v1-5", 
    torch_dtype=torch.float16
)
# Move to GPU if available
pipe = pipe.to("cuda" if torch.cuda.is_available() else "cpu")

# 2. Write your prompt
prompt = "A cute fluffy baby panda wearing sunglasses, digital art, vibrant"

# 3. Generate image! (Runs 50 denoising steps in latent space)
image = pipe(prompt, num_inference_steps=50).images[0]

# 4. Save to disk
image.save("baby_panda.png")
print("Image generated and saved as baby_panda.png!")
```

---

## Key Takeaways for Beginners

- **Diffusion models** generate images by gradually removing noise step-by-step from pure static.
- A **U-Net** acts as the denoiser, predicting and subtracting noise at each step.
- Text prompts steer the generation through **CLIP cross-attention**.
- **Latent Diffusion (Stable Diffusion)** runs the denoising process in a compressed latent space, making photorealistic generation fast and accessible on consumer hardware.
