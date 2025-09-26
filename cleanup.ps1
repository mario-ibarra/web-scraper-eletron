# cleanup.ps1
Write-Host "Cleaning up ai-swiss-knife processes..." -ForegroundColor Green

# Kill Python processes on port 5000
$portProcesses = netstat -ano | Select-String ":5000"
if ($portProcesses) {
    $portProcesses | ForEach-Object {
        $pid = ($_ -split '\s+')[4]
        if ($pid -and $pid -ne '0') {
            Write-Host "Killing process on port 5000 (PID: $pid)" -ForegroundColor Yellow
            Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
        }
    }
}

# Kill Python processes related to your app
Get-Process python* -ErrorAction SilentlyContinue | Where-Object { 
    $_.Path -like "*my-ai-swiss-knife*" -or $_.CommandLine -like "*my-ai-swiss-knife*" 
} | ForEach-Object {
    Write-Host "Killing Python process: $($_.Id)" -ForegroundColor Yellow
    Stop-Process -Id $_.Id -Force
}

# Clear Python cache
Get-ChildItem -Path . -Recurse -Name "*.pyc" -ErrorAction SilentlyContinue | ForEach-Object {
    Remove-Item $_
}
Get-ChildItem -Path . -Recurse -Directory -Name "__pycache__" -ErrorAction SilentlyContinue | ForEach-Object {
    Remove-Item $_ -Recurse -Force
}

Write-Host "Cleanup complete!" -ForegroundColor Green

