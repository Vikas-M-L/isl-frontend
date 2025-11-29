# 📸 Quick Guide: Add Photos to ISL Dictionary

## ✅ What You Need to Do

### **STEP 1: Get ISL Sign Images (64 total)**

You need **64 images** total:
- 26 alphabet signs (A-Z)
- 10 number signs (0-9)  
- 28 word signs

### **STEP 2: Place Images in These Folders**

```
📁 d:\projects\mainprj\isl-translator-sprint\public\signs\
   ├── 📁 alphabet\     ← Put 26 images here (a.png to z.png)
   ├── 📁 numbers\      ← Put 10 images here (0.png to 9.png)
   └── 📁 words\        ← Put 28 images here (hello.png, etc.)
```

### **STEP 3: Name Files EXACTLY Like This**

**Alphabets (lowercase):**
```
a.png, b.png, c.png ... z.png
```

**Numbers:**
```
0.png, 1.png, 2.png ... 9.png
```

**Words (use underscores for spaces):**
```
hello.png
thank_you.png
sorry.png
please.png
yes.png
no.png
help.png
stop.png
afraid.png
agree.png
assistance.png
bad.png
become.png
college.png
doctor.png
from.png
pain.png
pray.png
secondary.png
skin.png
small.png
specific.png
stand.png
today.png
warn.png
which.png
work.png
you.png
```

---

## 🎯 Where to Get Images

### **Option 1: Download ISL Dataset**
- Search "Indian Sign Language dataset" on:
  - **Kaggle** (kaggle.com)
  - **GitHub** (github.com)
  - **ResearchGate**
  
### **Option 2: Create Your Own**
- Use webcam to capture ISL signs
- Take clear photos with good lighting
- Save as PNG format

### **Option 3: Use Placeholder Images**
- Temporarily use any images just to test
- Replace with real ISL signs later

---

## 🚀 Quick Steps

**1. Open Windows Explorer:**
```powershell
# Run this command to open the folders:
explorer d:\projects\mainprj\isl-translator-sprint\public\signs
```

**2. Copy your images into:**
- `alphabet\` folder
- `numbers\` folder  
- `words\` folder

**3. Refresh your browser at:**
```
http://localhost:3001/dictionary
```

**4. Images will automatically appear!** ✨

---

## ⚡ Quick Test

Want to test with just 1 image?

1. Find ANY image (photo, screenshot, anything)
2. Rename it to `a.png`
3. Copy to: `public\signs\alphabet\a.png`
4. Go to http://localhost:3001/dictionary
5. Click "Alphabets" tab
6. You should see your image for letter A!

---

## 🔧 Troubleshooting

### Images not showing?

**Check 1: File names are lowercase**
```
✅ a.png
❌ A.png
```

**Check 2: Files are in correct folders**
```powershell
# Check what's in alphabet folder:
dir d:\projects\mainprj\isl-translator-sprint\public\signs\alphabet
```

**Check 3: Refresh browser**
- Press `Ctrl + Shift + R` to hard refresh

---

## 📋 Current Status

**Your app is working perfectly!** ✅

The 404 errors in the console are normal - they just mean:
- ✅ App is running
- ✅ Dictionary is looking for images
- ⏳ Images not added yet (that's your next step!)

Once you add images to the folders, the 404 errors will disappear and images will show up automatically!

---

## 🎨 Image Tips

**Best format:** PNG with transparent background  
**Best size:** 400x400px or 512x512px (square)  
**File size:** Keep under 500KB each

---

## 💡 Need More Help?

Read the detailed guide:
```
d:\projects\mainprj\isl-translator-sprint\HOW_TO_ADD_PHOTOS.md
```

Or just:
1. Get 64 sign images
2. Name them correctly
3. Drop them in the folders
4. Refresh browser
5. Done! 🎉

---

**Current dev server:** http://localhost:3002  
**Dictionary page:** http://localhost:3002/dictionary
