locals {
  foundation_prefix = "/epm-demo/foundation"
  required_foundation_parameters = formatlist("${local.foundation_prefix}/%s", [
    "apigw/api-domain",
    "cognito/customers/pool-id",
  ])

  foundation = zipmap(
    [for name in data.aws_ssm_parameters_by_path.foundation.names : trimprefix(name, "${local.foundation_prefix}/")],
    nonsensitive(data.aws_ssm_parameters_by_path.foundation.values),
  )
}

data "aws_ssm_parameters_by_path" "foundation" {
  path      = local.foundation_prefix
  recursive = true

  lifecycle {
    postcondition {
      condition     = length(setsubtract(local.required_foundation_parameters, self.names)) == 0
      error_message = "Missing foundation SSM parameters: ${join(", ", sort(setsubtract(local.required_foundation_parameters, self.names)))}. Apply epm-demo/infra foundation first."
    }
  }
}

data "aws_caller_identity" "current" {}
