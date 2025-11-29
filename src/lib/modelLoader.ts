'use client';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';

let modelCache: tf.LayersModel | null = null;
let fallbackModel: tf.LayersModel | null = null;

// ISL Alphabet and common words mapping
export const ISL_CLASSES = {
  alphabets: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 
              'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'],
  numbers: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
  words: ['Afraid', 'Agree', 'Assistance', 'Bad', 'Become', 'College', 'Doctor', 
          'From', 'Hello', 'Help', 'No', 'Pain', 'Please', 'Pray', 'Secondary', 
          'Skin', 'Small', 'Specific', 'Sorry', 'Stand', 'Stop', 'Thank You', 
          'Today', 'Warn', 'Which', 'Work', 'Yes', 'You']
};

export const ALL_CLASSES = [
  ...ISL_CLASSES.alphabets,
  ...ISL_CLASSES.numbers,
  ...ISL_CLASSES.words
];

/**
 * Create a simple CNN model for ISL recognition
 * This creates a fallback model if pretrained model is not available
 */
async function createFallbackModel(): Promise<tf.LayersModel> {
  console.log('🔨 Creating fallback CNN model...');
  
  const model = tf.sequential({
    layers: [
      // Input layer - expecting 224x224x3 images
      tf.layers.conv2d({
        inputShape: [224, 224, 3],
        filters: 32,
        kernelSize: 3,
        activation: 'relu',
        padding: 'same'
      }),
      tf.layers.maxPooling2d({ poolSize: 2 }),
      
      tf.layers.conv2d({
        filters: 64,
        kernelSize: 3,
        activation: 'relu',
        padding: 'same'
      }),
      tf.layers.maxPooling2d({ poolSize: 2 }),
      
      tf.layers.conv2d({
        filters: 128,
        kernelSize: 3,
        activation: 'relu',
        padding: 'same'
      }),
      tf.layers.maxPooling2d({ poolSize: 2 }),
      
      tf.layers.flatten(),
      
      tf.layers.dense({
        units: 256,
        activation: 'relu'
      }),
      tf.layers.dropout({ rate: 0.5 }),
      
      tf.layers.dense({
        units: ALL_CLASSES.length,
        activation: 'softmax'
      })
    ]
  });

  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: 'categoricalCrossentropy',
    metrics: ['accuracy']
  });

  console.log('✅ Fallback model created');
  return model;
}

/**
 * Load the trained ISL model from the public directory
 * Model should be in TensorFlow.js format (model.json)
 */
export async function loadModel(): Promise<tf.LayersModel | null> {
  try {
    // Return cached model if already loaded
    if (modelCache) {
      console.log('✅ Using cached model');
      return modelCache;
    }

    console.log('📥 Loading ISL model...');
    
    // Set TensorFlow.js backend
    await tf.ready();
    await tf.setBackend('webgl');
    
    console.log('✅ TensorFlow.js backend ready:', tf.getBackend());
    
    // Note: Browser-side TF.js model loading is disabled.
    // Use the FastAPI backend endpoints /detect/alphabet and /detect/number instead.
    // If you have a valid TF.js model file, place it at public/models/isl-model.json
    // and uncomment the code below.
    
    // try {
    //   const model = await tf.loadLayersModel('/models/isl-model.json');
    //   modelCache = model;
    //   console.log('✅ Pretrained model loaded successfully');
    //   return model;
    // } catch (loadError) {
    //   console.warn('⚠️ Could not load pretrained model, using fallback:', loadError);
    // }
    
    // Create fallback model (used for testing)
    if (!fallbackModel) {
      fallbackModel = await createFallbackModel();
    }
    modelCache = fallbackModel;
    console.warn('⚠️ Using fallback model. For real predictions, call FastAPI /detect endpoints.');
    return fallbackModel;
  } catch (error) {
    console.error('❌ Error initializing model:', error);
    return null;
  }
}

/**
 * Preprocess image data for model prediction
 */
export function preprocessImage(imageData: ImageData | HTMLVideoElement | HTMLCanvasElement, targetSize: [number, number] = [224, 224]): tf.Tensor {
  return tf.tidy(() => {
    let tensor: tf.Tensor3D;
    
    if (imageData instanceof ImageData) {
      tensor = tf.browser.fromPixels(imageData);
    } else {
      tensor = tf.browser.fromPixels(imageData);
    }
    
    // Resize to model's expected input size
    const resized = tf.image.resizeBilinear(tensor, targetSize);
    
    // Normalize pixel values to [0, 1]
    const normalized = resized.div(255.0);
    
    // Add batch dimension
    const batched = normalized.expandDims(0);
    
    return batched as tf.Tensor;
  });
}

