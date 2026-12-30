
# 1. Publicly accessible S3 bucket
resource "aws_s3_bucket" "insecure_bucket" {
  bucket = "arnica-qa-insecure-test-bucket"
}

resource "aws_s3_bucket_public_access_block" "public_access" {
  bucket = aws_s3_bucket.insecure_bucket.id

  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

# 2. Security group allowing traffic from anywhere
resource "aws_security_group" "insecure_sg" {
  name        = "insecure-security-group"
  description = "Allow unrestricted inbound traffic"

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 3389
    to_port     = 3389
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# 3. Unencrypted RDS database
resource "aws_db_instance" "insecure_db" {
  identifier        = "arnica-qa-insecure-db"
  engine            = "mysql"
  instance_class    = "db.t3.micro"
  allocated_storage = 20
  username          = "admin"
  password          = "TestPassword123!"
  publicly_accessible = true
  storage_encrypted = false
  skip_final_snapshot = true
}
