param(
  [string]$AvdName = 'MeSarva_Pixel',
  [switch]$SkipBuild
)

$ErrorActionPreference = 'Stop'
$base = Join-Path $env:LOCALAPPDATA 'Android'
$sdk = Join-Path $base 'Sdk'
$jdk = Join-Path $base 'jdk-21'
$webRoot = Split-Path -Parent $PSScriptRoot

$env:JAVA_HOME = $jdk
$env:ANDROID_HOME = $sdk
$env:ANDROID_SDK_ROOT = $sdk
$env:PATH = "$jdk\bin;$sdk\platform-tools;$sdk\emulator;$sdk\cmdline-tools\latest\bin;$env:PATH"

$adb = Join-Path $sdk 'platform-tools\adb.exe'
$emulator = Join-Path $sdk 'emulator\emulator.exe'
$apkPath = Join-Path $webRoot 'android\app\build\outputs\apk\debug\app-debug.apk'

if (-not $SkipBuild) {
  Write-Host 'Building MeSarva mobile bundle and Android APK...'
  Push-Location $webRoot
  try {
    npm run mobile:android
    if ($LASTEXITCODE -ne 0) { throw 'mobile:android build failed' }
    Push-Location (Join-Path $webRoot 'android')
    try {
      & .\gradlew.bat assembleDebug
      if ($LASTEXITCODE -ne 0) { throw 'Gradle assembleDebug failed' }
    } finally {
      Pop-Location
    }
  } finally {
    Pop-Location
  }
}

# Boot the Pixel emulator if not already running
$running = (& $adb devices) -match '^emulator-\d+\s+device'
if (-not $running) {
  Write-Host "Starting official Google Android Emulator ($AvdName)..."
  Start-Process -FilePath $emulator -ArgumentList @('-avd', $AvdName, '-gpu', 'auto', '-no-boot-anim')
  & $adb wait-for-device | Out-Null
  Write-Host 'Waiting for Android to finish booting...'
  for ($i = 0; $i -lt 90; $i++) {
    $booted = (& $adb shell getprop sys.boot_completed 2>$null)
    if ("$booted".Trim() -eq '1') { break }
    Start-Sleep -Seconds 2
  }
}

Write-Host "Installing $apkPath..."
& $adb install -r $apkPath
if ($LASTEXITCODE -ne 0) { throw 'adb install failed' }

Write-Host 'Launching MeSarva on emulator...'
& $adb shell am start -n com.mesarva.app/.MainActivity | Out-Null
Write-Host 'MeSarva is running on MeSarva_Pixel!'
