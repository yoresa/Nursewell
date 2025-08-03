resource "aws_iam_role" "backup_lambda_role" {
  name = "nursewell_backup_lambda_role"
  assume_role_policy = jsonencode({
    Version = "2012-10-17",
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
    }]
  })
}

resource "aws_iam_role_policy_attachment" "backup_lambda_policy" {
  role       = aws_iam_role.backup_lambda_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonDynamoDBFullAccess"
}

resource "aws_lambda_function" "dynamodb_backup" {
  function_name = "nursewell_dynamodb_backup_${var.environment}"
  filename      = "${path.module}/../backend/lambdas/dynamodbBackup.zip"
  handler       = "index.handler"
  runtime       = var.lambda_runtime
  role          = aws_iam_role.backup_lambda_role.arn
  timeout       = 60

  environment {
    variables = {
      JOBS_TABLE       = aws_dynamodb_table.jobs.name
      TIMESHEETS_TABLE = aws_dynamodb_table.timesheets.name
    }
  }
}

resource "aws_cloudwatch_event_rule" "daily_backup" {
  name                = "nursewell-daily-backup-${var.environment}"
  schedule_expression = "cron(0 0 * * ? *)" # Midnight UTC daily
}

resource "aws_cloudwatch_event_target" "backup_target" {
  rule      = aws_cloudwatch_event_rule.daily_backup.name
  target_id = "BackupLambda"
  arn       = aws_lambda_function.dynamodb_backup.arn
}

resource "aws_lambda_permission" "allow_eventbridge_backup" {
  statement_id  = "AllowEventBridgeInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.dynamodb_backup.function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.daily_backup.arn
}
