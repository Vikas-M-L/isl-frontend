# 🤟 ISL Translator - Indian Sign Language Recognition

A modern, full-stack web application for Indian Sign Language (ISL) translation and real-time sign recognition using AI/ML.

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-4.x-orange)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

- **🔤 Translator:** Convert text to ISL signs (alphabet & word modes)
- **📖 Dictionary:** Searchable ISL sign reference with 52+ signs
- **🎥 Interpreter:** Real-time sign recognition via webcam with AI
- **🤖 Model Management:** Create, train, and export ML models in-browser
- **🌓 Dark Mode:** Beautiful UI with theme switching
- **🎤 Voice I/O:** Text-to-speech output and voice input
- **📊 Visualization:** Hand landmark tracking with MediaPipe

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open browser
# Navigate to http://localhost:3000
```

### Create Your First Model

1. Navigate to **Model Management** page
2. Click **"Create New Model"**
3. Click **"Train Model"** (demo with synthetic data)
4. Click **"Test Prediction"** to verify
5. Start using in Translator and Interpreter!

## 📖 Full Documentation

See **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** for:
- Complete installation instructions
- Model training with real datasets
- Adding sign images
- Troubleshooting guide
- Deployment instructions

## 🏗️ Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **next-themes** - Dark mode support

### ML/AI
- **TensorFlow.js** - Browser-based machine learning
- **MediaPipe Hands** - Real-time hand tracking (21 landmarks)
- **Custom CNN** - 4-layer convolutional neural network

### Components
- **React Webcam** - Video capture
- **Web Speech API** - Voice input/output
- **IndexedDB** - Local model storage

## 📁 Project Structure

```
isl-translator-sprint/
├── src/
│   ├── app/                    # Next.js pages
│   │   ├── page.tsx           # Home page
│   │   ├── translator/        # Text-to-ISL
│   │   ├── dictionary/        # Sign reference
│   │   ├── interpreter/       # Live recognition
│   │   ├── model-management/  # ML model tools
│   │   └── api/               # API routes
│   ├── components/
│   │   ├── Navbar.tsx         # Navigation
│   │   └── WebcamCapture.tsx  # Video capture
│   └── lib/
│       ├── modelLoader.ts     # ML model utilities
│       ├── modelCreator.ts    # Model training
│       └── mediapipeHelper.ts # Hand detection
├── public/
│   ├── signs/                 # Sign images
│   │   ├── alphabet/          # A-Z
│   │   ├── numbers/           # 0-9
│   │   └── words/             # Common phrases
│   └── models/                # Trained models (optional)
└── SETUP_GUIDE.md             # Detailed documentation
```

## 🎯 Model Architecture

```
Input: 224×224×3 RGB Image
    ↓
Conv2D(32) → BatchNorm → MaxPool
    ↓
Conv2D(64) → BatchNorm → MaxPool
    ↓
Conv2D(128) → BatchNorm → MaxPool
    ↓
Conv2D(256) → BatchNorm → MaxPool
    ↓
GlobalAveragePooling2D
    ↓
Dense(512) → Dropout(0.5)
    ↓
Dense(256) → Dropout(0.3)
    ↓
Output: Softmax(52 classes)
```

**Classes:** A-Z (26) + 0-9 (10) + Common Words (16) = 52 total

## 🖼️ Adding Sign Images

Place ISL sign images in:
```
public/signs/alphabet/  → a.png, b.png, ..., z.png
public/signs/numbers/   → 0.png, 1.png, ..., 9.png
public/signs/words/     → hello.png, thanks.png, etc.
```

**Requirements:**
- Format: PNG (transparent) or JPG
- Size: 256×256 pixels minimum
- Naming: Lowercase

## 🎓 Training Your Own Model

### Browser Training (Quick Demo)
1. Use Model Management page
2. Trains with synthetic data
3. Good for testing, not production

### Python Training (Production)
```python
# See SETUP_GUIDE.md for full training script
python train_model.py  # Trains on training_data/ folder
```

Convert to TensorFlow.js:
```bash
tensorflowjs_converter --input_format=keras model.h5 public/models/
```

## 🌐 Browser Compatibility

✅ Chrome 90+, Edge 90+, Firefox 88+  
⚠️ Safari 14+ (limited WebGL)  
❌ IE 11 (not supported)

## 🤝 Contributing

Contributions welcome! Areas for contribution:
- More ISL signs and words
- Improved model accuracy
- Better UI/UX
- Mobile app version

## 📄 License

MIT License - See [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [TensorFlow.js](https://www.tensorflow.org/js) for browser ML
- [MediaPipe](https://google.github.io/mediapipe/) for hand tracking
- [ISLRTC](https://www.islrtc.nic.in/) for ISL resources

## 📞 Support

- 📖 Read [SETUP_GUIDE.md](./SETUP_GUIDE.md) for detailed help
- 🐛 Report issues on GitHub
- ⭐ Star this repo if you find it helpful!

---

**Made with ❤️ for the deaf and hard-of-hearing community**

**Start learning ISL today! 🚀🤟**
