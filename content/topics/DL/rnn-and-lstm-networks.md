# RNN & LSTM Networks

**PREREQUISITE TOPICS:** Neural Network Fundamentals, Activation Functions  
**LEARNING OUTCOMES:** Understand how neural networks process sequences and time-series data, why standard RNNs suffer from short-term memory loss, and how LSTMs and GRUs use gates to remember information over long distances.

---

## Why Sequential Data Needs Special Networks

Standard neural networks assume every input is completely independent of the previous one. But many real-world problems involve **ordered sequences**:
- **Text & Language:** In the sentence *"The clouds are in the ___"*, the word needed ("sky") depends on the earlier words.
- **Time Series:** Stock prices, weather forecasts, or sensor readings depend on what happened in previous hours or days.
- **Speech & Audio:** Sound waves are continuous streams over time.

A **Recurrent Neural Network (RNN)** has a looping connection that acts like a **memory**: it remembers what it saw previously and uses that memory when looking at the current step.

---

## 1. Vanilla Recurrent Neural Networks (RNN)

In an RNN, as we process each token or time step $t$, the network maintains a **hidden state** ($h_t$):
- It takes the current input ($x_t$) AND the previous memory ($h_{t-1}$).
- It combines them to create an updated memory ($h_t$).

### The Formula:
$$h_t = \tanh(W_{hh} h_{t-1} + W_{xh} x_t + b)$$

### The Big Limitation: Short-Term Memory
When a sequence is long (e.g. 50+ words), backpropagation has to multiply gradients backward through time across 50 steps.
- The gradient rapidly shrinks to zero (vanishing gradient).
- The network forgets what happened at the start of the paragraph!
- If a sentence begins with *"Alice went to France..."* and ends 30 words later with *"...she speaks fluent ___"*, a vanilla RNN forgets who "she" was and cannot guess "French".

---

## 2. LSTM (Long Short-Term Memory)

To fix the short-term memory problem, researchers invented the **LSTM** (1997).

### The Real-World Intuition: The Conveyor Belt
Think of an LSTM as having a high-speed **conveyor belt** (called the **Cell State**, $C_t$) that runs straight down the entire sequence.
Along this conveyor belt, there are 3 smart security gates with valves that decide what to keep, what to throw away, and what to pass on:

1. **Forget Gate ($f_t$):** *"What old information is no longer useful?"*
   - Example: If a story finishes talking about Alice and starts talking about Bob, the forget gate deletes Alice's gender information.
2. **Input Gate ($i_t$):** *"What new information from the current word is worth saving?"*
   - Example: It notices Bob is a doctor and writes that new fact onto the conveyor belt.
3. **Output Gate ($o_t$):** *"What information should be shown as the prediction right now?"*
   - Combines the current input with the updated cell state to produce the hidden state $h_t$.

---

## 3. GRU (Gated Recurrent Unit)

A **GRU** is a streamlined, faster cousin of the LSTM introduced in 2014.

- It combines the cell state and hidden state into a single memory vector.
- Instead of 3 gates, it uses only 2 gates: an **Update Gate** and a **Reset Gate**.
- Because it has fewer parameters, it trains faster than an LSTM while achieving nearly identical accuracy on many tasks.

---

## Comparison: RNN vs. LSTM vs. GRU

| Model | Memory Length | Speed | Complexity | Best For |
| :--- | :--- | :--- | :--- | :--- |
| **Vanilla RNN** | Very short (< 10 steps) | Fastest | Simplest | Quick baselines, very short series |
| **LSTM** | Long (100+ steps) | Slower | 3 Gates | Complex long-term sequential tasks |
| **GRU** | Long | Moderate | 2 Gates | Faster alternative to LSTM |

---

## Building an LSTM in PyTorch

```python
import torch
import torch.nn as nn

class SimpleLSTMModel(nn.Module):
    def __init__(self, input_dim=1, hidden_dim=32, num_classes=1):
        super(SimpleLSTMModel, self).__init__()
        # LSTM layer: takes sequences of numbers and maintains hidden state
        self.lstm = nn.LSTM(input_size=input_dim, hidden_size=hidden_dim, batch_first=True)
        # Linear layer: maps final hidden state to a prediction (e.g. next day temperature)
        self.fc = nn.Linear(hidden_dim, num_classes)

    def forward(self, x):
        # x shape: [batch_size, sequence_length, input_dim]
        # lstm_out contains all hidden states across time
        lstm_out, (hn, cn) = self.lstm(x)
        
        # We take the final step's hidden state (hn) to make our forecast
        last_step_memory = hn[-1]
        prediction = self.fc(last_step_memory)
        return prediction

# Test forecasting with a sequence of 7 days of temperatures
model = SimpleLSTMModel()
sample_week = torch.randn(1, 7, 1) # 1 sequence, 7 days, 1 feature per day
predicted_next_day = model(sample_week)
print("Forecasted value:", predicted_next_day.item())
```

---

## Key Takeaways for Beginners

- **RNNs** are built for sequences like sentences or time series by looping information from step to step.
- Vanilla RNNs suffer from **vanishing gradients** and cannot remember long sequences.
- **LSTMs** solve this using a **Cell State** and 3 gates (**Forget, Input, Output**) that protect memories over long distances.
- **GRUs** are a faster, simpler alternative with 2 gates.
- While Transformers have largely replaced RNNs in natural language processing, LSTMs remain widely used for lightweight edge devices and sensor time-series forecasting.
