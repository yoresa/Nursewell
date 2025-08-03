Write-Host "🚀 Starting Nursewell AWS Deployment..."

# Move to Terraform directory
Set-Location -Path "$PSScriptRoot\..\terraform"

# Initialize and apply Terraform
terraform init
terraform apply -auto-approve

# Get Terraform outputs for config.js
$apiEndpoint = terraform output -raw api_endpoint
$cognitoUserPoolId = terraform output -raw cognito_user_pool_id
$cognitoClientId = terraform output -raw cognito_client_id
$frontendUrl = terraform output -raw frontend_url

# Generate config.js for frontend
$configContent = @"
// Auto-generated Nursewell config.js
window.env = {
  API_ENDPOINT: '$apiEndpoint',
  COGNITO_USER_POOL_ID: '$cognitoUserPoolId',
  COGNITO_CLIENT_ID: '$cognitoClientId',
  FRONTEND_URL: '$frontendUrl'
};
"@

Set-Content -Path "$PSScriptRoot\..\frontend\config.js" -Value $configContent
Write-Host "✅ config.js generated with live API and Cognito details"

# Sync frontend files to S3 bucket
$bucketName = "nursewell-frontend-prod"
aws s3 sync "$PSScriptRoot\..\frontend" "s3://$bucketName" --delete
Write-Host "✅ Frontend synced to S3 bucket: $bucketName"

# Invalidate CloudFront cache
$distributionId = (aws cloudfront list-distributions --query "DistributionList.Items[?Aliases.Items[0]=='nursewell.co.uk'].Id" --output text)
if ($distributionId) {
    aws cloudfront create-invalidation --distribution-id $distributionId --paths "/*"
    Write-Host "✅ CloudFront cache invalidated for distribution: $distributionId"
} else {
    Write-Host "⚠️ No CloudFront distribution found for nursewell.co.uk"
}

Write-Host "🎉 Nursewell deployment complete! Visit: https://nursewell.co.uk"
