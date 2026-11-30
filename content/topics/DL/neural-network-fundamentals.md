# Neural Network Fundamentals

**PREREQUISITE TOPICS:** Basic Python, High School Math (lines and equations)  
**LEARNING OUTCOMES:** Understand what an artificial neuron is, how weights and biases work, how layers connect together in a Multi-Layer Perceptron (MLP), why we need activation functions, and how data moves forward through a network.

---

## What is an Artificial Neuron?

An **artificial neuron** is the basic building block of deep learning. It is loosely inspired by biological neurons in the human brain, which receive signals from other cells, process them, and decide whether to send a signal forward.

In computer science, a neuron is simply a mathematical function that does two simple things:
1. **Takes inputs and calculates a weighted sum:** It multiplies each input by a specific "importance score" (called a **weight**), adds them all together, and adds a baseline number (called a **bias**).
2. **Applies an activation function:** It takes that sum and passes it through a filter (activation function) to decide the final output value to pass to the next layer.

### The Real-World Intuition
Imagine you are deciding whether to go for a run outside today:
- **Input 1 ($x_1$):** Is the weather sunny? (1 = yes, 0 = no)
- **Input 2 ($x_2$):** Is it raining? (1 = yes, 0 = no)
- **Input 3 ($x_3$):** Is a friend coming with you? (1 = yes, 0 = no)

Each factor has a different importance to you:
- You love running with friends, so you give it a high positive weight ($w_3 = +4$).
- You hate rain, so rain has a strong negative weight ($w_2 = -5$).
- Sunny weather is a nice bonus ($w_1 = +2$).

The neuron adds these up:
$$\text{Score} = (w_1 \times x_1) + (w_2 \times x_2) + (w_3 \times x_3) + \text{bias}$$

If the total score is high enough, the neuron "fires" (you go for a run!).

---

## Weights and Biases Explained

Every neuron has two key parameters that it learns during training: **Weights** and **Bias**.

### 1. Weights ($w$)
- **What they mean:** Weights represent the *importance* or *strength* of each input.
- **Positive weight:** As this input goes up, the output tends to go up (excites the neuron).
- **Negative weight:** As this input goes up, the output tends to go down (inhibits the neuron).
- **Zero weight:** This input has no effect on the decision.

### 2. Bias ($b$)
- **What it means:** Bias is like a baseline preference or threshold. It allows the neuron to output a signal even when all inputs are zero.
- **Example:** Think of bias like your default mood. If you are an active runner who loves running no matter what, your baseline bias might be $+3$. If you are naturally lazy and prefer staying in bed, your bias might be $-3$ (meaning inputs have to be really convincing for you to go out!).

### The Formula:
$$z = (w_1 \cdot x_1 + w_2 \cdot x_2 + \dots + w_n \cdot x_n) + b$$

Or in compact vector notation:
$$z = \mathbf{w} \cdot \mathbf{x} + b$$

---

## The Need for Activation Functions

After calculating $z = \mathbf{w} \cdot \mathbf{x} + b$, we pass $z$ through an **activation function**, written as:
$$\text{output} = \sigma(z)$$

### Why can't we just use $z$ directly?
If we didn't use an activation function:
1. Every layer would just be doing simple linear math (like $y = mx + b$).
2. Stacking 100 linear layers together still results in just **one single linear equation**!
3. The real world is not a straight line. Images, audio, human language, and financial markets have curved, non-linear relationships.

Activation functions introduce **non-linearity** (bends, curves, and step changes), allowing neural networks to learn virtually any complex shape or pattern.

---

## Multi-Layer Perceptron (MLP) Architecture

When we connect multiple neurons together in layers, we get a **Multi-Layer Perceptron (MLP)** or **Feedforward Neural Network**.

An MLP has three main types of layers:

1. **Input Layer:**
   - Holds your raw data (e.g., pixel brightness values of an image, or house features like square footage and number of rooms).
   - This layer does no math; it just receives the data.

2. **Hidden Layers:**
   - Layers in the middle between input and output.
   - Called "hidden" simply because their values aren't directly seen by the user.
   - Early hidden layers learn simple patterns (like edges and colors).
   - Later hidden layers combine those into complex patterns (like eyes, noses, or entire faces).

3. **Output Layer:**
   - Produces the final answer.
   - For **predicting a number** (e.g. house price): outputs a continuous number (Regression).
   - For **Yes/No classification** (e.g. Spam or Not Spam): outputs a single probability between 0 and 1.
   - For **Multiple classes** (e.g. Cat, Dog, or Bird): outputs probabilities that sum to 1 across all choices.

---

## Forward Propagation Step-by-Step

**Forward propagation** is the process of passing input data forward through the network from the first layer to the last layer to generate a prediction.

Here is the step-by-step journey of your data:
1. **Step 1:** The input features ($x$) enter the network.
2. **Step 2:** Each neuron in Layer 1 multiplies each input by its weight, adds its bias, and computes $z_1 = w_1 x + b_1$.
3. **Step 3:** Layer 1 passes $z_1$ through its activation function to get $a_1 = \text{ReLU}(z_1)$.
4. **Step 4:** Layer 2 treats $a_1$ as its input and repeats the calculation: $z_2 = w_2 a_1 + b_2$, followed by $a_2 = \sigma(z_2)$.
5. **Step 5:** This repeats until the final output layer produces the network's prediction $\hat{y}$ (read as "y-hat").

---

## Building a Simple Neural Network in Python

Here is how you can build and run a simple feedforward neural network using PyTorch in just a few lines of beginner-friendly code:

```python
import torch
import torch.nn as nn

# 1. Define the network structure
class SimpleMLP(nn.Module):
    def __init__(self, input_features, hidden_neurons, output_classes):
        super(SimpleMLP, self).__init__()
        # First layer: takes inputs and connects to hidden neurons
        self.layer1 = nn.Linear(input_features, hidden_neurons)
        # Activation function: introduces non-linearity
        self.relu = nn.ReLU()
        # Output layer: connects hidden neurons to final output
        self.layer2 = nn.Linear(hidden_neurons, output_classes)

    def forward(self, x):
        # Step 1: Input -> Layer 1 -> ReLU
        out = self.layer1(x)
        out = self.relu(out)
        # Step 2: Hidden -> Output Layer
        out = self.layer2(out)
        return out

# 2. Test with sample data (e.g., 3 input features, 4 hidden units, 1 output)
model = SimpleMLP(input_features=3, hidden_neurons=4, output_classes=1)

# A fake sample: 1 house with [size=1200 sqft, bedrooms=3, age=10 years]
sample_house = torch.tensor([[1200.0, 3.0, 10.0]])

# 3. Make a prediction (forward pass)
prediction = model(sample_house)
print("Model prediction:", prediction.item())
```

---

## Key Takeaways for Beginners

- A **neuron** takes inputs, multiplies them by **weights** (importance), adds a **bias** (baseline), and passes the result through an **activation function**.
- Without **activation functions**, deep neural networks would be unable to learn complex curved patterns and would behave like simple straight lines.
- **Layers** work together hierarchically: the input layer takes raw data, hidden layers find patterns, and the output layer gives the prediction.
- **Forward propagation** is simply computing these operations layer by layer to get an answer.
