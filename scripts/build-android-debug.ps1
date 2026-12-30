param([switch]$Offline, [switch]$Release, [switch]$IsolatedTest)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$android = Join-Path $root 'android'

# Keep Ninja's generated object paths below the Windows limit.
if (Get-PSDrive R -ErrorAction SilentlyContinue) {
    throw 'The Android build needs an unused R: drive for temporary staging.'
}
subst R: $root
if ($LASTEXITCODE -ne 0) { throw 'Could not map the project to R:.' }

try {
    Push-Location $android
    $env:GRADLE_USER_HOME = 'R:\android\.gradle-user'
    $gradleArgs = @(
        $(if ($Release -or $IsolatedTest) { ':app:assembleRelease' } else { ':app:assembleDebug' })
        ':app:signingReport'
        '-PreactNativeArchitectures=x86_64'
        '-I'
        (Join-Path $PSScriptRoot 'android-debug.init.gradle')
        '--console=plain'
    )
    if ($IsolatedTest) { $gradleArgs += '-ProadmindIsolatedTest=true' }
    if (!$Release -and !$IsolatedTest) { $gradleArgs += '-Pandroid.injected.build.abi=x86_64' }
    if ($Offline) { $gradleArgs += '--offline' }
    & .\gradlew.bat @gradleArgs
    $buildExit = $LASTEXITCODE
} finally {
    Pop-Location
    subst R: /D
}
exit $buildExit
