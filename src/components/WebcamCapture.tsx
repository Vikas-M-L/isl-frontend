'use client';
import { useRef, useEffect, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import * as tf from '@tensorflow/tfjs';
// import { loadModel, predictFromVideo, predictFromVideoRestricted } from '@/lib/modelLoader'; // Legacy ML code removed

interface WebcamCaptureProps {
  onPrediction?: (prediction: string) => void;
  isRecording?: boolean;
  // Restrict predictions to a category; default 'all' uses the full class set
  category?: 'alphabets' | 'numbers' | 'words' | 'all';
}

export default function WebcamCapture({ onPrediction, isRecording = false, category = 'all' }: WebcamCaptureProps) {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [model, setModel] = useState<tf.LayersModel | null>(null);
  const [currentPrediction, setCurrentPrediction] = useState<string>('');
  const [confidence, setConfidence] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [fps, setFps] = useState<number>(0);
  const predictionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastFrameTimeRef = useRef<number>(Date.now());

  // Initialize model
  useEffect(() => {
    const initialize = async () => {
      setIsLoading(true);
      
      // Legacy TensorFlow model loading removed. No model is loaded here.
      setIsLoading(false);
    };

    initialize();

    // Cleanup
    return () => {
      // No resources to cleanup for MediaPipe
    };
  }, []);

  // Run prediction on video frames
  const runPrediction = useCallback(async () => {
    const video = webcamRef.current?.video;
    
    if (!video || !model || video.readyState !== 4) {
      return;
    }

    try {
      // Calculate FPS
      const now = Date.now();
      const timeDiff = now - lastFrameTimeRef.current;
      lastFrameTimeRef.current = now;
      setFps(Math.round(1000 / timeDiff));
      
      // Legacy TensorFlow prediction removed. Use backend API for predictions instead.
      // Example: Call FastAPI endpoint with video frame here.
      // const prediction = await detectSignFromBackend(videoFrame);
      // if (prediction && prediction.confidence > 0.6) {
      //   setCurrentPrediction(prediction.label);
      //   setConfidence(prediction.confidence);
      //   if (onPrediction) {
      //     onPrediction(prediction.label);
      //   }
      // }
      // ...existing code...

    } catch (error) {
      console.error('Prediction error:', error);
    }
  }, [model, onPrediction]);

  // Start/stop prediction loop
  useEffect(() => {
    if (isRecording && model) {
      // Run predictions at ~10 FPS for better performance
      predictionIntervalRef.current = setInterval(runPrediction, 100);
    } else {
      if (predictionIntervalRef.current) {
        clearInterval(predictionIntervalRef.current);
        predictionIntervalRef.current = null;
      }
      // When stopping, attempt to stop camera tracks if any
      try {
        const video = webcamRef.current?.video as any;
        const stream: MediaStream | undefined = video?.srcObject;
        if (stream && typeof stream.getTracks === 'function') {
          stream.getTracks().forEach((t) => t.stop());
        }
      } catch {}
    }

    return () => {
      if (predictionIntervalRef.current) {
        clearInterval(predictionIntervalRef.current);
      }
    };
  }, [isRecording, model, runPrediction]);

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      {/* Loading indicator */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 z-10 rounded-lg">
          <div className="text-white text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
            <p>Loading ML model...</p>
          </div>
        </div>
      )}
      
      {/* Webcam container */}
      <div className="relative rounded-lg overflow-hidden shadow-2xl min-h-[320px] flex items-center justify-center bg-black/10 dark:bg-white/5">
        {isRecording ? (
          <>
            <Webcam
              ref={webcamRef}
              audio={false}
              screenshotFormat="image/jpeg"
              videoConstraints={{
                width: 640,
                height: 480,
                facingMode: 'user'
              }}
              className="w-full h-auto"
              mirrored
            />
            {/* Canvas overlay for hand landmarks */}
            <canvas
              ref={canvasRef}
              className="absolute top-0 left-0 w-full h-full"
              style={{ pointerEvents: 'none' }}
            />
            {/* Status overlay */}
            <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
              {isRecording && (
                <div className="flex items-center gap-2 bg-red-600 text-white px-3 py-2 rounded-lg">
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                  <span className="font-semibold">Recording</span>
                </div>
              )}
              <div className="bg-black bg-opacity-50 text-white px-3 py-2 rounded-lg text-sm ml-auto">
                {fps} FPS
              </div>
            </div>
            {/* Prediction display */}
            {currentPrediction && isRecording && (
              <div className="absolute bottom-4 left-4 right-4 bg-blue-600 text-white p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm opacity-90">Detected Sign:</p>
                    <p className="text-3xl font-bold">{currentPrediction}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm opacity-90">Confidence:</p>
                    <p className="text-2xl font-bold">{(confidence * 100).toFixed(1)}%</p>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center p-8">
            <div className="text-5xl mb-4">📷</div>
            <p className="text-lg font-semibold text-slate-700 dark:text-slate-200">Camera is off</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">Press Start to open your camera and begin recognition</p>
          </div>
        )}
      </div>
      
      {/* Model status */}
      {!isLoading && (
        <div className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
          {model ? '✅ Model loaded' : '❌ Model not loaded'}
        </div>
      )}
    </div>
  );
}
