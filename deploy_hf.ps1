# deploy_hf.ps1 - Deployment Script for Hugging Face Spaces

$ErrorActionPreference = "Stop"

# Configuration
$HF_USERNAME = "HlangKAA"
$SPACE_NAME = "lumina-backend"
# Use user provided token if env var is not set, or prioritize env var
$HF_TOKEN = $env:HF_TOKEN
if (-not $HF_TOKEN) {
    # Fallback to the token provided in chat (for this session)
    $HF_TOKEN = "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"
}

if (-not $HF_TOKEN) {
    Write-Error "HF_TOKEN environment variable is not set."
    exit 1
}

$REPO_URL = "https://${HF_USERNAME}:${HF_TOKEN}@huggingface.co/spaces/${HF_USERNAME}/${SPACE_NAME}"

# Temp Directory
$TEMP_DIR = Join-Path $env:TEMP "backend_deploy_lumina"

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

# Copy root config files
Copy-Item -Path ".gitattributes" -Destination $TEMP_DIR -ErrorAction SilentlyContinue

# 4. Initialize Git in Temp Directory
Set-Location $TEMP_DIR
git init
git lfs install

# Configure Git User (Required for commit)
git config user.email "deploy@lumina.ai"
git config user.name "Lumina Deploy Bot"

# 5. Add Remote
git remote add hf $REPO_URL

# Force LFS tracking explicitly to satisfy HF requirements
Write-Host "Forcing LFS tracking for images..."
git lfs track "*.png"
git lfs track "*.jpg"
git lfs track "*.jpeg"
git lfs track "*.pth"
git lfs track "*.pkl"
git lfs track "*.h5"

# 6. Commit and Push
git add .
git commit -m "deploy: backend update via script"

# 7. Push
Write-Host "Pushing to Hugging Face Spaces (Force)..."
$ErrorActionPreference = "Continue" # Allow git output
git push --force hf master:main

if ($LASTEXITCODE -ne 0) {
    Write-Error "Git push failed with exit code $LASTEXITCODE"
    exit 1
}

# 8. Cleanup
Set-Location ".."
# Remove-Item -Recurse -Force $TEMP_DIR

Write-Host "✅ Deployment Completed Successfully!" -ForegroundColor Green
