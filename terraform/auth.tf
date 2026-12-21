locals {
  site_url = "https://${aws_cloudfront_distribution.web.domain_name}"

  # Postman "Authorize using browser" (desktop) and the Postman web app return the code here.
  postman_callback_urls = [
    "https://oauth.pstmn.io/v1/callback",
    "https://oauth.pstmn.io/v1/browser-callback",
  ]
}

resource "aws_cognito_user_pool_client" "web" {
  name         = "epm-demo-web"
  user_pool_id = local.foundation["cognito/customers/pool-id"]

  generate_secret                      = false
  allowed_oauth_flows_user_pool_client = true
  allowed_oauth_flows                  = ["code"]
  allowed_oauth_scopes                 = ["openid", "email"]
  supported_identity_providers         = ["COGNITO"]
  callback_urls                        = concat(["${local.site_url}/callback", "${var.local_dev_origin}/callback"], local.postman_callback_urls)
  logout_urls                          = ["${local.site_url}/", "${var.local_dev_origin}/"]
  prevent_user_existence_errors        = "ENABLED"

  explicit_auth_flows = [
    "ALLOW_USER_SRP_AUTH",
    "ALLOW_REFRESH_TOKEN_AUTH",
    "ALLOW_USER_PASSWORD_AUTH",
  ]

  access_token_validity = 60

  token_validity_units {
    access_token = "minutes"
  }
}
