# Start the RoadMind Expo Go preview on the Android Emulator (Windows).
# Usage: powershell -ExecutionPolicy Bypass -File scripts\preview-android.ps1
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$sdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
$emulator = Join-Path $sdk 'emulator\emulator.exe'
$adb = Join-Path $sdk 'platform-tools\adb.exe'
$avd = 'RoadMind_API_37'

if (-not (Test-Path $emulator)) { throw "Emulator not found at $emulator. Set ANDROID_HOME." }
if (-not (Test-Path (Join-Path $root 'node_modules'))) { throw 'Run: npm install --legacy-peer-deps' }

$longTemp = 'C:\Temp\roadmind-java'
New-Item -ItemType Directory -Force -Path $longTemp | Out-Null
$env:TEMP = $longTemp
$env:TMP = $longTemp
$env:ANDROID_HOME = $sdk
$env:ANDROID_SDK_ROOT = $sdk

$running = & $adb devices 2>$null | Select-String 'emulator-\d+\s+device'
if (-not $running) {
  Start-Process -FilePath $emulator -ArgumentList @('-avd', $avd, '-gpu', 'auto', '-no-boot-anim', '-scale', '0.33')
  Write-Host 'Waiting for the emulator to boot...'
  & $adb wait-for-device
  do { Start-Sleep -Seconds 3 } until ((& $adb shell getprop sys.boot_completed 2>$null).Trim() -eq '1')
}

Add-Type @"
using System; using System.Runtime.InteropServices;
public class RoadMindWin { [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int cx, int cy, uint f); }
"@
$win = Get-Process | Where-Object { $_.MainWindowTitle -like 'Android Emulator*' } | Select-Object -First 1
if ($win) { [RoadMindWin]::SetWindowPos($win.MainWindowHandle, [IntPtr]::Zero, 100, 40, 0, 0, 0x0005) | Out-Null }

Set-Location $root
npx expo start --go --android
