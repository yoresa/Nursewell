resource "aws_apigatewayv2_api" "nursewell_api" {
  name          = "NursewellAPI"
  protocol_type = "HTTP"
}

resource "aws_iam_role" "lambda_role" {
  name = "nursewell_lambda_role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17",
    Statement = [{
      Effect    = "Allow",
      Principal = { Service = "lambda.amazonaws.com" },
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy_attachment" "lambda_basic" {
  role       = aws_iam_role.lambda_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

resource "aws_lambda_function" "auth" {
  function_name = "nursewell_auth_${var.environment}"
  runtime       = var.lambda_runtime
  handler       = "auth.handler"
  role          = aws_iam_role.lambda_role.arn
  timeout       = var.lambda_timeout
  filename      = "${path.module}/../backend/lambdas/auth.zip"

  environment {
    variables = {
      COGNITO_CLIENT_ID = aws_cognito_user_pool_client.nursewell_client.id
    }
  }
}

# Repeat for jobs, timesheets, invoices, reviews, documents (omitted for brevity)
