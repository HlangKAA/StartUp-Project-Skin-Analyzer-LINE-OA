# deploy_hf.ps1 - Deployment Script for Hugging Face Spaces

$ErrorActionPreference = "Stop"

# Configuration
$HF_USERNAME = "HlangKAA"
$SPACE_NAME = "lumina-backend"
$HF_TOKEN = $env:HF_TOKEN

if (-not $HF_TOKEN) {
    Write-Error "HF_TOKEN environment variable is not set. Please set it using: $env:HF_TOKEN = 'your_token'"
    exit 1
}

# Use ${} to avoid parser errors
$REPO_URL = "https://${HF_USERNAME}:${HF_TOKEN}@huggingface.co/spaces/${HF_USERNAME}/${SPACE_NAME}"
Write-Host "Target Repository: $REPO_URL"

# Temp Directory
$TEMP_DIR = Join-Path $env:TEMP "backend_deploy_temp"

Write-Host "🚀 Starting Deployment to Hugging Face Spaces..." -ForegroundColor Cyan

# 1. Clean up previous temp directory
if (Test-Path $TEMP_DIR) {
    Write-Host "Cleaning up old temp directory..."
    Remove-Item -Recurse -Force $TEMP_DIR -ErrorAction SilentlyContinue
}

# 2. Create Temp Directory
New-Item -ItemType Directory -Force -Path $TEMP_DIR | Out-Null
Write-Host "Created temp directory: $TEMP_DIR"

# 3. Copy Backend Files
Write-Host "Copying backend files from backend/ to $TEMP_DIR..."
Copy-Item -Path "backend\*" -Destination $TEMP_DIR -Recurse -Force
Copy-Item -Path "backend\.env" -Destination $TEMP_DIR -ErrorAction SilentlyContinue
Copy-Item -Path "backend\.dockerignore" -Destination $TEMP_DIR -ErrorAction SilentlyContinue
Copy-Item -Path "backend\.gitattributes" -Destination $TEMP_DIR -ErrorAction SilentlyContinue

# Verify copy
if (-not (Test-Path "$TEMP_DIR\src\main.py")) {
    Write-Error "Failed to copy main.py!"
    exit 1
}

# 4. Initialize Git in Temp Directory
Set-Location $TEMP_DIR
git init
git lfs install

# 5. Add Remote
git remote add hf $REPO_URL

# Force LFS tracking explicitly to satisfy HF requirements
Write-Host "Forcing LFS tracking for images..."
git lfs track "*.png"
git lfs track "*.jpg"
git lfs track "*.jpeg"
git lfs track "*.pth"
git lfs track "*.pkl"

# 6. Commit and Push
git add .
git commit -m "deploy: backend update"

# Push with verbose logging and redirect to file
Write-Host "Pushing to Hugging Face Spaces (Force)..."

# Temporarily allow stderr (git progress) without stopping script
$ErrorActionPreference = "Continue"

$LOG_FILE = "../deploy_output.txt"
git push --force --verbose hf HEAD:main > $LOG_FILE 2>&1

Get-Content $LOG_FILE

if ($LASTEXITCODE -ne 0) {
    Write-Error "Git push failed with exit code $LASTEXITCODE"
    exit 1
}

# 7. Cleanup
Set-Location ".."
# Remove-Item -Recurse -Force $TEMP_DIR

Write-Host "✅ Deployment Completed Successfully!" -ForegroundColor Green
