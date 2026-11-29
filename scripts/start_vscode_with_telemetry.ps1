# Launches VS Code with Copilot Chat OpenTelemetry file export enabled.
# The github.copilot.chat.otel.* settings are application-scoped (user settings only),
# so a workspace .vscode/settings.json cannot enable them; env vars can.
# Close ALL VS Code windows first, otherwise `code` reuses the running process and
# these variables are not applied.
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root "logs\telemetry\copilot-otel.jsonl"
New-Item -ItemType Directory -Force (Split-Path $out) | Out-Null

$env:COPILOT_OTEL_ENABLED = "true"
$env:COPILOT_OTEL_EXPORTER_TYPE = "file"
$env:COPILOT_OTEL_FILE_EXPORTER_PATH = $out
$env:COPILOT_OTEL_CAPTURE_CONTENT = "false"

Write-Host "Telemetry file: $out"
code $root
