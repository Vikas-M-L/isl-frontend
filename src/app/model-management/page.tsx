"use client";

import type React from "react";
import { useState, useEffect } from "react";
import * as tf from "@tensorflow/tfjs";
import { disposeModel, ALL_CLASSES } from "@/lib/modelLoader";
import Footer from "@/components/Footer";
import BackButton from "@/components/BackButton";
import { trainModel } from "@/lib/modelCreator";

export default function ModelManagementPage() {
  const [model, setModel] = useState<tf.LayersModel | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [modelInfo, setModelInfo] = useState<any>(null);
  const [isTraining, setIsTraining] = useState(false);
  const [backendInfo, setBackendInfo] = useState("");

  // Inline add word/photos state
  const [newWord, setNewWord] = useState("");
  const [newWordDesc, setNewWordDesc] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);
  const [uploading, setUploading] = useState(false);

  // NEW: classes state and loading state
  const [classes, setClasses] = useState<string[]>(ALL_CLASSES);
  const [loadingClasses, setLoadingClasses] = useState(false);

  useEffect(() => {
    initializeTF();
    // Load classes on mount
    reloadClasses();

    return () => {
      if (model) {
        disposeModel();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initializeTF = async () => {
    await tf.ready();
    const backend = tf.getBackend();
    const memory = tf.memory();
    setBackendInfo(
      `Backend: ${backend} | Memory: ${(memory.numBytes / 1024 / 1024).toFixed(2)} MB`
    );
  };

  // NEW: Function to reload classes from API + static A-Z and 0-9
  const reloadClasses = async () => {
    setLoadingClasses(true);
    try {
      const res = await fetch("/api/dictionary?category=words");
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || `Failed to load classes (${res.status})`);
      }
      const words = await res.json();

      const alphabets = Array.from({ length: 26 }, (_, i) =>
        String.fromCharCode(65 + i)
      );
      const numbers = Array.from({ length: 10 }, (_, i) => i.toString());
      const wordNames = Array.isArray(words) ? words.map((w: any) => w.name) : [];

      const allClasses = [...alphabets, ...numbers, ...wordNames];
      setClasses(allClasses);
      setStatus(`✅ Loaded ${allClasses.length} classes (${wordNames.length} words)`);
    } catch (error: any) {
      setStatus(`❌ Error loading classes: ${error.message}`);
    } finally {
      setLoadingClasses(false);
    }
  };

  // Create Model feature removed as requested

  const handleTrainModel = async () => {
    if (!model) {
      setStatus("❌ Please load or create a model first");
      return;
    }

    setIsTraining(true);
    setStatus("🎓 Training model with synthetic data...");

    try {
      await trainModel(model, 10, 16);
      setStatus("✅ Training complete!");
    } catch (error: any) {
      setStatus(`❌ Training error: ${error.message}`);
    } finally {
      setIsTraining(false);
    }
  };

  const handleTestPrediction = async () => {
    if (!model) {
      setStatus("❌ Please load a model first");
      return;
    }

    setLoading(true);
    setStatus("🧪 Running test prediction...");

    try {
      // Create a random test image
      const testImage = tf.randomUniform([1, 224, 224, 3]);

      // Run prediction
      const prediction = (await model.predict(testImage)) as tf.Tensor;
      const predictionData = await prediction.data();
      const classIndex = prediction.argMax(-1).dataSync()[0];
      const confidence = predictionData[classIndex];

      setStatus(
        `✅ Test prediction: ${ALL_CLASSES[classIndex]} (confidence: ${(confidence * 100).toFixed(
          2
        )}%)`
      );

      // Clean up
      testImage.dispose();
      prediction.dispose();
    } catch (error: any) {
      setStatus(`❌ Test error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // UPDATED: Inline upload now reloads classes after success and resets file input
  const handleInlineUpload = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newWord.trim() || !files || files.length === 0) {
      setStatus("❌ Please enter a word and select at least one image");
      return;
    }

    try {
      setUploading(true);
      setStatus("📤 Uploading word and photos...");

      const form = new FormData();
      form.append("name", newWord.trim());
      if (newWordDesc.trim()) form.append("description", newWordDesc.trim());
      Array.from(files).forEach((f) => form.append("photos", f));

      const res = await fetch("/api/dictionary", { method: "POST", body: form });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || "Upload failed");
      }

      const created = await res.json();
      setStatus(`✅ Added "${created.name}" with ${files.length} photo(s)!`);

      // Clear form
      setNewWord("");
      setNewWordDesc("");
      setFiles(null);

      // Reset the file input
      const fileInput = document.querySelector(
        'input[type="file"]'
      ) as HTMLInputElement | null;
      if (fileInput) fileInput.value = "";

      // RELOAD CLASSES
      await reloadClasses();
    } catch (err: any) {
      setStatus(`❌ Upload error: ${err.message || err}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 dark:from-gray-900 dark:to-gray-800 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mt-[3px] mb-4">
          <BackButton />
        </div>

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">🤖 Model Management</h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Create, train, and manage your ISL recognition model
          </p>
        </div>

        {/* Backend Info */}
        <div className="bg-gray-800 text-green-400 font-mono text-sm p-4 rounded-lg mb-8">
          {backendInfo}
        </div>

        {/* Action Buttons */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <button
            onClick={handleTrainModel}
            disabled={loading || isTraining || !model}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 px-6 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
          >
            {isTraining ? "⏳ Training..." : "🎓 Train Model"}
          </button>

          <button
            onClick={handleTestPrediction}
            disabled={loading || isTraining || !model}
            className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-4 px-6 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
          >
            🧪 Test Prediction
          </button>
        </div>

        {/* Status */}
        {status && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mb-8 shadow-lg">
            <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">Status:</h3>
            <p className="text-gray-700 dark:text-gray-300 font-mono">{status}</p>
          </div>
        )}

        {/* Model Info (optional rendering) */}
        {modelInfo && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mb-8 shadow-lg">
            <h3 className="font-bold text-2xl text-gray-900 dark:text-white mb-4">Model Information</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Input Shape:</p>
                <p className="text-lg font-mono text-gray-900 dark:text-white">
                  {JSON.stringify(modelInfo.inputShape)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Output Shape:</p>
                <p className="text-lg font-mono text-gray-900 dark:text-white">
                  {JSON.stringify(modelInfo.outputShape)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Parameters:</p>
                <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                  {modelInfo.totalParams.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Trainable Parameters:</p>
                <p className="text-lg font-bold text-green-600 dark:text-green-400">
                  {modelInfo.trainableParams.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Number of Layers:</p>
                <p className="text-lg font-bold text-purple-600 dark:text-purple-400">
                  {modelInfo.layers}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Classes:</p>
                <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                  {classes.length}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Recognized Classes Section - UPDATED */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-2xl text-gray-900 dark:text-white">
              Recognized Classes ({classes.length})
            </h3>

            {/* Reload Button */}
            <button
              onClick={reloadClasses}
              disabled={loadingClasses}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold px-4 py-2 rounded-lg transition-colors"
            >
              {loadingClasses ? <>⏳ Loading...</> : <>🔄 Reload Classes</>}
            </button>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3">
            {classes.map((cls, idx) => (
              <div
                key={idx}
                className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-600 rounded-lg p-3 text-center font-bold text-gray-900 dark:text-white hover:shadow-lg transition-shadow"
                title={`Class ${idx}`}
              >
                {cls}
              </div>
            ))}
          </div>
        </div>

        {/* Inline Add Word + Photos (complete working form) */}
        <div
          id="inline-add-word"
          className="mt-8 bg-gradient-to-br from-green-50 to-emerald-100 dark:from-gray-800 dark:to-gray-700 rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            ➕ Add New Word with Photos
          </h3>

          <form onSubmit={handleInlineUpload} className="space-y-4">
            {/* Word Name Input */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                Word Name *
              </label>
              <input
                type="text"
                placeholder="e.g., Hospital"
                value={newWord}
                onChange={(e) => setNewWord(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-800 transition"
                required
              />
            </div>

            {/* Description Input (Optional) */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                Description (optional)
              </label>
              <input
                type="text"
                placeholder="e.g., Medical facility sign"
                value={newWordDesc}
                onChange={(e) => setNewWordDesc(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 dark:focus:ring-emerald-800 transition"
              />
            </div>

            {/* File Upload Input */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                Upload Photos * (Select multiple images)
              </label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => {
                  console.log("Files selected:", e.target.files);
                  setFiles(e.target.files);
                }}
                className="block w-full text-sm text-gray-700 dark:text-gray-200
                           file:mr-4 file:py-3 file:px-6
                           file:rounded-xl file:border-0
                           file:text-sm file:font-bold
                           file:bg-emerald-500 file:text-white
                           hover:file:bg-emerald-600
                           file:cursor-pointer
                           border-2 border-dashed border-gray-300 dark:border-gray-600
                           rounded-xl p-4
                           hover:border-emerald-500
                           cursor-pointer transition"
                required
              />
              {files && files.length > 0 && (
                <p className="mt-2 text-sm text-emerald-700 dark:text-emerald-300">
                  ✅ {files.length} file(s) selected
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex items-center gap-4">
              <button
                type="submit"
                disabled={uploading || !newWord.trim() || !files || files.length === 0}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold px-8 py-4 rounded-xl transition-all transform hover:scale-105 disabled:hover:scale-100 shadow-lg"
              >
                {uploading ? <>⏳ Uploading...</> : <>➕ Add Word + Photos</>}
              </button>

              {!newWord.trim() && (
                <p className="text-sm text-red-600">⚠️ Enter a word name</p>
              )}
              {newWord.trim() && (!files || files.length === 0) && (
                <p className="text-sm text-red-600">⚠️ Select at least 1 image</p>
              )}
            </div>

            {/* Helper text */}
            <p className="text-xs text-gray-600 dark:text-gray-400">
              💡 You can select multiple images at once (Ctrl+Click or Cmd+Click)
            </p>
          </form>
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6">
          <h3 className="font-bold text-xl text-blue-900 dark:text-blue-100 mb-4">📖 Instructions:</h3>
          <ol className="space-y-2 text-blue-800 dark:text-blue-200">
            <li>
              <strong>1.</strong> Ensure a model is loaded by the app automatically or from storage
            </li>
            <li>
              <strong>2.</strong> Click "Train Model" to train with synthetic data (demo purposes)
            </li>
            <li>
              <strong>3.</strong> Click "Test Prediction" to verify the model works
            </li>
            <li>
              <strong>4.</strong> Use the model in Translator and Interpreter pages
            </li>
          </ol>
          <p className="mt-4 text-sm text-blue-700 dark:text-blue-300">
            💡 <strong>Note:</strong> This creates a functional demo model. For production, train with real ISL
            gesture images for better accuracy.
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
}