provider "aws" {
  region = "eu-west-2"
}

terraform {
  required_version = ">= 1.3"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

# Backend state can be configured here if using S3 for state storage
