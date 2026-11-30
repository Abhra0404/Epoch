# Convolutional Neural Networks

**PREREQUISITE TOPICS:** Neural Network Fundamentals, Basic Python  
**LEARNING OUTCOMES:** Understand how computers see images, why regular neural networks fail on visual data, how convolution filters and kernels detect features, what stride and padding do, and how pooling compresses images.

---

## How Does a Computer "See" an Image?

To a human, a photo of a puppy is full of fur, eyes, and warmth.
To a computer, an image is simply a **giant grid of numbers (pixels)**:
- **Grayscale Image (Black & White):** A 2D grid where every number represents brightness from 0 (black) to 255 (pure white).
- **Color Image (RGB):** Three 2D grids stacked together: **Red**, **Green**, and **Blue** channels (Height $\times$ Width $\times$ 3).

```
[ Red Channel ]      [ Green Channel ]     [ Blue Channel ]
  (100 x 100)           (100 x 100)           (100 x 100)
       \                     |                     /
        ▼                    ▼                    ▼
                Color Photo (100 x 100 x 3)
```

---

## Why Regular Neural Networks (MLPs) Fail on Images

If you take a standard feedforward neural network and pass an image into it, two huge problems occur:

1. **Parameter Explosion:**
   - A modest smartphone photo ($500 \times 500$ pixels with 3 color channels) has $500 \times 500 \times 3 = 750,000$ numbers!
   - Connecting that to just 1,000 hidden neurons requires **750 million weights** for a single layer. Your computer would instantly run out of memory!
2. **Losing the Picture Structure:**
   - Standard networks flatten the 2D grid into a single 1D list of numbers.
   - This destroys spatial relationships—the computer forgets which pixel is above, below, or next to another!

A **Convolutional Neural Network (CNN)** solves both problems by looking at small local neighborhoods of pixels at a time.

---

## The Core Concept: The Convolution Filter (Kernel)

Instead of looking at the entire photo at once, a CNN slides a tiny magnifying glass called a **filter** (or **kernel**, usually 3x3 pixels) across the image.

### The Flashlight Analogy:
Imagine being in a pitch-dark room with a small square flashlight. You shine the light on the top-left corner of a painting, examine it, move the flashlight slightly to the right, examine that spot, and repeat across the whole wall.

At each spot, the filter multiplies overlapping numbers and adds them up:
$$\text{Output Value} = \sum (\text{Image Pixels} \times \text{Filter Weights})$$

### What Do Filters Learn?
- **Early Layers:** The filters learn basic edges, diagonal lines, and color contrasts.
- **Middle Layers:** Combine edges to detect shapes, curves, corners, and textures.
- **Deep Layers:** Combine shapes to recognize eyes, wheels, noses, and whole objects!

---

## Stride and Padding Explained

When sliding your filter across an image, two important settings control the movement:

### 1. Stride (Step Size)
- **Stride = 1:** The filter slides 1 pixel at a time (captures fine details).
- **Stride = 2:** The filter skips every other pixel (moves 2 pixels at a time, cutting the output image size in half).

### 2. Padding (Adding Borders)
- As a filter slides, it touches the edges of the image less frequently than the center, shrinking the image.
- **Padding** adds a border of zeros around the image so that edge pixels are inspected equally and the image doesn't shrink prematurely.

---

## Pooling: Shrinking and Compressing

After detecting features, we pass the image through a **Pooling Layer** (most commonly **Max Pooling**).

### Max Pooling (2x2):
- Breaks the image into tiny 2x2 squares.
- In each square, it keeps only the **single largest number** and throws the other 3 away.
- **Why do this?**
  1. It cuts height and width in half (reducing compute and memory by 75%).
  2. It makes the model **translation invariant**: if a cat's ear shifts slightly by 1 pixel, the maximum value stays the same!

---

## Building a Simple CNN in PyTorch

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

class SimpleCNN(nn.Module):
    def __init__(self, num_classes=10):
        super(SimpleCNN, self).__init__()
        # Conv Layer 1: 3 color channels in, 16 feature maps out, 3x3 filter
        self.conv1 = nn.Conv2d(in_channels=3, out_channels=16, kernel_size=3, padding=1)
        # Max Pooling: cuts 32x32 image to 16x16
        self.pool = nn.MaxPool2d(kernel_size=2, stride=2)
        # Conv Layer 2: 16 channels in, 32 channels out
        self.conv2 = nn.Conv2d(in_channels=16, out_channels=32, kernel_size=3, padding=1)
        # Fully connected classifier at the end
        self.fc = nn.Linear(32 * 8 * 8, num_classes)

    def forward(self, x):
        # Image (32x32) -> Conv1 -> ReLU -> Pool (16x16)
        x = self.pool(F.relu(self.conv1(x)))
        # Image (16x16) -> Conv2 -> ReLU -> Pool (8x8)
        x = self.pool(F.relu(self.conv2(x)))
        # Flatten into 1D vector
        x = x.view(x.size(0), -1)
        x = self.fc(x)
        return x

# Test with a dummy 32x32 RGB image
model = SimpleCNN(num_classes=10)
sample_image = torch.randn(1, 3, 32, 32) # [batch, channels, height, width]
output = model(sample_image)
print("Prediction scores shape:", output.shape) # [1, 10]
```

---

## Key Takeaways for Beginners

- Images are grids of numbers: grayscale has 1 channel; color has 3 (RGB).
- **Convolution filters (kernels)** slide across the image to detect local visual features (edges, textures, shapes).
- **Stride** controls step size; **Padding** protects image borders.
- **Max Pooling** shrinks image dimensions while preserving the strongest detected patterns.
- CNNs are the foundational backbone of computer vision.
