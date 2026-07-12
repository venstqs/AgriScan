# AgriScan 🌱 
**Deep Mobile Vision for On-Device Crop Disease Classification**

AgriScan is a modern, AI-powered mobile application designed to empower farmers by providing real-time, offline crop disease diagnostics. Built with React Native and TensorFlow Lite (TFLite), AgriScan leverages on-device machine learning to identify 38 plant-disease categories across 14 crops, offering instant treatment recommendations without requiring an active internet connection in the field.

---

## 🚀 Features

- **AI Disease Detection:** Scan a crop leaf using the device camera. The app runs a customized local AI model to classify diseases instantly.
- **100% Offline Capability:** Built for the field—the core scanning and inference engine runs purely on-device, bypassing the need for cloud compute.
- **Pathogen Library:** A comprehensive built-in encyclopedia of crop diseases, including symptoms, treatments, and prevention tips.
- **Diagnostic History:** Automatically logs previous scans with timestamp, location, and severity data for tracking crop health over time.
- **Modern UI/UX:** A clean, accessible, and intuitive interface designed specifically for outdoor visibility, featuring an elegant "Olive Green & Pure White" aesthetic.
- **Secure Authentication:** Integrated with Firebase for secure operator login, profile management, and cloud syncing when internet becomes available.

---

## 🧠 Model Architecture & Training

AgriScan resolves agricultural diagnostic challenges by introducing a **100% offline, on-device AI system**. Using a quantized **MobileNetV2** model embedded directly into the mobile package, AgriScan runs instant inference on the leaf surface.

### Transfer Learning Strategy
The model base is initialized with weights pre-trained on ImageNet. A custom classification head is appended using Global Average Pooling and Dropout for regularization. During Phase 1, only the custom head is trained. During Phase 2, the bottom 30 layers of the MobileNetV2 base are unfrozen and fine-tuned using a very low learning rate.

### Dataset & Preprocessing (PlantVillage)
Trained on the **PlantVillage dataset**, which contains 54,305 labeled images of healthy and diseased crop leaves (38 distinct condition classes). Heavy validation was placed on staple crops like Tomato, Corn, and Potato.

To mitigate overfitting on clean laboratory backgrounds, the following augmentations are applied dynamically during training:
- **Random Rotation:** up to $\pm 25^\circ$
- **Width/Height Shifts:** up to 15%
- **Shearing & Zooming:** up to 20%
- **Horizontal & Vertical Flips**
- **Brightness Adjustments:** Range [0.8, 1.2] to simulate varying outdoor daylight conditions.

### Train/Validation/Test Split
The images are split using a stratified approach to preserve class distributions:
- **Training Set:** 70% (38,013 images)
- **Validation Set:** 15% (8,145 images)
- **Test Set:** 15% (8,147 images)

---

## 📊 Data Validation & Evaluation

AgriScan maintains exceptional accuracy while dramatically reducing its footprint.

### Classification Performance
- **Validation Accuracy:** **92.4%**
- **Top-5 Accuracy:** **97.8%**

| Crop Category | Average Precision | Average Recall | F1-Score | Area Under ROC (AUC) |
| :--- | :---: | :---: | :---: | :---: |
| **Tomato** 🍅 | 0.912 | 0.908 | 0.910 | 0.965 |
| **Corn** 🌽 | 0.945 | 0.932 | 0.938 | 0.982 |
| **Potato** 🥔 | 0.952 | 0.948 | 0.950 | 0.988 |
| **Apple** 🍎 | 0.895 | 0.887 | 0.891 | 0.942 |

### Quantization & Model Footprint
We apply Post-Training Quantization (PTQ) to convert weights and activations from 32-bit floats to 8-bit integers (INT8). This optimizes CPU execution speed via vector instructions.
- **Floating Point Model (FP32):** 35.6 MB
- **Quantized Model (INT8):** **8.8 MB** (75.2% reduction in storage size)
- **Inference Latency:** **~150ms** (Local CPU/GPU)
- **Quantization Penalty:** Negligible accuracy loss of 0.8% (93.2% FP32 vs. 92.4% INT8).

---

## 📱 Mobile Interface & Design System

AgriScan utilizes React Navigation structured as a **Tab Navigator** wrapped inside a **Native Stack Navigator**.

- **Scan Screen (📷)**: Camera trigger, gallery upload, statistical indicators with viewfinder corner brackets styled in high-contrast white.
- **History Screen (📋)**: List of past local diagnoses and severity metrics.
- **Library Screen (🌿)**: Searchable 38-class offline encyclopedia.
- **Result Screen (🔬)**: Detailed diagnosis card, Top-3 confidence bars, and agricultural action panel.

**UI/UX Responsive Design:** AgriScan implements an "Olive Green & Pure White" flat design token system inspired by modern agricultural aesthetics. White floating cards over deep forest green backgrounds provide maximum visibility under direct sunlight, ensuring farmers can read diagnostics easily outdoors.

---

## ⚙️ Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/venstqs/AgriScan.git
   cd AgriScan
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Firebase:**
   - Create a project on the [Firebase Console](https://console.firebase.google.com/).
   - Copy your `firebaseConfig` and place it inside `lib/firebase.ts`.

4. **Start the development server:**
   ```bash
   npm start
   ```
   - Press `a` to open on an Android emulator, `i` for iOS simulator, or scan the QR code with the Expo Go app on your physical device.

---

## 🤝 Contributing
Contributions are welcome! Please fork the project, create your feature branch, commit your changes, and open a Pull Request.

## 📜 License
This project is licensed under the MIT License - see the LICENSE file for details.
