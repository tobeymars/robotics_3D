# Install the exact OCCT version used by RoboLab. Run from any directory.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$version = '0.0.23'
$tmp = Join-Path ([System.IO.Path]::GetTempPath()) ('robolab-occt-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $tmp | Out-Null
Push-Location $tmp
try {
    npm pack "occt-import-js@$version" --silent
    if ($LASTEXITCODE -ne 0) { throw 'npm pack failed' }
    $archive = "occt-import-js-$version.tgz"
    $sha = (Get-FileHash $archive -Algorithm SHA1).Hash.ToLowerInvariant()
    if ($sha -ne '1916aacd5b228e92da5de631ae048ca152281778') { throw 'OCCT archive checksum mismatch' }
    tar -xf $archive
    if ($LASTEXITCODE -ne 0) { throw 'Archive extraction failed' }
    $target = Join-Path $root 'dist/vendor/occt'
    New-Item -ItemType Directory -Force $target | Out-Null
    Copy-Item 'package/dist/*' $target -Force
    $fixtures = Join-Path $root 'tests/fixtures'
    New-Item -ItemType Directory -Force $fixtures | Out-Null
    Copy-Item 'package/test/testfiles/cube-10x10mm/Cube 10x10.stp' (Join-Path $fixtures 'cube-10mm.stp') -Force
    Copy-Item 'package/test/testfiles/rounded-cube/rounded-cube.step' $fixtures -Force
    Copy-Item 'package/test/testfiles/conical-surface/conical-surface.step' $fixtures -Force
    Copy-Item 'package/test/testfiles/cube-units/cube-in.step' $fixtures -Force
    Write-Host "OCCT $version installed with licenses and local test fixtures."
} finally {
    Pop-Location
    Remove-Item $tmp -Recurse -Force
}
