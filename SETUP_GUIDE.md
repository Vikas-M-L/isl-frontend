# 🚀 ISL Translator Sprint - Complete Setup Guide

Welcome to the Indian Sign Language (ISL) Translator application! This guide will help you get up and running in minutes.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Running the Application](#running-the-application)
4. [Model Setup](#model-setup)
5. [Adding Sign Images](#adding-sign-images)
6. [Training Your Own Model](#training-your-own-model)
7. [Features Overview](#features-overview)
8. [Troubleshooting](#troubleshooting)

---

## ✅ What's Already Built

Your ISL Translator app comes with:

1. ✅ **Complete Pages**:
   - Home page with feature showcase
   - Translator (text-to-ISL with alphabet & word modes)
   - Dictionary (searchable ISL reference)
   - Interpreter (real-time sign recognition)
   - Model Management (create, train, test ML models)

2. ✅ **ML Pipeline**:
   - TensorFlow.js integration with WebGL backend
   - CNN model architecture (4 conv layers, ~15M parameters)
   - MediaPipe Hands for landmark detection
   - Real-time webcam prediction
   - Model export/import functionality

3. ✅ **UI Features**:
   - Dark mode with system preference detection
   - Responsive navigation
   - Real-time hand landmark visualization
---

## 📦 Prerequisites

- **Node.js** 18.x or higher ([Download](https://nodejs.org/))
- **npm** or **yarn** package manager
- **Modern web browser** with WebGL support (Chrome, Edge, Firefox)
- **Webcam** (for Interpreter feature)
- **Good lighting** (for better hand detection)

---

## 🎬 Installation & Running

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

The app will be available at: **http://localhost:3000**

### 3. Build for Production
```bash
npm run build
npm start
```

---

## 🤖 Model Setup (5 Minutes Quick Start)

### Option 1: Use Built-in Model Creator (Recommended)

1. **Navigate to Model Management:**
   - Open http://localhost:3000/model-management
   - Or click "Model" in the navigation bar

2. **Create New Model:**
   - Click **"🔨 Create New Model"**
   - Wait 10-30 seconds for initialization
   - Model architecture will be displayed

3. **Train with Demo Data:**
   - Click **"🎓 Train Model"**
   - Trains with synthetic data (10 epochs)
   - Takes 2-5 minutes

4. **Test Predictions:**
   - Click **"🧪 Test Prediction"**
   - Verifies model works correctly

5. **Export Model:**
   - Click **"📦 Export Model"**
   - Downloads model files for production

### Option 2: Use Pre-trained Model

If you have a trained model:

1. Convert to TensorFlow.js format:
```bash
pip install tensorflowjs
tensorflowjs_converter --input_format=keras model.h5 public/models/
```

2. Place files in `/public/models/`:
```
public/models/
  ├── model.json
  └── group1-shard1of1.bin (or multiple shards)
```

3. Update `src/lib/modelLoader.ts`:
```typescript
export async function loadModel(): Promise<tf.LayersModel> {
  try {
    const model = await tf.loadLayersModel('/models/model.json');
    console.log('✅ Custom model loaded');
    return model;
  } catch (error) {
    console.log('⚠️ Using fallback model');
    return createFallbackModel();
  }
}
```

### Model Architecture

The CNN model includes:
- **Input:** 224x224x3 RGB images
- **Layers:** Conv2D(32→64→128→256) + BatchNorm + MaxPool
- **Output:** 52 classes (26 letters + 10 numbers + 16 words)
- **Parameters:** ~15 million trainable
- **Activation:** ReLU → Softmax

---

## 🖼️ Adding Sign Images

### Directory Structure

```
public/signs/
├── alphabet/      # A.png, B.png, ..., Z.png
├── numbers/       # 0.png, 1.png, ..., 9.png
└── words/         # hello.png, thanks.png, etc.
```

### Image Requirements

- **Format:** PNG (transparent background preferred) or JPG
- **Size:** 256x256 pixels minimum, 512x512 recommended
- **Naming:** Lowercase, e.g., `a.png`, `hello.png`
- **Background:** Clean, neutral for best results

### Getting Sign Images

#### Option A: Download ISL Dataset
1. Visit [Kaggle ISL Datasets](https://www.kaggle.com/search?q=indian+sign+language)
2. Download and extract
3. Rename to match our convention
4. Copy to `public/signs/`

#### Option B: Capture Your Own
1. Go to **Interpreter** page
2. Enable webcam
3. Perform signs with clear hand positioning
4. Take screenshots
5. Crop and save to appropriate folders

#### Option C: Use Placeholders (Development)
The app uses placeholder images by default:
```
https://via.placeholder.com/256x256?text=A
```

---

## 🎯 Training Your Own Model

### Prepare Training Data

Create a training directory structure:

```
training_data/
├── A/          # 100-500 images of sign "A"
├── B/          # 100-500 images of sign "B"
├── ...
└── Z/
```

**Image requirements:**
- 100-500 images per class
- Multiple people performing signs
- Various backgrounds and lighting conditions
- Different hand positions and angles
- 224x224 pixels (will be auto-resized)

### Training Methods

#### Method 1: Browser-based (Easy)

1. Navigate to `/model-management`
2. Click "Create New Model"
3. Use "Train Model" with synthetic data
4. Export when satisfied

**Note:** Browser training is limited. For production, use Python.

#### Method 2: Python Training (Recommended)

Create `train_model.py`:

```python
import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator

# Data augmentation
datagen = ImageDataGenerator(
    rescale=1./255,
    rotation_range=20,
    width_shift_range=0.2,
    height_shift_range=0.2,
    shear_range=0.2,
    zoom_range=0.2,
    horizontal_flip=True,
    validation_split=0.2
)

# Load data
train_gen = datagen.flow_from_directory(
    'training_data/',
    target_size=(224, 224),
    batch_size=32,
    class_mode='categorical',
    subset='training'
)

val_gen = datagen.flow_from_directory(
    'training_data/',
    target_size=(224, 224),
    batch_size=32,
    class_mode='categorical',
    subset='validation'
)

# Build model (matches browser architecture)
model = tf.keras.Sequential([
    # Block 1
    tf.keras.layers.Conv2D(32, 3, activation='relu', input_shape=(224, 224, 3)),
    tf.keras.layers.BatchNormalization(),
    tf.keras.layers.MaxPooling2D(2),
    
    # Block 2
    tf.keras.layers.Conv2D(64, 3, activation='relu'),
    tf.keras.layers.BatchNormalization(),
    tf.keras.layers.MaxPooling2D(2),
    
    # Block 3
    tf.keras.layers.Conv2D(128, 3, activation='relu'),
    tf.keras.layers.BatchNormalization(),
    tf.keras.layers.MaxPooling2D(2),
    
    # Block 4
    tf.keras.layers.Conv2D(256, 3, activation='relu'),
    tf.keras.layers.BatchNormalization(),
    tf.keras.layers.MaxPooling2D(2),
    
    # Dense layers
    tf.keras.layers.GlobalAveragePooling2D(),
    tf.keras.layers.Dense(512, activation='relu'),
    tf.keras.layers.Dropout(0.5),
    tf.keras.layers.Dense(256, activation='relu'),
    tf.keras.layers.Dropout(0.3),
    tf.keras.layers.Dense(52, activation='softmax')  # 52 classes
])

# Compile
model.compile(
    optimizer='adam',
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

# Train
history = model.fit(
    train_gen,
    epochs=50,
    validation_data=val_gen,
    callbacks=[
        tf.keras.callbacks.EarlyStopping(patience=5, restore_best_weights=True),
        tf.keras.callbacks.ModelCheckpoint('best_model.keras', save_best_only=True)
    ]
)

# Convert to TensorFlow.js
import tensorflowjs as tfjs
tfjs.converters.save_keras_model(model, 'public/models/')

print('✅ Model trained and converted!')
```

Run training:
```bash
pip install tensorflow tensorflowjs pillow
python train_model.py
```

---

## 🎨 Features Overview

### 1. Home Page (`/`)
- Welcome screen with animated feature cards
- Quick navigation
- Dark mode toggle

### 2. Translator (`/translator`)
- **Alphabet Mode:** Spells words letter by letter
- **Word Mode:** Complete sign for phrases
- Character limit: 50 (alphabet) / 200 (word)
- Visual grid display
- Download option

### 3. Dictionary (`/dictionary`)
- Browse all 52 ISL signs
- Category filters (Alphabets, Numbers, Words)
- Real-time search
- Visual reference cards

### 4. Interpreter (`/interpreter`)
- **Real-time recognition** via webcam
- **Hand landmark visualization** (21 points per hand)
- **AI enhancement** toggle
- **Text-to-speech** output
- **Voice input** for sign requests
- **Translation history** tracking
- **FPS counter** and confidence scores

### 5. Model Management (`/model-management`)
- Create new models
- Train with demo/real data
- Test predictions
- Export for deployment
- View architecture details
- Monitor TensorFlow.js backend

---

## 🔧 Troubleshooting

**Problem**: Theme toggle doesn't work

**Solution**:
1. Wait for page to fully load (hydration)
2. Check browser localStorage
3. Try hard refresh (Ctrl+F5)

## 📊 Performance Optimization

### For Better FPS

Edit `/src/components/WebcamCapture.tsx`:

```typescript
// Line 123: Adjust prediction interval
predictionIntervalRef.current = setInterval(runPrediction, 100); // 10 FPS
// Change to 200 for 5 FPS (better performance)
```

### For Smaller Model Size

Quantize your model before conversion:

```python
import tensorflow as tf

converter = tf.lite.TFLiteConverter.from_keras_model(model)
converter.optimizations = [tf.lite.Optimize.DEFAULT]
tflite_model = converter.convert()
```

Then convert quantized model to TensorFlow.js.

## 🎨 Customization

### Change Colors

Edit Tailwind classes in components:
- Blue theme: `bg-blue-600` → `bg-purple-600`
- Gradients: `from-blue-50 to-indigo-100`

### Add New Routes

Create new page:
```bash
# Create new route
mkdir src/app/profile
# Create page component
echo '' > src/app/profile/page.tsx
```

### Update Navbar Links

Edit `/src/components/Navbar.tsx` to add new links.

## 📱 Mobile Responsive

The app is fully responsive:
- ✅ Tablet: Grid layouts adjust
- ✅ Mobile: Single column, hamburger menu
- ✅ Touch: All buttons are touch-friendly

## 🚢 Deployment

### Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Environment Variables

No env variables needed for basic functionality.

For production:
- Add analytics
- Add error tracking (Sentry)
- Add database (if storing user data)

## 📚 Key Files to Understand

| File | Purpose |
|------|---------|
| `src/app/page.tsx` | Home page with feature cards |
| `src/app/translator/page.tsx` | Text-to-sign translation UI |
| `src/app/dictionary/page.tsx` | Searchable sign database |
| `src/app/interpreter/page.tsx` | Webcam recognition with AI |
| `src/components/WebcamCapture.tsx` | Main ML inference component |
| `src/lib/modelLoader.ts` | TensorFlow.js utilities |
| `src/lib/mediapipeHelper.ts` | Hand detection utilities |
| `src/app/api/translate/route.ts` | Translation API endpoint |

## ⚡ Quick Commands

```bash
# Development
npm run dev

# Build for production
---

## 🔧 Troubleshooting

### Model Loading Issues

**Problem:** "Error loading model" in console
- **Solution:** Go to `/model-management` and create a new model
- **Solution:** Check browser supports WebGL (type `chrome://gpu` in Chrome)

**Problem:** Low prediction confidence (<30%)
- **Solution:** Improve lighting conditions
- **Solution:** Ensure hands are clearly visible and centered
- **Solution:** Train model with real ISL dataset

**Problem:** Slow predictions
- **Solution:** Verify WebGL backend is active (shown on Model page)
- **Solution:** Use GPU-enabled browser (Chrome recommended)
- **Solution:** Reduce video resolution if needed

### Webcam Issues

**Problem:** "Camera not accessible"
- **Solution:** Grant camera permissions in browser settings
- **Solution:** Use HTTPS or localhost (HTTP only on localhost)
- **Solution:** Close other apps using the webcam
- **Solution:** Try different browser

**Problem:** Hand landmarks not appearing
- **Solution:** Ensure good lighting (front-facing preferred)
- **Solution:** Keep hands in frame and clearly visible
- **Solution:** Adjust MediaPipe confidence threshold in code
- **Solution:** Try slower, deliberate hand movements

### Image Display Issues

**Problem:** Placeholder images shown
- **Solution:** Add real images to `public/signs/` folders
- **Solution:** Check filename matches API response (lowercase)
- **Solution:** Verify image paths are correct
- **Solution:** Check browser Network tab for 404 errors

**Problem:** Images not loading
- **Solution:** Restart dev server after adding images
- **Solution:** Clear browser cache (Ctrl+Shift+R)
- **Solution:** Check image file extensions (.png, .jpg)

### Build Errors

**Problem:** TypeScript compilation errors
- **Solution:** Run `npm install` to ensure all deps installed
- **Solution:** Delete `.next` folder and rebuild
- **Solution:** Check `tsconfig.json` paths configuration

**Problem:** "Module not found"
- **Solution:** Verify imports use `@/` alias for src folder
- **Solution:** Restart TypeScript server in VS Code
- **Solution:** Check file exists at specified path

### Dark Mode Issues

**Problem:** Theme not persisting
- **Solution:** Check browser allows localStorage
- **Solution:** Clear browser data and retry
- **Solution:** Verify next-themes is properly installed

---

## 🎯 Performance Optimization

### For Better Accuracy
1. **Lighting:** Use bright, even lighting (avoid shadows)
2. **Background:** Plain, neutral background works best
3. **Hand Position:** Center hands in frame, palms facing camera
4. **Training Data:** More diverse training images = better accuracy
5. **Image Quality:** Higher resolution images improve recognition

### For Better Speed
1. **Enable WebGL:** Essential for fast TensorFlow.js inference
2. **Reduce Resolution:** Lower webcam resolution if laggy
3. **Optimize Model:** Use quantization or pruning for smaller model
4. **GPU Acceleration:** Use GPU-enabled device if available

---

## 📚 Additional Resources

### Documentation
- [TensorFlow.js Guide](https://www.tensorflow.org/js/guide)
- [MediaPipe Hands](https://google.github.io/mediapipe/solutions/hands.html)
- [Next.js App Router](https://nextjs.org/docs/app)

### ISL Resources
- [ISLRTC - Official ISL Resource](https://www.islrtc.nic.in/)
- [ISL Dictionary](https://indiansignlanguage.org/)
- [Kaggle ISL Datasets](https://www.kaggle.com/search?q=indian+sign+language)

---

## 🚀 Deployment

### Deploy to Vercel (Recommended)
1. Push to GitHub
2. Import repository in Vercel
3. Auto-detects Next.js configuration
4. Click "Deploy"

### Self-Hosted
```bash
npm run build
npm start
```

---

## 🎉 Quick Start Checklist

- [ ] ✅ Installed dependencies (`npm install`)
- [ ] ✅ Started dev server (`npm run dev`)
- [ ] ✅ Opened http://localhost:3000
- [ ] ✅ Created model at `/model-management`
- [ ] ✅ Trained with demo data
- [ ] ✅ Tested prediction successfully
- [ ] ✅ Explored Translator page
- [ ] ✅ Browsed Dictionary page
- [ ] ✅ Enabled webcam on Interpreter page
- [ ] ✅ Saw hand landmarks in real-time
- [ ] ✅ Got first sign prediction!

---

**Congratulations! Your ISL Translator is ready! 🚀🤟**
