resource "aws_cognito_user_pool" "nursewell_pool" {
  name = "NursewellUserPool"

  # Core email attribute (required)
  schema {
    name                = "email"
    attribute_data_type = "String"
    required            = true
    mutable             = false
  }

  # Custom user type attribute (optional)
  # AWS does not allow required custom attributes during creation
  schema {
    name                = "user_type"
    attribute_data_type = "String"
    required            = false
    mutable             = true
  }

  auto_verified_attributes = ["email"]

  # Prevents Terraform errors if schema changes later
  lifecycle {
    ignore_changes = [schema]
  }
}

# Cognito App Client
resource "aws_cognito_user_pool_client" "nursewell_client" {
  name         = "NursewellClientApp"
  user_pool_id = aws_cognito_user_pool.nursewell_pool.id
  generate_secret = false

  explicit_auth_flows = [
    "ALLOW_USER_PASSWORD_AUTH",
    "ALLOW_REFRESH_TOKEN_AUTH",
    "ALLOW_USER_SRP_AUTH"
  ]
}

# Cognito User Groups
resource "aws_cognito_user_group" "clients" {
  name         = "clients"
  user_pool_id = aws_cognito_user_pool.nursewell_pool.id
}

resource "aws_cognito_user_group" "staff" {
  name         = "staff"
  user_pool_id = aws_cognito_user_pool.nursewell_pool.id
}

resource "aws_cognito_user_group" "admins" {
  name         = "admins"
  user_pool_id = aws_cognito_user_pool.nursewell_pool.id
}
