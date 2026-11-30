# Time Series and Forecasting

**PREREQUISITE TOPICS:** Simple Linear Regression  
**LEARNING OUTCOMES:** Understand what time series data is, identify trend, seasonality, and noise, learn how moving averages and autoregression work, and avoid data leakage in forecasting.

---

## What is a Time Series?

A **Time Series** is simply a sequence of data points recorded at regular intervals of time.

Examples:
- Daily closing prices of a stock.
- Hourly electricity consumption in a city.
- Monthly sales figures of an e-commerce store.
- Yearly global temperature averages.

Unlike standard machine learning where rows can be shuffled randomly, **order matters in time series**! Tomorrow depends on today, and today depends on yesterday.

---

## The 3 Key Components of Time Series

Any time series can be broken down into three main patterns:

1. **Trend:** The long-term direction of the data over years or decades (e.g. rising, falling, or flat).
2. **Seasonality:** Regular, repeating cycles tied to the calendar:
   - Retail sales peak every December before holidays.
   - Ice cream sales peak every summer.
   - Website traffic dips every weekend.
3. **Noise / Irregularity:** Unpredictable random fluctuations or one-off shocks (like a sudden storm or pandemic).

---

## 1. Moving Averages (Smoothing Out the Noise)

The simplest way to spot the true trend in noisy daily data is to take a **Rolling Moving Average**:
- **7-day Moving Average:** For every day, average the numbers from the past 7 days.
- This smooths out short-term spikes and reveals the underlying direction.

---

## 2. Autoregression (AR) & ARIMA

How do we predict the future?
One common approach is **Autoregression (AR)**:
> Use values from previous days (called **lags**) to predict today's value!

$$\text{Today's Price} = \beta_0 + (\beta_1 \times \text{Yesterday}) + (\beta_2 \times \text{2 Days Ago})$$

The popular **ARIMA** (AutoRegressive Integrated Moving Average) model combines:
- **AR (AutoRegression):** Past values.
- **I (Integrated):** Differencing to remove trends (making data stationary).
- **MA (Moving Average):** Past prediction errors.

---

## Watch Out: Data Leakage in Time Series!

In regular machine learning, you split train and test data randomly using `train_test_split(shuffle=True)`.

**NEVER shuffle time series data!**
If you shuffle, you will train on data from Friday to predict what happened on Wednesday. That is looking into the future (called **data leakage** or look-ahead bias).

Always split by date:
- **Train Set:** Past data (e.g., 2020 to 2023).
- **Test Set:** Future data (e.g., 2024).

---

## Python Code Example: Forecasting with Moving Average & Lags

```python
import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression

# 1. Create a simulated daily sales dataset
dates = pd.date_range(start="2024-01-01", periods=10, freq="D")
sales = [100, 105, 110, 108, 120, 125, 130, 128, 140, 145]
df = pd.DataFrame({"Date": dates, "Sales": sales})

# 2. Create Lag features (Yesterday's sales)
df["Yesterday_Sales"] = df["Sales"].shift(1)
df["2_Days_Ago_Sales"] = df["Sales"].shift(2)

# Drop missing rows created by shifting
df_clean = df.dropna()
print("Time Series Feature Table:")
print(df_clean[["Date", "Sales", "Yesterday_Sales", "2_Days_Ago_Sales"]])

# 3. Train a lag-based regression model
X = df_clean[["Yesterday_Sales", "2_Days_Ago_Sales"]]
y = df_clean["Sales"]

model = LinearRegression()
model.fit(X, y)

# Predict tomorrow's sales if yesterday was 145 and day before was 140
tomorrow_pred = model.predict([[145, 140]])
print(f"\nForecasted Next Day Sales: {tomorrow_pred[0]:.1f}")
```

---

## Key Takeaways for Beginners

- **Time Series data** is ordered sequentially over time—never shuffle it!
- It typically contains a **Trend**, **Seasonality**, and **Noise**.
- **Lag features** let standard regression models use past days to forecast future values.
- Always validate on future time blocks to avoid lookahead leakage.
