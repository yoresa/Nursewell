resource "aws_s3_bucket" "dynamodb_backups" {
  bucket = "nursewell-dynamodb-backups-${var.environment}"

  versioning { enabled = true }

  lifecycle_rule {
    id      = "glacier-transition"
    enabled = true

    transition {
      days          = 1
      storage_class = "DEEP_ARCHIVE"
    }

    expiration {
      days = 3650 # 10 years
    }
  }
}