/**
 * Run prediction on a video frame
 */
export async function predictFromVideo(
  video: HTMLVideoElement,
  model: tf.LayersModel
): Promise<{ class: number; confidence: number; label: string } | null> {
  try {
    const tensor = tf.tidy(() => {
      // Capture frame from video
      const frame = tf.browser.fromPixels(video);
      
      // Resize and normalize
      const resized = tf.image.resizeBilinear(frame, [224, 224]);
      const normalized = resized.div(255.0);
      const batched = normalized.expandDims(0);
      
      return batched;
    });

    // Run prediction
    const prediction = await model.predict(tensor) as tf.Tensor;
    const predictionData = await prediction.data();
    
    // Get class with highest probability
    const classIndex = prediction.argMax(-1).dataSync()[0];
    const confidence = predictionData[classIndex];
    
    // Map class index to label
    const label = getClassLabel(classIndex);
    
    // Clean up tensors
    tensor.dispose();
    prediction.dispose();
    
    // Only return prediction if confidence is above threshold
    if (confidence > 0.3) {
      return {
        class: classIndex,
        confidence: confidence,
        label: label
      };
    }
    
    return null;
  } catch (error) {
    console.error('Prediction error:', error);
    return null;
  }
}

/**
 * Run prediction on a video frame but restrict the result to a specific category subset
 */
export async function predictFromVideoRestricted(
  video: HTMLVideoElement,
  model: tf.LayersModel,
  category: 'alphabets' | 'numbers' | 'words'
): Promise<{ class: number; confidence: number; label: string } | null> {
  try {
    const tensor = tf.tidy(() => {
      const frame = tf.browser.fromPixels(video);
      const resized = tf.image.resizeBilinear(frame, [224, 224]);
      const normalized = resized.div(255.0);
      const batched = normalized.expandDims(0);
      return batched;
    });

    const prediction = await model.predict(tensor) as tf.Tensor;
    const probs = Array.from(await prediction.data());

    // Determine allowed index range based on how ALL_CLASSES is constructed
    const alphaStart = 0;
    const alphaEndExclusive = ISL_CLASSES.alphabets.length; // 26
    const numStart = alphaEndExclusive;
    const numEndExclusive = numStart + ISL_CLASSES.numbers.length; // 26 + 10
    const wordStart = numEndExclusive;
    const wordEndExclusive = ALL_CLASSES.length;

    let start = 0, end = ALL_CLASSES.length;
    if (category === 'alphabets') { start = alphaStart; end = alphaEndExclusive; }
    else if (category === 'numbers') { start = numStart; end = numEndExclusive; }
    else { start = wordStart; end = wordEndExclusive; }

    // Find argmax within [start, end)
    let bestIndex = start;
    let bestProb = -Infinity;
    for (let i = start; i < end; i++) {
      if (probs[i] > bestProb) {
        bestProb = probs[i];
        bestIndex = i;
      }
    }

    const label = getClassLabel(bestIndex);

    tensor.dispose();
    prediction.dispose();

    if (bestProb > 0.3) {
      return { class: bestIndex, confidence: bestProb, label };
    }
    return null;
  } catch (error) {
    console.error('Restricted prediction error:', error);
    return null;
  }
}

/**
 * Run prediction on an image or canvas element with category restriction
 */
export async function predictFromImageRestricted(
  image: HTMLImageElement | HTMLCanvasElement,
  model: tf.LayersModel,
  category: 'alphabets' | 'numbers' | 'words'
): Promise<{ class: number; confidence: number; label: string } | null> {
  try {
    const tensor = tf.tidy(() => {
      const frame = tf.browser.fromPixels(image);
      const resized = tf.image.resizeBilinear(frame, [224, 224]);
      const normalized = resized.div(255.0);
      const batched = normalized.expandDims(0);
      return batched;
    });

    const prediction = await model.predict(tensor) as tf.Tensor;
    const probs = Array.from(await prediction.data());

    // Determine allowed index range based on how ALL_CLASSES is constructed
    const alphaStart = 0;
    const alphaEndExclusive = ISL_CLASSES.alphabets.length;
    const numStart = alphaEndExclusive;
    const numEndExclusive = numStart + ISL_CLASSES.numbers.length;
    const wordStart = numEndExclusive;
    const wordEndExclusive = ALL_CLASSES.length;

    let start = 0, end = ALL_CLASSES.length;
    if (category === 'alphabets') { start = alphaStart; end = alphaEndExclusive; }
    else if (category === 'numbers') { start = numStart; end = numEndExclusive; }
    else { start = wordStart; end = wordEndExclusive; }

    let bestIndex = start;
    let bestProb = -Infinity;
    for (let i = start; i < end; i++) {
      if (probs[i] > bestProb) {
        bestProb = probs[i];
        bestIndex = i;
      }
    }

    const label = getClassLabel(bestIndex);

    tensor.dispose();
    prediction.dispose();

    if (bestProb > 0.3) {
      return { class: bestIndex, confidence: bestProb, label };
    }
    return null;
  } catch (err) {
    console.error('Image restricted prediction error:', err);
    return null;
  }
}

