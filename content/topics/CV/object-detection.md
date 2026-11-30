# Object Detection

**PREREQUISITE TOPICS:** Convolutional Neural Networks, Classification Evaluation  
**LEARNING OUTCOMES:** Understand what object detection is, how bounding boxes are represented, what Intersection over Union (IoU) measures, how Non-Maximum Suppression (NMS) removes duplicate boxes, and the difference between YOLO and Faster R-CNN.

---

## What is Object Detection?

While image classification asks *"What is in this picture?"*, **Object Detection** answers two questions at once:
1. **What is it?** (Classification: Cat, Car, Person).
2. **Where is it?** (Localization: drawing a tight rectangular **Bounding Box** around the object).

A photo might contain 5 cars, 3 pedestrians, and 2 traffic lights—an object detection model must find and box **all of them** in a single pass!

---

## 1. How Bounding Boxes are Represented

A bounding box is simply 4 numbers:
$$\text{Box} = [x, y, w, h]$$
- **$x, y$:** The coordinate of the center (or top-left corner) of the box.
- **$w$:** The width of the box.
- **$h$:** The height of the box.

The model predicts these 4 coordinates plus class probability scores (e.g. 95% Person).

---

## 2. Intersection over Union (IoU): Measuring Box Overlap

How do we know if a predicted box matches the real object box? We use **Intersection over Union (IoU)**.

### Formula:
$$\text{IoU} = \frac{\text{Area of Overlap (Intersection)}}{\text{Area of Union (Total combined footprint)}}$$

```
   Predicted Box          Real Box
     ┌───────┐           ┌───────┐
     │   ┌───┼───┐       │       │
     │   │///│   │  -->  │  IoU  │ = Overlapping Area / Total Area
     └───┼───┘   │       │       │
         └───────┘       └───────┘
```

- **$\text{IoU} = 1.0$:** Perfect match! The boxes overlap 100%.
- **$\text{IoU} \ge 0.5$:** Standard industry threshold for a "good" detection.
- **$\text{IoU} = 0.0$:** Complete miss; zero overlap.

---

## 3. Non-Maximum Suppression (NMS): Cleaning Up Duplicate Boxes

When a detection model looks at an object (like a dog), it often generates **dozens of overlapping boxes** all predicting "Dog" with slightly different positions.

How do we pick the single best box and delete the duplicates? **Non-Maximum Suppression (NMS)**:
1. Sort all predicted boxes by their confidence scores.
2. Pick the box with the **highest confidence score** (the winner).
3. Compare all other overlapping boxes against the winner using IoU.
4. If any box has a high IoU with the winner (e.g. $\text{IoU} > 0.5$), **delete it** as a duplicate!
5. Repeat until each object has only 1 clean box remaining.

---

## 4. Two-Stage vs. One-Stage Detectors: R-CNN vs. YOLO

| Architecture | Category | Speed | Accuracy | How it Works |
| :--- | :--- | :--- | :--- | :--- |
| **Faster R-CNN** | **Two-Stage** | Slower (~10-20 FPS) | Very High | **Stage 1:** Proposes 2,000 candidate regions.<br>**Stage 2:** Classifies each region. |
| **YOLO** *(You Only Look Once)* | **One-Stage** | **Blazing Fast (60-140 FPS)** | Excellent | Divides image into a grid and predicts boxes + classes in **one single forward pass**! |

### Why YOLO Won the Real-World:
Because YOLO looks at the entire image once, it can run in real-time on smartphones, drones, security cameras, and Tesla self-driving computers!

---

## Running Object Detection in Python (Ultralytics YOLO)

```python
# Real-world object detection in 5 lines using YOLOv8
from ultralytics import YOLO

# 1. Load pre-trained YOLOv8 model (trained on COCO 80 classes)
model = YOLO('yolov8n.pt')  # 'n' means nano (lightweight & fast)

# 2. Run detection on an image
results = model('https://ultralytics.com/images/bus.jpg')

# 3. Print detected objects and their bounding box coordinates
for r in results:
    for box in r.boxes:
        class_id = int(box.cls[0])
        class_name = model.names[class_id]
        confidence = float(box.conf[0])
        coords = [round(x, 1) for x in box.xyxy[0].tolist()] # [x1, y1, x2, y2]
        
        print(f"Detected: {class_name:10} | Confidence: {confidence*100:.1f}% | Box: {coords}")
```

---

## Key Takeaways for Beginners

- **Object Detection** finds *what* objects are present and *where* they are using bounding boxes $[x, y, w, h]$.
- **IoU** measures how well a predicted box overlaps with the ground truth.
- **Non-Maximum Suppression (NMS)** eliminates duplicate boxes around the same object.
- **YOLO (You Only Look Once)** is the industry standard for real-time video detection.
