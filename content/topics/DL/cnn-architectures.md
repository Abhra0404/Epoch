# CNN Architectures

**PREREQUISITE TOPICS:** Neural Network Fundamentals, Activation Functions  
**LEARNING OUTCOMES:** Understand why standard networks struggle with images, how convolution filters work, what pooling does, and how landmark architectures like LeNet, AlexNet, and ResNet revolutionized computer vision.

---

## Why Standard Networks Fail on Images

If you pass an image into a standard fully connected network (MLP):
1. **Too many weights:** A small 200x200 color photo has $200 \times 200 \times 3 = 120,000$ inputs. Connecting that to just 1,000 hidden neurons requires **120 million weights** for a single layer!
2. **Loss of spatial arrangement:** Flattening an image into a 1D list of numbers throws away spatial context (which pixels are next to each other).
3. **Lack of translation invariance:** If a cat is in the top-left corner vs. bottom-right corner, an MLP thinks they are completely unrelated patterns.

A **Convolutional Neural Network (CNN)** solves these problems by sliding small filters over the image, preserving spatial relationships.

---

## Core Components of a CNN

A CNN is built by stacking three simple building blocks:

### 1. The Convolution Layer (Feature Detection)
- Instead of connecting to every pixel at once, a neuron looks through a small window called a **kernel** or **filter** (typically 3x3 pixels).
- The filter slides over the image from left to right, top to bottom.
- At each spot, it multiplies overlapping numbers and adds them up, producing a **Feature Map**.
- **Intuition:** Early filters detect simple shapes like horizontal lines, vertical edges, or diagonal borders. Later filters combine them to detect circles, textures, eyes, wheels, and faces.

### 2. Stride and Padding
- **Stride:** How many pixels the filter moves at each step. (Stride 1 = moves 1 pixel at a time; Stride 2 = skips every other pixel, cutting image size in half).
- **Padding:** Adding borders of zeros around the edge of the image so the filter doesn't shrink the image size too quickly and edge pixels get inspected equally.

### 3. Pooling Layer (Downsampling)
- **Max Pooling:** Takes a small window (e.g. 2x2) and keeps only the **single largest number**.
- **Why pool?**
  - Reduces the image size (saves memory and speeds up math).
  - Makes the network robust: if an edge shifts by 1 or 2 pixels, the maximum value stays the same.

---

## Landmark CNN Architectures

Over the years, researchers improved CNNs by making them deeper and introducing clever design tricks:

### 1. LeNet-5 (1998, Yann LeCun)
- Built to read handwritten digits on bank checks (the MNIST dataset).
- Simple pattern: `Conv -> Pool -> Conv -> Pool -> Fully Connected Layers`.

### 2. AlexNet (2012, Alex Krizhevsky et al.)
- Won the prestigious ImageNet competition by a massive margin, sparking the modern deep learning revolution.
- Key innovations: Used **ReLU** instead of Tanh, used **Dropout** to prevent overfitting, and trained across GPUs.

### 3. VGG-16 (2014, Oxford)
- Proved that simpler is better: instead of large 7x7 or 11x11 filters, VGG stacked small **3x3 filters** throughout the entire network.

### 4. ResNet (2015, Kaiming He et al.)
- Solved the vanishing gradient problem in extremely deep networks (up to 152 layers!) using **Residual (Skip) Connections**.
- **The Big Idea:** Instead of forcing layer $l$ to learn the full mapping, it adds the original input $x$ to the output:
$$\text{Output} = f(x) + x$$
- If the layer is unhelpful, it can easily learn to output 0, letting the original input pass straight through unharmed.

---

## Building a Simple CNN in PyTorch

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

class SimpleCNN(nn.Module):
    def __init__(self, num_classes=10):
        super(SimpleCNN, self).__init__()
        # 1. First Conv layer: 1 input channel (grayscale), 16 filters of size 3x3
        self.conv1 = nn.Conv2d(in_channels=1, out_channels=16, kernel_size=3, padding=1)
        # 2. Max pooling: 2x2 window (halves height and width)
        self.pool = nn.MaxPool2d(kernel_size=2, stride=2)
        # 3. Second Conv layer: 16 input channels, 32 output filters
        self.conv2 = nn.Conv2d(in_channels=16, out_channels=32, kernel_size=3, padding=1)
        
        # 4. Fully connected layer (assuming 28x28 input image downsampled to 7x7)
        self.fc = nn.Linear(32 * 7 * 7, num_classes)

    def forward(self, x):
        # Image (28x28) -> Conv1 -> ReLU -> Pool (becomes 14x14)
        x = self.pool(F.relu(self.conv1(x)))
        # Image (14x14) -> Conv2 -> ReLU -> Pool (becomes 7x7)
        x = self.pool(F.relu(self.conv2(x)))
        # Flatten image matrix into 1D vector
        x = x.view(x.size(0), -1)
        # Output predictions
        x = self.fc(x)
        return x

# Test with a dummy 28x28 grayscale image
model = SimpleCNN(num_classes=10)
sample_image = torch.randn(1, 1, 28, 28) # [batch_size, channels, height, width]
output = model(sample_image)
print("Predicted logits shape:", output.shape) # [1, 10]
```

---

## Key Takeaways for Beginners

- **CNNs** are designed for images and spatial data.
- **Convolution filters** slide across images to detect local patterns like edges, textures, and shapes.
- **Max Pooling** shrinks the image size to save compute and provide invariance.
- **ResNet** introduced **skip connections**, allowing networks to scale to hundreds of layers without vanishing gradients.
