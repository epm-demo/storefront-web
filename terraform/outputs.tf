locals {
  published_values = {
    "web-client-id"   = aws_cognito_user_pool_client.web.id
    "site-url"        = local.site_url
    "distribution-id" = aws_cloudfront_distribution.web.id
    "bucket-name"     = aws_s3_bucket.site.id
  }
}

resource "aws_ssm_parameter" "published" {
  for_each = local.published_values

  name  = "/epm-demo/storefront-web/${each.key}"
  type  = "String"
  value = each.value
}

output "site_url" {
  value = local.site_url
}

output "distribution_id" {
  value = aws_cloudfront_distribution.web.id
}

output "bucket_name" {
  value = aws_s3_bucket.site.id
}
