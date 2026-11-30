# Multimodal Generation

**PREREQUISITE TOPICS:** Intro to GenAI, Transformer Architecture, CNN Architectures, Self-Attention Mechanism  
**LEARNING OUTCOMES:** Understand the transition from monomodal to multimodal architectures, evaluate vision-language alignment via contrastive pre-training (CLIP), analyze Vision-Language Model (VLM) architectures (cross-attention and projection layers), formulate Latent Diffusion Models (LDMs) with Classifier-Free Guidance (CFG), and implement OCR-free document parsing and visual reasoning pipelines.

---

## The Evolution to Multimodal AI

Traditional deep learning systems were strictly **monomodal**, designed to process a single data modality in isolation:
- Text models (e.g., BERT, GPT-2) operated purely on discrete token IDs.
- Vision models (e.g., ResNet, VGG) operated purely on spatial pixel grids.

However, real-world intelligence requires reasoning across interconnected sensory modalities: interpreting medical imaging alongside patient charts, answering questions about complex technical diagrams, and generating photorealistic images from textual prompts.

**Multimodal Generation** unifies multiple data types—text, images, audio, and video—into a shared semantic representation space, enabling models to perceive, reason across, and generate content in any arbitrary modality combination.

```
+---------------+     +---------------+     +---------------+     +---------------+
|     Text      |     |     Image     |     |     Audio     |     |     Video     |
+-------+-------+     +-------+-------+     +-------+-------+     +-------+-------+
        \                     |                     |                     /
         \                    |                     |                    /
          v                   v                     v                   v
      +---------------------------------------------------------------+
      |             Unified Multimodal Representation Space           |
      +---------------------------------------------------------------+
                                      |
                 +--------------------+--------------------+
                 v                                         v
       Multimodal Understanding                   Multimodal Generation
    (Visual QA, Captioning, OCR)               (Diffusion, TTS, Video Gen)
```

---

## Vision-Language Alignment: The CLIP Foundation

The foundational breakthrough in multimodal representation learning was **CLIP (Contrastive Language-Image Pre-training)** (Radford et al., OpenAI, 2021).

### Core Mechanism
Rather than predicting image labels from a fixed set of classes, CLIP trains an **Image Encoder** $f_{\mathbf{v}}(\mathbf{I})$ and a **Text Encoder** $f_{\mathbf{t}}(\mathbf{T})$ jointly on 400 million internet image-text pairs using a symmetric **contrastive loss**:

```
Batch of N Image-Text Pairs:
Images: [I_1, I_2, ..., I_N] ---> [ Image Encoder ] ---> [v_1, v_2, ..., v_N] (Normalized)
Texts:  [T_1, T_2, ..., T_N] ---> [ Text Encoder  ] ---> [t_1, t_2, ..., t_N] (Normalized)

Compute Cosine Similarity Matrix (N x N):
               t_1      t_2     ...     t_N
      v_1   [ (v1.t1)  (v1.t2)  ...   (v1.tN) ]  <-- Maximize diagonal (positive pairs)
      v_2   [ (v2.t1)  (v2.t2)  ...   (v2.tN) ]  <-- Minimize off-diagonal (negative pairs)
      ...   [   ...      ...    ...     ...   ]
      v_N   [ (vN.t1)  (vN.t2)  ...   (vN.tN) ]
```

### Contrastive InfoNCE Loss Formulation:
$$\mathcal{L}_{\text{image}} = -\frac{1}{N} \sum_{i=1}^{N} \log \frac{\exp(\mathbf{v}_i \cdot \mathbf{t}_i / \tau)}{\sum_{j=1}^{N} \exp(\mathbf{v}_i \cdot \mathbf{t}_j / \tau)}$$
$$\mathcal{L}_{\text{text}} = -\frac{1}{N} \sum_{i=1}^{N} \log \frac{\exp(\mathbf{t}_i \cdot \mathbf{v}_i / \tau)}{\sum_{j=1}^{N} \exp(\mathbf{t}_i \cdot \mathbf{v}_j / \tau)}$$
$$\mathcal{L}_{\text{total}} = \frac{1}{2} \left( \mathcal{L}_{\text{image}} + \mathcal{L}_{\text{text}} \right)$$

By pulling true image-text pairs together and pushing mismatched pairs apart in a shared embedding space, CLIP enables **zero-shot image classification** by matching image embeddings directly against text label embeddings (e.g., `"a photo of a {class}"`).

---

## Vision-Language Models (VLMs)

Modern Visual Language Models (such as GPT-4V, Claude 3.5 Sonnet, LLaVA, Gemini) enable conversational reasoning over visual inputs by treating images directly as visual tokens alongside text tokens.

```
Input Image (H x W x 3)
         |
         v
[ Vision Encoder ] (e.g., ViT-L/14)  --> Extracts grid of spatial patch embeddings
         |
         v
[ Multimodal Projector ] (Linear / MLP / Q-Former) --> Projects visual dims to LLM hidden dim
         |
         v  Sequence of Visual Embeddings [v_1, v_2, ..., v_k]
         +
         v  Sequence of Text Embeddings   [t_1, t_2, ..., t_m]
+-------------------------------------------------------------+
|               Autoregressive LLM Backbone                   |
|              (Processes visual & text tokens)               |
+-------------------------------------------------------------+
         |
         v
Text Response: "The diagram illustrates an electrical circuit with..."
```

