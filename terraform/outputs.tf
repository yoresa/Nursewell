output "api_endpoint" {
  value = aws_apigatewayv2_api.nursewell_api.api_endpoint
}

output "frontend_url" {
  value = aws_cloudfront_distribution.frontend_distribution.domain_name
}

output "frontend_custom_domain" {
  value = aws_route53_record.frontend_alias.fqdn
}

output "cognito_user_pool_id" {
  value = aws_cognito_user_pool.nursewell_pool.id
}

output "cognito_client_id" {
  value = aws_cognito_user_pool_client.nursewell_client.id
}
