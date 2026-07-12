// AgriScan — TFLite Inference Wrapper v3
// Handles model loading, image preprocessing, and result decoding.
// Uses react-native-fast-tflite for on-device inference.
//
// NOTE: react-native-fast-tflite requires a custom Expo dev build.
// For Expo Go / development, mockInference() is used automatically.

import { DISEASE_MAP, DiseaseInfo, Severity } from './diseaseMap';

export interface Prediction {
  classIndex: number;
  confidence: number;
  info: DiseaseInfo;
}

export interface InferenceResult {
  topPrediction: Prediction;
  top3: Prediction[];
  inferenceTimeMs: number;
}

// ─── Model Constants ──────────────────────────────────────────────────────────

export const MODEL_INPUT_SIZE     = 224;
export const MODEL_INPUT_CHANNELS = 3;
export const NUM_CLASSES          = Object.keys(DISEASE_MAP).length;

// ─── Color Helpers ────────────────────────────────────────────────────────────

export const getConfidenceColor = (confidence: number): string => {
  if (confidence >= 0.80) return '#2E7D32';  // High → Forest Green
  if (confidence >= 0.50) return '#F59E0B';  // Medium → Amber
  return '#DC2626';                          // Low → Red
};

export const getSeverityColor = (severity: Severity): string => ({
  healthy:  '#34C759',  // iOS Green
  mild:     '#FFCC00',  // iOS Yellow
  moderate: '#FF9500',  // iOS Orange
  severe:   '#FF3B30',  // iOS Red
}[severity]);

export const getSeverityBackground = (severity: Severity): string => ({
  healthy:  'rgba(52, 199, 89, 0.08)',
  mild:     'rgba(255, 204, 0, 0.08)',
  moderate: 'rgba(255, 149, 0, 0.08)',
  severe:   'rgba(255, 59, 48, 0.08)',
}[severity]);

// ─── Decode Raw Probabilities ─────────────────────────────────────────────────

export const decodeOutput = (
  probabilities: Float32Array | number[],
  topK: number = 3
): Prediction[] => {
  const indexed = Array.from(probabilities).map((prob, idx) => ({ idx, prob }));
  indexed.sort((a, b) => b.prob - a.prob);

  const fallback: DiseaseInfo = DISEASE_MAP[9]; // Healthy Tomato fallback

  return indexed.slice(0, topK).map(({ idx, prob }) => ({
    classIndex: idx,
    confidence: prob,
    info: DISEASE_MAP[idx] ?? fallback,
  }));
};

// ─── Mock Inference (Expo Go / Development) ───────────────────────────────────

/**
 * Simulates model inference for development and demo purposes.
 * Cycles through all Philippine crop disease classes based on image URI.
 * Returns realistic confidence distributions.
 */
export const mockInference = (imageUri: string): InferenceResult => {
  const totalClasses = NUM_CLASSES;
  // Seed varies by URI to give consistent results per image
  const seed = imageUri.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % totalClasses;

  const topIndex = seed;
  const topConf  = 0.79 + Math.random() * 0.18; // 79–97%

  const remaining  = 1 - topConf;
  const secondConf = remaining * (0.55 + Math.random() * 0.35);
  const thirdConf  = remaining - secondConf;

  const secondIndex = (topIndex + 1) % totalClasses;
  const thirdIndex  = (topIndex + 2) % totalClasses;

  const fallback: DiseaseInfo = DISEASE_MAP[9];

  const predictions: Prediction[] = [
    { classIndex: topIndex,    confidence: topConf,     info: DISEASE_MAP[topIndex]    ?? fallback },
    { classIndex: secondIndex, confidence: secondConf,  info: DISEASE_MAP[secondIndex] ?? fallback },
    { classIndex: thirdIndex,  confidence: thirdConf,   info: DISEASE_MAP[thirdIndex]  ?? fallback },
  ];

  const inferenceTimeMs = 110 + Math.floor(Math.random() * 90); // 110–200ms

  return {
    topPrediction:   predictions[0],
    top3:            predictions,
    inferenceTimeMs: inferenceTimeMs,
  };
};

// ─── Full TFLite Inference (requires custom Expo dev build) ──────────────────
// Uncomment when react-native-fast-tflite is available in your build:
//
// import { loadTensorflowModel, TensorflowModel } from 'react-native-fast-tflite';
// import * as ImageManipulator from 'expo-image-manipulator';
//
// let model: TensorflowModel | null = null;
//
// export const loadModel = async (): Promise<void> => {
//   if (model) return;
//   model = await loadTensorflowModel(
//     require('../assets/model/agriscan_mobilenet_v2.tflite')
//   );
//   console.log('[AgriScan] TFLite model loaded — classes:', NUM_CLASSES);
// };
//
// export const runInference = async (imageUri: string): Promise<InferenceResult> => {
//   if (!model) await loadModel();
//   const start = Date.now();
//
//   const resized = await ImageManipulator.manipulateAsync(
//     imageUri,
//     [{ resize: { width: MODEL_INPUT_SIZE, height: MODEL_INPUT_SIZE } }],
//     { format: ImageManipulator.SaveFormat.JPEG }
//   );
//
//   const response = await fetch(resized.uri);
//   const blob     = await response.blob();
//   const buffer   = await blob.arrayBuffer();
//   const uint8    = new Uint8Array(buffer);
//   const float32  = new Float32Array(uint8.length);
//   for (let i = 0; i < uint8.length; i++) float32[i] = uint8[i] / 255.0;
//
//   const output = model.runSync([float32]);
//   const probs  = output[0] as Float32Array;
//   const top3   = decodeOutput(probs, 3);
//
//   return {
//     topPrediction:   top3[0],
//     top3,
//     inferenceTimeMs: Date.now() - start,
//   };
// };