### Key Architectural Components:
1. **Vision Encoder:** Typically a pre-trained **Vision Transformer (ViT)**. The input image is divided into $14 \times 14$ non-overlapping patches, flattened, and projected into a sequence of patch embeddings.
2. **Multimodal Projector (Adapter):** 
   - A Vision Transformer may output vectors of dimension $d_v = 1024$, whereas the LLM backbone operates at dimension $d_{\text{model}} = 4096$.
   - A multi-layer perceptron (MLP) or cross-attention resampler (such as the Perceiver Resampler in Flamingo or Q-Former in BLIP-2) projects visual embeddings into the exact latent space of the LLM.
3. **Autoregressive LLM:** Consumes the concatenated visual and text tokens directly, attending freely between image patches and language instructions using standard causal attention.

---

## Text-to-Image Generation: Latent Diffusion Models

Generating photorealistic images directly in high-dimensional pixel space ($512 \times 512 \times 3 = 786,432$ dimensions) is computationally prohibitive.

**Latent Diffusion Models (LDMs)** (Rombach et al., Stable Diffusion, 2022) solve this by shifting the diffusion process from pixel space into a compressed, low-dimensional **latent space**.

```
[ Pixel Space ]                                   [ Latent Space ]
Input Image x (512x512x3) ---> [ VAE Encoder ] ---> Latent z (64x64x4)
                                                          |
                                                          v
                                               [ Forward Diffusion Process ]
                                               (Gradually add Gaussian noise)
                                                          |
                                                          v
                                               Pure Latent Noise z_T
                                                          |
                                                          v
Text Prompt "a red car" ---> [ Text Encoder ]    [ Reverse Denoising U-Net / DiT ]
                                     |             (Predicts and removes noise at step t
                                     +----------->  conditioned on text via Cross-Attention)
                                                          |
                                                          v
Generated Image x_hat <------- [ VAE Decoder ] <--- Denoised Latent z_0
```

### Cross-Attention Conditioning Mechanism
To guide image generation using a text prompt, the text tokens are injected into the intermediate layers of the denoising U-Net/DiT via **Cross-Attention**:

$$\mathbf{Q} = \mathbf{z}_t \mathbf{W}_Q, \quad \mathbf{K} = \boldsymbol{\tau}_{\text{text}} \mathbf{W}_K, \quad \mathbf{V} = \boldsymbol{\tau}_{\text{text}} \mathbf{W}_V$$
$$\text{Attention}(\mathbf{Q}, \mathbf{K}, \mathbf{V}) = \text{softmax}\left( \frac{\mathbf{Q} \mathbf{K}^T}{\sqrt{d_k}} \right) \mathbf{V}$$

where $\mathbf{z}_t$ represents the noisy image latent, and $\boldsymbol{\tau}_{\text{text}}$ represents the encoded text prompt embeddings.

---

### Classifier-Free Guidance (CFG; Ho & Salimans, 2021)

Without explicit steering, diffusion models generate generic, average images that often ignore subtle textual instructions.

**Classifier-Free Guidance** samples both a conditionally guided noise prediction $\boldsymbol{\epsilon}_{\boldsymbol{\theta}}(\mathbf{z}_t, c)$ and an unconditioned noise prediction $\boldsymbol{\epsilon}_{\boldsymbol{\theta}}(\mathbf{z}_t, \emptyset)$ (where text condition $c$ is dropped):

$$\tilde{\boldsymbol{\epsilon}}_{\boldsymbol{\theta}}(\mathbf{z}_t, c) = \boldsymbol{\epsilon}_{\boldsymbol{\theta}}(\mathbf{z}_t, \emptyset) + w \left( \boldsymbol{\epsilon}_{\boldsymbol{\theta}}(\mathbf{z}_t, c) - \boldsymbol{\epsilon}_{\boldsymbol{\theta}}(\mathbf{z}_t, \emptyset) \right)$$

where $w \ge 1.0$ is the **guidance scale**:
- **$w = 1.0$:** Standard conditional generation.
- **$w \in [7, 12]$ (High Guidance):** Pushes the generation strongly in the direction of the prompt vector, significantly improving prompt adherence at the cost of slight sample diversity.

---

## Audio & Video Generation Paradigms

1. **Audio Foundations (e.g., Whisper, Bark, AudioLM):**
   - Audio is converted into 2D time-frequency representations (**Log-Mel Spectrograms**) and processed via convolutional or Transformer encoders.
   - Text-to-Speech (TTS) models tokenize continuous audio into discrete acoustic and semantic tokens using neural audio codecs (e.g., EnCodec), modeling audio generation as autoregressive sequence modeling.
2. **Video Generation (e.g., Sora, Gen-2):**
   - Extends 2D image diffusion to 3D **spacetime patches**.
   - A video tensor ($T \times H \times W \times C$) is sliced into 3D spacetime cubes and processed using Diffusion Transformers (DiT), enforcing temporal consistency across consecutive video frames using temporal self-attention.