/**
 * Process frame with hand landmarks from MediaPipe
 */
export async function predictFromLandmarks(
  landmarks: number[],
  model: tf.LayersModel
): Promise<{ class: number; confidence: number; label: string } | null> {
  try {
    // Create tensor from landmarks
    const tensor = tf.tensor2d([landmarks]);
    
    // Run prediction
    const prediction = await model.predict(tensor) as tf.Tensor;
    const predictionData = await prediction.data();
    
    // Get class with highest probability
    const classIndex = prediction.argMax(-1).dataSync()[0];
    const confidence = predictionData[classIndex];
    
    // Map class index to label
    const label = getClassLabel(classIndex);
    
    // Clean up tensors
    tensor.dispose();
    prediction.dispose();
    
    if (confidence > 0.3) {
      return {
        class: classIndex,
        confidence: confidence,
        label: label
      };
    }
    
    return null;
  } catch (error) {
    console.error('Landmark prediction error:', error);
    return null;
  }
}

/**
 * Map class index to ISL sign label
 */
function getClassLabel(classIndex: number): string {
  if (classIndex >= 0 && classIndex < ALL_CLASSES.length) {
    return ALL_CLASSES[classIndex];
  }
  return 'Unknown';
}

/**
 * Get model summary
 */
export function getModelSummary(model: tf.LayersModel): string {
  const summary: string[] = [];
  summary.push('Model Architecture:');
  summary.push(`Input Shape: ${model.inputs[0].shape}`);
  summary.push(`Output Shape: ${model.outputs[0].shape}`);
  summary.push(`Total Classes: ${ALL_CLASSES.length}`);
  summary.push(`Trainable: ${model.trainable}`);
  return summary.join('\n');
}

/**
 * Clear model cache and free memory
 */
export function disposeModel(): void {
  if (modelCache) {
    modelCache.dispose();
    modelCache = null;
    console.log('🗑️ Model disposed');
  }
  if (fallbackModel) {
    fallbackModel.dispose();
    fallbackModel = null;
  }
}

/**
 * Generate synthetic training data for demo purposes
 */
export async function generateSyntheticData(numSamples: number = 10) {
  console.log('🎲 Generating synthetic training data...');
  
  const images: tf.Tensor[] = [];
  const labels: tf.Tensor[] = [];
  
  for (let i = 0; i < numSamples; i++) {
    // Random 224x224x3 image
    const image = tf.randomUniform([224, 224, 3]);
    images.push(image);
    
    // Random label (one-hot encoded)
    const classIndex = Math.floor(Math.random() * ALL_CLASSES.length);
    const label = tf.oneHot(classIndex, ALL_CLASSES.length);
    labels.push(label);
  }
  
  const xs = tf.stack(images);
  const ys = tf.stack(labels);
  
  // Clean up individual tensors
  images.forEach(t => t.dispose());
  labels.forEach(t => t.dispose());
  
  return { xs, ys };
}

/**
 * Fine-tune model with user data (optional feature)
 */
export async function fineTuneModel(
  model: tf.LayersModel,
  trainingData: { xs: tf.Tensor; ys: tf.Tensor },
  epochs: number = 5
): Promise<void> {
  console.log('🎓 Fine-tuning model...');
  
  await model.fit(trainingData.xs, trainingData.ys, {
    epochs: epochs,
    batchSize: 8,
    validationSplit: 0.2,
    callbacks: {
      onEpochEnd: (epoch, logs) => {
        console.log(`Epoch ${epoch + 1}: loss = ${logs?.loss.toFixed(4)}, accuracy = ${logs?.acc.toFixed(4)}`);
      }
    }
  });
  
  console.log('✅ Fine-tuning complete');
}
