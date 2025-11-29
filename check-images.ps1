# ISL Dictionary Image Setup Helper
# Run this script to check which images are missing

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "ISL Dictionary - Image Setup Helper" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$baseDir = "d:\projects\mainprj\isl-translator-sprint\public\signs"

# Check if signs directory exists
if (-not (Test-Path $baseDir)) {
    Write-Host "❌ Signs directory not found: $baseDir" -ForegroundColor Red
    exit
}

Write-Host "✅ Signs directory found: $baseDir`n" -ForegroundColor Green

# Function to check images
function Check-Images {
    param (
        [string]$folder,
        [array]$expectedFiles,
        [string]$category
    )
    
    Write-Host "📁 Checking $category..." -ForegroundColor Yellow
    $folderPath = Join-Path $baseDir $folder
    
    if (-not (Test-Path $folderPath)) {
        Write-Host "   ⚠️  Folder missing: $folderPath" -ForegroundColor Red
        Write-Host "   Creating folder..." -ForegroundColor Yellow
        New-Item -ItemType Directory -Path $folderPath -Force | Out-Null
    }
    
    $missing = @()
    $found = @()
    
    foreach ($file in $expectedFiles) {
        $filePath = Join-Path $folderPath "$file.png"
        
        # Also check for jpg, jpeg
        $exists = (Test-Path $filePath) -or 
                  (Test-Path "$folderPath\$file.jpg") -or 
                  (Test-Path "$folderPath\$file.jpeg")
        
        if ($exists) {
            $found += $file
        } else {
            $missing += $file
        }
    }
    
    $total = $expectedFiles.Count
    $foundCount = $found.Count
    $missingCount = $missing.Count
    
    Write-Host "   ✅ Found: $foundCount/$total images" -ForegroundColor Green
    
    if ($missingCount -gt 0) {
        Write-Host "   ❌ Missing: $missingCount images" -ForegroundColor Red
        if ($missingCount -le 10) {
            Write-Host "   Missing files:" -ForegroundColor Yellow
            $missing | ForEach-Object { Write-Host "      - $_" -ForegroundColor Gray }
        } else {
            Write-Host "   Missing files: $($missing -join ', ')" -ForegroundColor Gray
        }
    }
    
    Write-Host ""
}

# Alphabets (A-Z)
$alphabets = 97..122 | ForEach-Object { [char]$_ }
Check-Images -folder "alphabet" -expectedFiles $alphabets -category "Alphabets (A-Z)"

# Numbers (0-9)
$numbers = 0..9 | ForEach-Object { $_.ToString() }
Check-Images -folder "numbers" -expectedFiles $numbers -category "Numbers (0-9)"

# Words
$words = @(
    'hello', 'thank_you', 'sorry', 'please', 'yes', 'no', 'help', 'stop',
    'afraid', 'agree', 'assistance', 'bad', 'become', 'college', 'doctor',
    'from', 'pain', 'pray', 'secondary', 'skin', 'small', 'specific',
    'stand', 'today', 'warn', 'which', 'work', 'you'
)
Check-Images -folder "words" -expectedFiles $words -category "Words (28 total)"

# Summary
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Total images needed: 64 (26 + 10 + 28)" -ForegroundColor White
Write-Host ""
Write-Host "📖 Read HOW_TO_ADD_PHOTOS.md for detailed instructions" -ForegroundColor Yellow
Write-Host "🌐 Start dev server: npm run dev" -ForegroundColor Yellow
Write-Host "👀 View dictionary: http://localhost:3001/dictionary" -ForegroundColor Yellow
Write-Host ""

# Offer to open folders
Write-Host "Would you like to open the signs folders in File Explorer? (Y/N)" -ForegroundColor Cyan
$response = Read-Host

if ($response -eq 'Y' -or $response -eq 'y') {
    Start-Process explorer.exe -ArgumentList "$baseDir\alphabet"
    Start-Process explorer.exe -ArgumentList "$baseDir\numbers"
    Start-Process explorer.exe -ArgumentList "$baseDir\words"
    Write-Host "✅ Opened folders in File Explorer" -ForegroundColor Green
}

Write-Host "`n✨ Done! Happy coding!" -ForegroundColor Green
