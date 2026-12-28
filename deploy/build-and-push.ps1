<#
.SYNOPSIS
  Builds the OneVitiligo app and assistant images and pushes them to ONE Docker Hub
  repository as two tags: <repo>:app-<tag> and <repo>:assistant-<tag>.

.DESCRIPTION
  Run from anywhere on your PC, after `docker login` (use a Docker Hub access token).
  By default it only builds committed code on the vps-deploy branch, so what goes live is
  exactly what is in git. The images contain no secrets; those stay in the VPS .env file.

.EXAMPLE
  .\deploy\build-and-push.ps1 -Repo yourname/onevitiligo -GtmId GTM-XXXXXXX

.EXAMPLE
  # Build only, to test locally without pushing:
  .\deploy\build-and-push.ps1 -Repo yourname/onevitiligo -GtmId GTM-XXXXXXX -NoPush
#>
param(
  # Docker Hub repository, e.g. yourname/onevitiligo. Falls back to $env:DOCKERHUB_REPO.
  [string]$Repo = $env:DOCKERHUB_REPO,
  # Google Tag Manager ID (public, compiled into the pages). Falls back to $env:NEXT_PUBLIC_GTM_ID.
  [string]$GtmId = $env:NEXT_PUBLIC_GTM_ID,
  # Release tag. Default: date + short commit, e.g. 20261228-d13375e.
  [string]$Tag,
  [switch]$NoPush,
  # Build even with uncommitted changes or from another branch (testing only).
  [switch]$AllowDirty,
  # Build without Google Tag Manager (analytics off in this build).
  [switch]$SkipGtm
)

# 'Continue', not 'Stop': Windows PowerShell 5.1 treats Docker's normal progress output on
# stderr as errors. Every docker/git call is checked through $LASTEXITCODE instead.
$ErrorActionPreference = 'Continue'
$root = Split-Path -Parent $PSScriptRoot   # repo root (this script lives in deploy/)

function Fail($msg) { Write-Host "ERROR: $msg" -ForegroundColor Red; exit 1 }
function Step($msg) { Write-Host "`n== $msg" -ForegroundColor Cyan }

# --- Checks -------------------------------------------------------------------------------
if (-not $Repo) { Fail 'Give the Docker Hub repository: -Repo yourname/onevitiligo' }
if ($Repo -notmatch '^[a-z0-9]+([._-][a-z0-9]+)*/[a-z0-9]+([._-][a-z0-9]+)*$') {
  Fail "'$Repo' is not a valid Docker Hub repository name (lowercase, like yourname/onevitiligo)."
}
if (-not $GtmId -and -not $SkipGtm) {
  Fail 'Give the Google Tag Manager ID with -GtmId GTM-XXXXXXX (or -SkipGtm to build without analytics).'
}

docker info --format '{{.ServerVersion}}' *> $null
if ($LASTEXITCODE -ne 0) { Fail 'Docker is not running. Start Docker Desktop and try again.' }

Push-Location $root
try {
  $branch = (git branch --show-current).Trim()
  $dirty  = git status --porcelain --untracked-files=no
  if (-not $AllowDirty) {
    if ($branch -ne 'vps-deploy') { Fail "You are on '$branch'. Switch to vps-deploy (or use -AllowDirty for a test build)." }
    if ($dirty) { Fail "There are uncommitted changes. Commit them first so the image matches git (or use -AllowDirty for a test build)." }
  }
  $commit = (git rev-parse --short HEAD).Trim()
  if (-not $Tag) { $Tag = (Get-Date -Format 'yyyyMMdd') + "-$commit" }
  if ($dirty) { $Tag = "$Tag-dirty" }

  $appImage       = "${Repo}:app-$Tag"
  $assistantImage = "${Repo}:assistant-$Tag"

  # --- Build ------------------------------------------------------------------------------
  Step "Building $appImage (branch $branch, commit $commit)"
  docker build --pull -t $appImage --build-arg "NEXT_PUBLIC_GTM_ID=$GtmId" -f Dockerfile .
  if ($LASTEXITCODE -ne 0) { Fail 'App image build failed (see the output above).' }

  Step "Building $assistantImage"
  docker build --pull -t $assistantImage assistant
  if ($LASTEXITCODE -ne 0) { Fail 'Assistant image build failed (see the output above).' }

  # Also tag as app-latest / assistant-latest for convenience.
  docker tag $appImage "${Repo}:app-latest"
  docker tag $assistantImage "${Repo}:assistant-latest"

  Step 'Image sizes'
  docker image ls $Repo --format '{{.Repository}}:{{.Tag}}  {{.Size}}'

  if ($NoPush) {
    Write-Host "`nBuilt only (-NoPush). Nothing was uploaded." -ForegroundColor Yellow
    exit 0
  }

  # --- Push -------------------------------------------------------------------------------
  Step "Pushing to Docker Hub ($Repo)"
  foreach ($img in @($appImage, $assistantImage, "${Repo}:app-latest", "${Repo}:assistant-latest")) {
    docker push $img
    if ($LASTEXITCODE -ne 0) { Fail "Push of $img failed. Are you logged in? Run: docker login" }
  }

  Write-Host "`nDone. Pushed release tag: $Tag" -ForegroundColor Green
  Write-Host @"

On the VPS (in /opt/onevitiligo/deploy/onevitiligo):
  1. In .env set   DOCKERHUB_REPO=$Repo   and   IMAGE_TAG=$Tag
  2. Run           docker compose pull app assistant && docker compose up -d --no-build
Roll back: set IMAGE_TAG to the previous tag and run step 2 again.
"@
}
finally {
  Pop-Location
}
