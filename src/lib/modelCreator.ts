'use client';
import * as tf from '@tensorflow/tfjs';
import { ALL_CLASSES } from './modelLoader';

/**
 * Create and save a simple ISL recognition model
 * This creates a basic CNN model that can be used immediately
 */
export async function createAndSaveModel(): Promise<void> {
  console.log('🔨 Creating ISL recognition model...');

  // Create the model architecture
  const model = tf.sequential({
    layers: [
      // Convolutional layers for feature extraction
      tf.layers.conv2d({
        inputShape: [224, 224, 3],
        filters: 32,
        kernelSize: 3,
        activation: 'relu',
        padding: 'same',
        name: 'conv1'
      }),
      tf.layers.batchNormalization({ name: 'bn1' }),
      tf.layers.maxPooling2d({ poolSize: 2, name: 'pool1' }),
      
      tf.layers.conv2d({
        filters: 64,
        kernelSize: 3,
        activation: 'relu',
        padding: 'same',
        name: 'conv2'
      }),
      tf.layers.batchNormalization({ name: 'bn2' }),
      tf.layers.maxPooling2d({ poolSize: 2, name: 'pool2' }),
      
      tf.layers.conv2d({
        filters: 128,
        kernelSize: 3,
        activation: 'relu',
        padding: 'same',
        name: 'conv3'
      }),
      tf.layers.batchNormalization({ name: 'bn3' }),
      tf.layers.maxPooling2d({ poolSize: 2, name: 'pool3' }),
      
      tf.layers.conv2d({
        filters: 256,
        kernelSize: 3,
        activation: 'relu',
        padding: 'same',
        name: 'conv4'
      }),
      tf.layers.batchNormalization({ name: 'bn4' }),
      tf.layers.globalAveragePooling2d({ name: 'gap' }),
      
      // Dense layers for classification
      tf.layers.dense({
        units: 512,
        activation: 'relu',
        kernelRegularizer: tf.regularizers.l2({ l2: 0.01 }),
        name: 'fc1'
      }),
      tf.layers.dropout({ rate: 0.5, name: 'dropout1' }),
      
      tf.layers.dense({
        units: 256,
        activation: 'relu',
        kernelRegularizer: tf.regularizers.l2({ l2: 0.01 }),
        name: 'fc2'
      }),
      tf.layers.dropout({ rate: 0.3, name: 'dropout2' }),
      
      // Output layer
      tf.layers.dense({
        units: ALL_CLASSES.length,
        activation: 'softmax',
        name: 'output'
      })
    ]
  });

  // Compile the model
  model.compile({
    optimizer: tf.train.adam(0.001),
    loss: 'categoricalCrossentropy',
    metrics: ['accuracy']
  });

  console.log('✅ Model created successfully');
  console.log('Model Summary:');
  model.summary();

  // Save the model to browser storage
  try {
    await model.save('indexeddb://isl-model');
    console.log('✅ Model saved to IndexedDB');
  } catch (error) {
    console.error('❌ Error saving model:', error);
  }

  return;
}

/**
 * Load model from IndexedDB
 */
export async function loadModelFromStorage(): Promise<tf.LayersModel | null> {
  try {
    console.log('📥 Loading model from IndexedDB...');
    const model = await tf.loadLayersModel('indexeddb://isl-model');
    console.log('✅ Model loaded from storage');
    return model;
  } catch (error) {
    console.warn('⚠️ Could not load model from storage:', error);
    return null;
  }
}

/**
 * Generate synthetic training data for the model
 */
async function generateTrainingData(numSamples: number = 100) {
  console.log(`🎲 Generating ${numSamples} synthetic training samples...`);
  
  const images: tf.Tensor4D[] = [];
  const labels: number[] = [];
  
  for (let i = 0; i < numSamples; i++) {
    // Generate random image with some patterns
    const classIndex = Math.floor(Math.random() * ALL_CLASSES.length);
    
    // Create a simple pattern based on class
    const image = tf.tidy(() => {
      const base = tf.randomUniform([224, 224, 3], 0, 0.5);
      const pattern = tf.fill([224, 224, 3], classIndex / ALL_CLASSES.length);
      return base.add(pattern.mul(0.5));
    });
    
    images.push(image as tf.Tensor4D);
    labels.push(classIndex);
  }
  
  // Stack images
  const xs = tf.stack(images);
  
  // Convert labels to one-hot encoding
  const ys = tf.oneHot(labels, ALL_CLASSES.length);
  
  // Clean up individual tensors
  images.forEach(img => img.dispose());
  
  return { xs, ys };
}

/**
 * Train the model with synthetic data
 */
export async function trainModel(
  model: tf.LayersModel,
  epochs: number = 10,
  batchSize: number = 16
): Promise<void> {
  console.log('🎓 Training model...');
  
  // Generate training data
  const trainingData = await generateTrainingData(200);
  const validationData = await generateTrainingData(50);
  
  // Train the model
  const history = await model.fit(trainingData.xs, trainingData.ys, {
    epochs: epochs,
    batchSize: batchSize,
    validationData: [validationData.xs, validationData.ys],
    shuffle: true,
    callbacks: {
      onEpochEnd: (epoch, logs) => {
        console.log(
          `Epoch ${epoch + 1}/${epochs}: ` +
          `loss=${logs?.loss.toFixed(4)}, ` +
          `acc=${logs?.acc.toFixed(4)}, ` +
          `val_loss=${logs?.val_loss.toFixed(4)}, ` +
          `val_acc=${logs?.val_acc.toFixed(4)}`
        );
      },
      onTrainEnd: () => {
        console.log('✅ Training complete!');
      }
    }
  });
  
  // Clean up
  trainingData.xs.dispose();
  trainingData.ys.dispose();
  validationData.xs.dispose();
  validationData.ys.dispose();
  
  // Save the trained model
  await model.save('indexeddb://isl-model-trained');
  console.log('✅ Trained model saved');
}

/**
 * Export model to downloadable format
 */
export async function exportModel(model: tf.LayersModel): Promise<void> {
  console.log('📦 Exporting model...');
  
  try {
    await model.save('downloads://isl-model');
    console.log('✅ Model exported successfully');
  } catch (error) {
    console.error('❌ Error exporting model:', error);
  }
}

/**
 * Get model information
 */
export function getModelInfo(model: tf.LayersModel): {
  inputShape: (number | null)[];
  outputShape: (number | null)[];
  totalParams: number;
  trainableParams: number;
  layers: number;
} {
  const inputShape = model.inputs[0].shape;
  const outputShape = model.outputs[0].shape;
  
  let totalParams = 0;
  let trainableParams = 0;
  
  model.layers.forEach(layer => {
    const weights = layer.getWeights();
    weights.forEach(weight => {
      const params = weight.size;
      totalParams += params;
      if (layer.trainable) {
        trainableParams += params;
      }
    });
  });
  
  return {
    inputShape,
    outputShape,
    totalParams,
    trainableParams,
    layers: model.layers.length
  };
}
