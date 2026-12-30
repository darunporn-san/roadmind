param([Parameter(Mandatory)][string]$Apk)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$build = Join-Path $PSScriptRoot '../android/app/build'
$manifest = [xml](Get-Content "$build/intermediates/merged_manifests/release/processReleaseManifest/AndroidManifest.xml" -Raw)
$app = $manifest.manifest.application
$ns = 'http://schemas.android.com/apk/res/android'
foreach ($entry in @{allowBackup='false'; fullBackupContent='@xml/roadmind_backup'; dataExtractionRules='@xml/roadmind_extraction'}.GetEnumerator()) {
    if ($app.GetAttribute($entry.Key, $ns) -ne $entry.Value) { throw "Unexpected $($entry.Key)" }
}
if ($manifest.OuterXml -match 'ACCESS_BACKGROUND_LOCATION|FOREGROUND_SERVICE_LOCATION|android:debuggable="true"') {
    throw 'Unexpected location permission or debug flag'
}
$aapt = Join-Path $env:ANDROID_HOME 'build-tools/37.0.0/aapt2.exe'
$resources = (& $aapt dump resources $Apk) -join "`n"
$packaged = (& $aapt dump xmltree --file AndroidManifest.xml $Apk) -join "`n"
if ($packaged -notmatch 'allowBackup\(.*\)=false' -or $packaged -match 'ACCESS_BACKGROUND_LOCATION|FOREGROUND_SERVICE_LOCATION') {
    throw 'Unexpected packaged permissions or backup setting'
}
foreach ($permission in 'ACCESS_FINE_LOCATION','ACCESS_COARSE_LOCATION') {
    if (!$packaged.Contains($permission) -or !$manifest.OuterXml.Contains($permission)) { throw "Missing $permission" }
}
$zip = [IO.Compression.ZipFile]::OpenRead((Resolve-Path $Apk).Path)
try {
    foreach ($name in 'roadmind_backup','roadmind_extraction') {
        if ($resources -notmatch "resource (0x[0-9a-f]+) xml/$name\s+\(\) \(file\) (\S+)") { throw "Missing $name" }
        $id = $Matches[1]
        $file = $Matches[2]
        if (!$zip.GetEntry($file) -or !$packaged.Contains("@$id")) { throw "Missing manifest reference for $name" }
        $rules = (& $aapt dump xmltree --file $file $Apk) -join "`n"
        $expected = if ($name -eq 'roadmind_backup') { 5 } else { 18 }
        if ([regex]::Matches($rules, 'E: exclude\b').Count -ne $expected) { throw "Incomplete $name" }
    }
    $stream = $zip.GetEntry('assets/index.android.bundle').Open()
    $memory = [IO.MemoryStream]::new()
    $stream.CopyTo($memory)
    $stream.Dispose()
    $bytes = $memory.ToArray()
    if ([BitConverter]::ToString($bytes, 0, 8) -ne 'C6-1F-BC-03-C1-03-19-1F') { throw 'Expected Hermes bytecode' }
    $digest = [BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash($bytes)).Replace('-','')
    if ($digest -ne (Get-FileHash "$build/generated/assets/react/release/index.android.bundle").Hash) {
        throw 'Packaged Hermes differs from Gradle output'
    }
    $text = [Text.Encoding]::UTF8.GetString($bytes)
    if (!$text.Contains('/history') -or $text -match 'GPS Simulator|Invalid replay interval|Capture order reversed') {
        throw 'Unexpected production bundle markers'
    }
    "PASS $($manifest.manifest.package) backup policy and Hermes $digest ($($bytes.Length) bytes)"
} finally {
    $zip.Dispose()
}
