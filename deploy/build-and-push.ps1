<#
.SYNOPSIS
  Builds the OneVitiligo app and assistant images and pushes them to ONE Docker Hub
  repository as two tags: <repo>:app-<tag> and <repo>:assistant-<tag>.

.DESCRIPTION
  Run from anywhere on your PC, after `docker login` (use a Docker Hub access token).
  The repository, Google Tag Manager ID and site address are read from deploy/onevitiligo/.env
  on this PC (only those three lines; no secret is read). Parameters override them.
  By default it only builds committed code on the vps-deploy branch, so what goes live is
  exactly what is in git. The images contain no secrets; those stay in the VPS .env file.

.EXAMPLE
  .\deploy\build-and-push.ps1

.EXAMPLE
  # Build only, to test locally without pushing:
  .\deploy\build-and-push.ps1 -NoPush
#>
param(
  # Docker Hub repository, e.g. yourname/onevitiligo. Default: DOCKERHUB_REPO in .env.
  [string]$Repo,
  # Google Tag Manager ID (public, compiled into the pages). Default: NEXT_PUBLIC_GTM_ID in .env.
  [string]$GtmId,
  # Public address (compiled into the pages). Default: NEXT_PUBLIC_SITE_URL in .env.
  [string]$SiteUrl,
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
# --load matters: with some Docker builders the image otherwise stays hidden in the build cache.
function Assert-Image($image) {
  docker image inspect $image *> $null
  if ($LASTEXITCODE -ne 0) { Fail "The build finished, but the image $image was not saved in Docker." }
}
function Step($msg) { Write-Host "`n== $msg" -ForegroundColor Cyan }

# --- Settings from deploy/onevitiligo/.env (or the environment) ----------------------------
$envFile = Join-Path $PSScriptRoot 'onevitiligo\.env'
function Get-Setting($name) {
  if (Test-Path $envFile) {
    $line = Get-Content $envFile | Where-Object { $_ -match "^\s*$name\s*=" } | Select-Object -Last 1
    if ($line) { $value = ($line -replace "^\s*$name\s*=", '').Trim().Trim('"', "'"); if ($value) { return $value } }
  }
  return [Environment]::GetEnvironmentVariable($name)
}
if (-not $Repo)    { $Repo    = Get-Setting 'DOCKERHUB_REPO' }
if (-not $GtmId)   { $GtmId   = Get-Setting 'NEXT_PUBLIC_GTM_ID' }
if (-not $SiteUrl) { $SiteUrl = Get-Setting 'NEXT_PUBLIC_SITE_URL' }

# --- Checks -------------------------------------------------------------------------------
if (-not $Repo) { Fail "Set DOCKERHUB_REPO=yourname/onevitiligo in $envFile (copy it from .env.example)" }
if ($Repo -notmatch '^[a-z0-9]+([._-][a-z0-9]+)*/[a-z0-9]+([._-][a-z0-9]+)*$') {
  Fail "'$Repo' is not a valid Docker Hub repository name (lowercase, like yourname/onevitiligo)."
}
if (-not $GtmId -and -not $SkipGtm) {
  Fail "Set NEXT_PUBLIC_GTM_ID in $envFile (or use -SkipGtm to build without analytics)."
}
if ($SiteUrl -notmatch '^https?://[^/\s]+/?$') { Fail "Set NEXT_PUBLIC_SITE_URL in $envFile, e.g. https://www.example.com" }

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
  Step "Building $appImage (branch $branch, commit $commit) for $SiteUrl"
  docker build --pull --load -t $appImage --build-arg "NEXT_PUBLIC_GTM_ID=$GtmId" --build-arg "NEXT_PUBLIC_SITE_URL=$SiteUrl" -f Dockerfile .
  if ($LASTEXITCODE -ne 0) { Fail 'App image build failed (see the output above).' }
  Assert-Image $appImage

  Step "Building $assistantImage"
  docker build --pull --load -t $assistantImage assistant
  if ($LASTEXITCODE -ne 0) { Fail 'Assistant image build failed (see the output above).' }
  Assert-Image $assistantImage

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
