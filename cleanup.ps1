# cleanup.ps1
Write-Host "Cleaning up web-scraper-electron processes..." -ForegroundColor Green

# Kill Python processes on port 5000
$portProcesses = netstat -ano | Select-String ":5000"
if ($portProcesses) {
    $portProcesses | ForEach-Object {
        if ($_ -match "\s+(\d+)$") {
            $pid = $matches[1]
            Write-Host "Killing process on port 5000 (PID: $pid)" -ForegroundColor Yellow
            Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
        }
    }
}

# Kill Python processes related to your app
Get-Process python* -ErrorAction SilentlyContinue | ForEach-Object {
    try {
        if ($_.Path -like "*web-scraper-electron*" -or $_.CommandLine -like "*web-scraper-electron*") {
            Write-Host "Killing Python process: $($_.Id)" -ForegroundColor Yellow
            Stop-Process -Id $_.Id -Force
        }
    } catch {
        # Fallback if Path or CommandLine are inaccessible
        Write-Host "Killing Python process (fallback): $($_.Id)" -ForegroundColor Yellow
        Stop-Process -Id $_.Id -Force
    }
}

# Clear Python cache files
Get-ChildItem -Path . -Recurse -Filter "*.pyc" -ErrorAction SilentlyContinue | ForEach-Object {
    Remove-Item $_.FullName -Force -ErrorAction SilentlyContinue
}

# Remove __pycache__ directories
Get-ChildItem -Path . -Recurse -Directory -Filter "__pycache__" -ErrorAction SilentlyContinue | ForEach-Object {
    Remove-Item $_.FullName -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host "Cleanup complete!" -ForegroundColor Green