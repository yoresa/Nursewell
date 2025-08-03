variable "environment" {
  description = "Deployment environment: dev, staging, prod"
  default     = "prod"
}

variable "domain_name" {
  description = "Root domain for Nursewell"
  default     = "nursewell.co.uk"
}

variable "lambda_runtime" {
  default = "nodejs18.x"
}

variable "lambda_timeout" {
  default = 60
}
