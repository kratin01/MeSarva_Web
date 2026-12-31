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
$prevPref = $ErrorActionPreference
$ErrorActionPreference = 'Continue'
$running = (& $adb devices 2>$null) -match '^emulator-\d+\s+device'
if (-not $running) {
  Write-Host "Starting official Google Android Emulator ($AvdName)..."
  Start-Process -FilePath $emulator -ArgumentList @('-avd', $AvdName, '-gpu', 'auto', '-no-boot-anim')
  Write-Host 'Waiting for Android to finish booting...'
  for ($i = 0; $i -lt 120; $i++) {
    $state = ((& $adb get-state 2>$null) -join '').Trim()
    if ($state -eq 'device') {
      $booted = ((& $adb shell getprop sys.boot_completed 2>$null) -join '').Trim()
      if ($booted -eq '1') { break }
    }
    Start-Sleep -Seconds 2
  }
}
$ErrorActionPreference = $prevPref

$finalState = ((& $adb get-state 2>$null) -join '').Trim()
if ($finalState -ne 'device') {
  throw 'Emulator did not finish booting in time. Check the emulator window and re-run with -SkipBuild.'
}

# Brief pause so Package Manager is ready right after sys.boot_completed=1
Start-Sleep -Seconds 3

Write-Host "Installing $apkPath..."
& $adb install -r $apkPath
if ($LASTEXITCODE -ne 0) { throw 'adb install failed' }

Write-Host 'Launching MeSarva on emulator...'
& $adb shell am start -n com.mesarva.app/.MainActivity | Out-Null
Write-Host 'MeSarva is running on MeSarva_Pixel!'
