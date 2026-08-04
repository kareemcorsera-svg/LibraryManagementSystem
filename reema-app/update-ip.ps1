# update-ip.ps1 - Auto-detect LAN IP and update .env
$ip = (Get-NetIPAddress -AddressFamily IPv4 |
       Where-Object { $_.IPAddress -match "^192\.168\." -or $_.IPAddress -match "^10\." } |
       Where-Object { $_.PrefixOrigin -ne "WellKnown" } |
       Select-Object -First 1).IPAddress

if (-not $ip) {
    Write-Host "WARNING: Could not detect LAN IP, keeping existing .env" -ForegroundColor Yellow
    exit 0
}

$envPath = Join-Path $PSScriptRoot ".env"
$newContent = "# API Base URL - auto-updated by update-ip.ps1`n# For Physical Device: $ip`nEXPO_PUBLIC_API_URL=http://$ip`:5000/api`n"

$current = if (Test-Path $envPath) { Get-Content $envPath -Raw } else { "" }
$currentIp = if ($current -match "http://([0-9.]+):5000") { $Matches[1] } else { "" }

if ($currentIp -eq $ip) {
    Write-Host "OK - IP unchanged: $ip" -ForegroundColor Green
} else {
    Set-Content -Path $envPath -Value $newContent -Encoding UTF8
    Write-Host "UPDATED .env IP: $currentIp -> $ip" -ForegroundColor Cyan
}
