Write-Host "🔹 Starting Safe Deployment with Auto-Rollback..."

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$backupDir = "$PSScriptRoot\..\terraform\state-backups"
$backupFile = "$backupDir\terraform.tfstate.$timestamp.bak"

# Ensure backup directory exists
if (!(Test-Path $backupDir)) {
    New-Item -ItemType Directory -Force -Path $backupDir | Out-Null
}

# Backup current Terraform state
if (Test-Path "$PSScriptRoot\..\terraform\terraform.tfstate") {
    Copy-Item "$PSScriptRoot\..\terraform\terraform.tfstate" $backupFile -Force
    Write-Host "✅ Terraform state backed up: $backupFile"
}

# Attempt Deployment
Set-Location -Path "$PSScriptRoot\..\terraform"
try {
    terraform init
    terraform apply -auto-approve
    if ($LASTEXITCODE -eq 0) {
        Write-Host "🎉 Deployment successful!"
        exit 0
    } else {
        throw "Terraform apply returned non-zero exit code"
    }
}
catch {
    Write-Host "❌ Deployment failed! Rolling back to last known good state..."
    if (Test-Path $backupFile) {
        Copy-Item $backupFile "$PSScriptRoot\..\terraform\terraform.tfstate" -Force
        Write-Host "✅ State restored from backup: $backupFile"

        # Run Terraform apply with the restored state to ensure rollback
        terraform apply -auto-approve
        Write-Host "🔹 Rollback completed."
    } else {
        Write-Host "⚠️ No backup state found. Manual intervention may be required."
    }
}
