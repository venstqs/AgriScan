# AgriScan 🌱

AgriScan is a modern, AI-powered mobile application designed to empower farmers by providing real-time, offline crop disease diagnostics. Built with React Native and Expo, AgriScan leverages on-device machine learning to identify pathogens from leaf scans, offering instant treatment recommendations and logging historical data without requiring an active internet connection in the field.

## 🚀 Features

- **AI Disease Detection:** Scan a crop leaf using the device camera. The app runs a customized local AI model to classify diseases instantly.
- **Offline Capability:** Built for the field—the core scanning and inference engine runs 100% offline.
- **Pathogen Library:** A comprehensive built-in encyclopedia of crop diseases, including symptoms, treatments, and prevention tips.
- **Diagnostic History:** Automatically logs previous scans with timestamp, location, and severity data for tracking crop health over time.
- **Modern UI/UX:** A clean, accessible, and intuitive interface designed specifically for outdoor visibility, featuring an "Olive Green & Pure White" aesthetic.
- **Secure Authentication:** Integrated with Firebase for secure operator login, profile management, and optional cloud backups when an internet connection is available.

## 🛠️ Tech Stack

- **Frontend:** React Native, Expo, Expo Router
- **Styling:** Custom Design Token System (Vanilla StyleSheets)
- **Backend/Auth:** Firebase (Authentication, Firestore)
- **Machine Learning:** On-device ML inference (via local models)
- **Navigation:** `@react-navigation/native` & Bottom Tabs

## 📋 Prerequisites

To run this project locally, ensure you have the following installed:
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Firebase Console account (for auth integration)

## ⚙️ Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/AgriScan.git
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

## 📁 Project Structure

```
AgriScan/
├── app/                  # Expo Router file-based navigation (Screens)
│   ├── (tabs)/           # Bottom tab navigation screens (Home, Scan, History, Library, About)
│   ├── login.tsx         # Firebase Authentication logic
│   └── result.tsx        # Diagnostic result display
├── components/           # Reusable UI components (Icons, Custom Buttons)
├── constants/            # Design tokens (Colors, Typography, Spacing)
├── lib/                  # External integrations (Firebase config)
├── ml/                   # Machine Learning and Storage layers
└── assets/               # Local static assets (Images, Fonts)
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:
1. Fork the project.
2. Create your feature branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

## 📜 License

This project is licensed under the MIT License - see the LICENSE file for details.
