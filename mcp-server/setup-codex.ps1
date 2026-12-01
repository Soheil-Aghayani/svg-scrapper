$ErrorActionPreference = 'Stop'

$serverFile = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot 'server.mjs')).Path
$nodeCommand = Get-Command 'node.exe' -ErrorAction Stop
$codexCommand = Get-Command 'codex' -ErrorAction Stop
$nodePath = $nodeCommand.Source
$codexPath = $codexCommand.Source

if (-not $nodePath -or -not $codexPath) {
  throw 'Node.js and the Codex CLI must be available on PATH.'
}

$existing = & $codexPath mcp get svg-scrapper-icons 2>$null | Out-String
$existingExitCode = $LASTEXITCODE
if ($existingExitCode -eq 0) {
  $normalized = $existing -replace '/', '\'
  $isThisServer = $normalized.IndexOf('\svg-scrapper-mcp\server.mjs', [System.StringComparison]::OrdinalIgnoreCase) -ge 0 -or
    $normalized.IndexOf('\mcp-server\server.mjs', [System.StringComparison]::OrdinalIgnoreCase) -ge 0
  if (-not $isThisServer) {
    throw 'A different MCP server already uses the name svg-scrapper-icons. Rename or remove it before setup.'
  }
  & $codexPath mcp remove svg-scrapper-icons
  if ($LASTEXITCODE -ne 0) { throw 'Could not replace the previous SVG Scrapper MCP registration.' }
}

& $codexPath mcp add svg-scrapper-icons -- $nodePath $serverFile
if ($LASTEXITCODE -ne 0) { throw 'Codex could not register the SVG Scrapper MCP server.' }

Write-Host ''
Write-Host 'SVG Scrapper MCP is configured. Restart Codex to load its tools.'
& $codexPath mcp get svg-scrapper-icons