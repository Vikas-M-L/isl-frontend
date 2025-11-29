# ISL Signs Directory

This directory contains Indian Sign Language (ISL) sign images organized by category.

## Directory Structure

```
signs/
├── alphabet/     # A-Z sign images
├── numbers/      # 0-9 sign images
└── words/        # Common words and phrases
```

## Image Requirements

- **Format:** PNG with transparent background (preferred) or JPG
- **Size:** 256x256 pixels minimum, 512x512 recommended
- **Naming:** Use lowercase for consistency
  - Alphabets: `a.png`, `b.png`, ..., `z.png`
  - Numbers: `0.png`, `1.png`, ..., `9.png`
  - Words: `hello.png`, `thanks.png`, `sorry.png`, etc.

## Creating Sign Images

### Option 1: Capture from Video
1. Use the **Interpreter** page to capture hand gestures
2. Take screenshots of the webcam feed
3. Crop and resize to appropriate dimensions
4. Save with proper naming convention

### Option 2: Use ISL Dataset
1. Download an ISL dataset (e.g., from Kaggle)
2. Extract representative images for each sign
3. Rename and organize according to structure above

### Option 3: Generate with MediaPipe
1. Record yourself performing signs with good lighting
2. Use MediaPipe to verify hand landmarks are detected
3. Extract frames and save as images

## Placeholder Images

Until you have real images, the app uses placeholder URLs:
- `https://via.placeholder.com/256x256?text=[SIGN]`

Replace these with actual ISL sign images for production use.

## Model Training Data

For training the ML model:
1. Create a `training_data/` folder outside `public/`
2. Organize images by class: `training_data/A/`, `training_data/B/`, etc.
3. Each class should have 100-500 images with variations:
   - Different hand positions
   - Various backgrounds
   - Different lighting conditions
   - Multiple people performing the sign

## Recommended Datasets

- [ISL Dataset on Kaggle](https://www.kaggle.com/search?q=indian+sign+language)
- [ASL Alphabet Dataset](https://www.kaggle.com/grassknoted/asl-alphabet) - adaptable
- Custom capture using the built-in webcam tools

## Attribution

If using external datasets, ensure proper attribution and license compliance.
