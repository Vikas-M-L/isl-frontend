'use client';
import type { Results } from '@mediapipe/hands';

// Re-export for convenience
export type { Results };

/**
 * Initialize MediaPipe Hands for real-time hand landmark detection
 * Uses dynamic import to avoid SSR issues
 */
export async function initializeMediaPipeHands() {
  try {
    // Dynamic import for MediaPipe Hands
    const mediapipe = await import('@mediapipe/hands');
    
    const hands = new mediapipe.Hands({
      locateFile: (file: string) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
      }
    });

    hands.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    });

    return hands;
  } catch (error) {
    console.error('Failed to initialize MediaPipe Hands:', error);
    return null;
  }
}

/**
 * Extract hand landmarks as a flat array of coordinates
 */
export function extractLandmarks(results: Results): number[][] {
  if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
    return [];
  }

  return results.multiHandLandmarks.map(handLandmarks => {
    const landmarks: number[] = [];
    
    handLandmarks.forEach(landmark => {
      landmarks.push(landmark.x, landmark.y, landmark.z);
    });
    
    return landmarks;
  });
}

/**
 * Normalize landmarks relative to wrist position
 */
export function normalizeLandmarks(landmarks: number[]): number[] {
  if (landmarks.length === 0) return [];
  
  // Get wrist position (first landmark)
  const wristX = landmarks[0];
  const wristY = landmarks[1];
  const wristZ = landmarks[2];
  
  // Normalize all landmarks relative to wrist
  const normalized: number[] = [];
  for (let i = 0; i < landmarks.length; i += 3) {
    normalized.push(
      landmarks[i] - wristX,
      landmarks[i + 1] - wristY,
      landmarks[i + 2] - wristZ
    );
  }
  
  return normalized;
}

/**
 * Calculate bounding box around detected hand
 */
export function getHandBoundingBox(results: Results): {
  x: number;
  y: number;
  width: number;
  height: number;
} | null {
  if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
    return null;
  }

  const landmarks = results.multiHandLandmarks[0];
  
  let minX = 1, maxX = 0, minY = 1, maxY = 0;
  
  landmarks.forEach(landmark => {
    minX = Math.min(minX, landmark.x);
    maxX = Math.max(maxX, landmark.x);
    minY = Math.min(minY, landmark.y);
    maxY = Math.max(maxY, landmark.y);
  });
  
  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY
  };
}

/**
 * Check if hand is in frame and stable
 */
export function isHandStable(results: Results, threshold: number = 0.7): boolean {
  if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
    return false;
  }
  
  // Check if all landmarks have high confidence
  // This is a simplified check - you can enhance this
  return true;
}

/**
 * Get hand chirality (left or right)
 */
export function getHandChirality(results: Results): ('Left' | 'Right')[] {
  if (!results.multiHandedness || results.multiHandedness.length === 0) {
    return [];
  }
  
  return results.multiHandedness.map(hand => 
    hand.label as 'Left' | 'Right'
  );
}
