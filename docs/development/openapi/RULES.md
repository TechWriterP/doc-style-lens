# Requirements and advice

The statements of the OpenAPI Specification that say what must, should, or may be done, grouped by object. The text is quoted from the newest version that has the statement. Long statements link to the full text.

## Swagger Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-001 | `swagger` | The value MUST be `"2.0"`. | [2.0](https://spec.openapis.org/oas/v2.0.html#swagger-object) | Checked when the file opens |
| OAS-SPEC-002 | `host` | This MUST be the host only and does not include the scheme nor sub-paths. | [2.0](https://spec.openapis.org/oas/v2.0.html#swagger-object) | Checked: OAS-RULE-0028 |
| OAS-SPEC-003 | `host` | It MAY include a port. | [2.0](https://spec.openapis.org/oas/v2.0.html#swagger-object) | Permission or definition |
| OAS-SPEC-004 | `basePath` | The value MUST start with a leading slash (`/`). | [2.0](https://spec.openapis.org/oas/v2.0.html#swagger-object) | Checked: OAS-RULE-0028 |
| OAS-SPEC-005 | `schemes` | Values MUST be from the list: | [2.0](https://spec.openapis.org/oas/v2.0.html#operation-object) | Checked: OAS-RULE-0020 |
| OAS-SPEC-006 | `consumes` | Value MUST be as described under Mime Types. | [2.0](https://spec.openapis.org/oas/v2.0.html#operation-object) | Checked: OAS-RULE-0057 |
| OAS-SPEC-007 | `produces` | Value MUST be as described under Mime Types. | [2.0](https://spec.openapis.org/oas/v2.0.html#operation-object) | Checked: OAS-RULE-0057 |
| OAS-SPEC-008 | `tags` | Each tag name in the list MUST be unique. | [2.0](https://spec.openapis.org/oas/v2.0.html#swagger-object), [3.0](https://spec.openapis.org/oas/v3.0.4.html#openapi-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#openapi-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#openapi-object) | Checked: OAS-RULE-0061 |
| OAS-SPEC-009 | `^x-` | The field name MUST begin with `x-`, for example, `x-internal-id`. | [2.0](https://spec.openapis.org/oas/v2.0.html#scopes-object), [3.0](https://spec.openapis.org/oas/v3.0.4.html#specification-extensions), [3.1](https://spec.openapis.org/oas/v3.1.2.html#specification-extensions), [3.2](https://spec.openapis.org/oas/v3.2.1.html#specification-extensions) | Checked: OAS-RULE-0017 |

## Contact Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-010 | `url` | This MUST be in the form of a URL. | [2.0](https://spec.openapis.org/oas/v2.0.html#license-object), [3.0](https://spec.openapis.org/oas/v3.0.4.html#contact-object) | Checked: OAS-RULE-0021 |
| OAS-SPEC-011 | `email` | This MUST be in the form of an email address. | [2.0](https://spec.openapis.org/oas/v2.0.html#contact-object), [3.0](https://spec.openapis.org/oas/v3.0.4.html#contact-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#contact-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#contact-object) | Checked: OAS-RULE-0021 |
| OAS-SPEC-211 | `url` | This MUST be in the form of a URI. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#external-documentation-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#external-documentation-object) | Checked: OAS-RULE-0021 |

## Paths Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-012 | `/{path}` | The field name MUST begin with a forward slash (`/`). | [2.0](https://spec.openapis.org/oas/v2.0.html#paths-object), [3.0](https://spec.openapis.org/oas/v3.0.4.html#paths-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#paths-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#paths-object) | Checked: OAS-RULE-0030 |
| OAS-SPEC-058 | `/{path}` | Templated paths with the same hierarchy but different templated names MUST NOT exist as they are identical. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#paths-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#paths-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#paths-object) | Checked: OAS-RULE-0031 |
| OAS-SPEC-130 | Whole object | The Paths Object MAY be empty, due to Access Control List (ACL) constraints. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#paths-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#paths-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#paths-object) | Permission or definition |
| OAS-SPEC-318 | Whole object | Each template expression MUST NOT appear more than once in a single path template. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#path-templating) | Checked: OAS-RULE-0032 |

## Path Item Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-013 | `$ref` | The referenced structure MUST be in the format of a Path Item Object. | [2.0](https://spec.openapis.org/oas/v2.0.html#path-item-object) | Checked: OAS-RULE-0023 |
| OAS-SPEC-014 | `parameters` | The list MUST NOT include duplicated parameters. | [2.0](https://spec.openapis.org/oas/v2.0.html#operation-object), [3.0](https://spec.openapis.org/oas/v3.0.4.html#operation-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#operation-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#operation-object) | Checked: OAS-RULE-0034 |
| OAS-SPEC-059 | `$ref` | The value MUST be in the form of a URI, and the referenced structure MUST be in the form of a Path Item Object. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#path-item-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#path-item-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#path-item-object) | Checked: OAS-RULE-0021, OAS-RULE-0023 |
| OAS-SPEC-131 | Whole object | A Path Item MAY be empty, due to ACL constraints. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#path-item-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#path-item-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#path-item-object) | Permission or definition |
| OAS-SPEC-270 | `additionalOperations` | This map MUST NOT contain any entry for the methods that can be defined by other fixed fields with Operation Object values (e.g. no `POST` entry, as the `post` field is used for this method). | [3.2](https://spec.openapis.org/oas/v3.2.1.html#path-item-object) | Checked: OAS-RULE-0043 |

## Operation Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-015 | `summary` | For maximum readability in the swagger-ui, this field SHOULD be less than 120 characters. | [2.0](https://spec.openapis.org/oas/v2.0.html#operation-object) | Checked: OAS-RULE-0069 |
| OAS-SPEC-016 | `operationId` | The id MUST be unique among all operations described in the API. | [2.0](https://spec.openapis.org/oas/v2.0.html#operation-object), [3.0](https://spec.openapis.org/oas/v3.0.4.html#operation-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#operation-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#operation-object) | Checked: OAS-RULE-0012 |
| OAS-SPEC-017 | `operationId` | Tools and libraries MAY use the operationId to uniquely identify an operation, therefore, it is RECOMMENDED to follow common programming naming conventions. | [2.0](https://spec.openapis.org/oas/v2.0.html#operation-object), [3.0](https://spec.openapis.org/oas/v3.0.4.html#operation-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#operation-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#operation-object) | Needs a person |
| OAS-SPEC-018 | `consumes` | An empty value MAY be used to clear the global definition. | [2.0](https://spec.openapis.org/oas/v2.0.html#operation-object) | Permission or definition |
| OAS-SPEC-019 | `produces` | An empty value MAY be used to clear the global definition. | [2.0](https://spec.openapis.org/oas/v2.0.html#operation-object) | Permission or definition |
| OAS-SPEC-060 | `requestBody` | In other cases where the HTTP spec is vague (such as GET, HEAD and DELETE), `requestBody` SHALL be ignored by consumers. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#operation-object) | Checked: OAS-RULE-0042 |
| OAS-SPEC-061 | `deprecated` | Consumers SHOULD refrain from usage of the declared operation. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#operation-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#operation-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#operation-object) | For tools, not for API files |
| OAS-SPEC-214 | `requestBody` | In other cases where the HTTP spec discourages message content (such as GET and DELETE), `requestBody` is permitted but does not have well-defined semantics and SHOULD be avoided if possible. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#operation-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#operation-object) | Checked: OAS-RULE-0042 |

## External Documentation Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-020 | `url` | Value MUST be in the format of a URL. | [2.0](https://spec.openapis.org/oas/v2.0.html#external-documentation-object) | Checked: OAS-RULE-0021 |

## Parameter Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-021 | `name` | If `in` is `"path"`, the `name` field MUST correspond to the associated path segment from the path field in the Paths Object. | [2.0](https://spec.openapis.org/oas/v2.0.html#parameter-object) | Checked: OAS-RULE-0032 |
| OAS-SPEC-022 | `required` | If the parameter is `in` “path”, this property is required and its value MUST be `true`. | [2.0](https://spec.openapis.org/oas/v2.0.html#parameter-object) | Checked: OAS-RULE-0033 |
| OAS-SPEC-023 | `required` | Otherwise, the field MAY be included and its default value is `false`. | [2.0](https://spec.openapis.org/oas/v2.0.html#parameter-object), [3.0](https://spec.openapis.org/oas/v3.0.4.html#parameter-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#parameter-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#parameter-object) | Permission or definition |
| OAS-SPEC-024 | `type` | The value MUST be one of `"string"`, `"number"`, `"integer"`, `"boolean"`, `"array"` or `"file"`. | [2.0](https://spec.openapis.org/oas/v2.0.html#parameter-object) | Checked: OAS-RULE-0020 |
| OAS-SPEC-025 | `type` | If `type` is `"file"`, the `consumes` MUST be either `"multipart/form-data"`, `" application/x-www-form-urlencoded"` or both and the parameter MUST be `in` `"formData"`. | [2.0](https://spec.openapis.org/oas/v2.0.html#parameter-object) | Checked: OAS-RULE-0040 |
| OAS-SPEC-026 | `default` | Unlike JSON Schema this value MUST conform to the defined `type` for this parameter. | [2.0](https://spec.openapis.org/oas/v2.0.html#parameter-object) | Checked: OAS-RULE-0050 |
| OAS-SPEC-062 | `name` | If `in` is `"path"`, the `name` field MUST correspond to a single template expression occurring within the path field in the Paths Object. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#parameter-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#parameter-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#parameter-object) | Checked: OAS-RULE-0032 |
| OAS-SPEC-063 | `name` | If `in` is `"header"` and the `name` field is `"Accept"`, `"Content-Type"` or `"Authorization"`, the parameter definition SHALL be ignored. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#parameter-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#parameter-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#parameter-object) | Checked: OAS-RULE-0036 |
| OAS-SPEC-064 | `required` | If the parameter location is `"path"`, this field is REQUIRED and its value MUST be `true`. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#parameter-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#parameter-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#parameter-object) | Checked: OAS-RULE-0033 |
| OAS-SPEC-065 | `deprecated` | Specifies that a parameter is deprecated and SHOULD be transitioned out of usage. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#parameter-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#parameter-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#parameter-object) | Needs a person |
| OAS-SPEC-066 | `allowEmptyValue` | If `true`, clients MAY pass a zero-length string value in place of parameters that would otherwise be omitted entirely, which the server SHOULD interpret as the parameter being unused. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#parameter-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#parameter-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#parameter-object) | For tools, not for API files |
| OAS-SPEC-067 | `allowEmptyValue` | If `style` is used, and if behavior is n/a (cannot be serialized), the value of `allowEmptyValue` SHALL be ignored. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#parameter-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#parameter-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#parameter-object) | For tools, not for API files |
| OAS-SPEC-068 | `allowEmptyValue` | Use of this field is NOT RECOMMENDED, and it is likely to be removed in a later revision. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#parameter-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#parameter-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#parameter-object) | Checked: OAS-RULE-0039 |
| OAS-SPEC-069 | `content` | The map MUST only contain one entry. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#header-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#header-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#header-object) | Checked: OAS-RULE-0035 |
| OAS-SPEC-132 | Whole object | Parameter Objects MUST include either a `content` field or a `schema` field, but not both. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-9), [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-9), [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields-9) | Checked: OAS-RULE-0035 |
| OAS-SPEC-133 | Whole object | These fields MAY be used with either `content` or `schema`. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#common-fixed-fields-1), [3.1](https://spec.openapis.org/oas/v3.1.2.html#common-fixed-fields-1), [3.2](https://spec.openapis.org/oas/v3.2.1.html#common-fixed-fields-1) | Permission or definition |
| OAS-SPEC-134 | Whole object | When `example` or `examples` are provided in conjunction with the `schema` field, the example SHOULD match the specified schema and follow the prescribed serialization strategy for the parameter. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-for-use-with-schema), [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-for-use-with-schema) | Checked: OAS-RULE-0051 |
| OAS-SPEC-135 | Whole object | The `example` and `examples` fields are mutually exclusive, and if either is present it SHALL override any `example` in the schema. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-for-use-with-schema-0), [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-for-use-with-schema-0) | Checked: OAS-RULE-0038 |
| OAS-SPEC-136 | Whole object | Serializing with `schema` is NOT RECOMMENDED for `in: | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-for-use-with-schema), [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-for-use-with-schema) | Needs a person |
| OAS-SPEC-137 | Whole object | Using `content` with a `text/plain` media type is RECOMMENDED for `in: | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-for-use-with-content), [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-for-use-with-content) | Needs a person |
| OAS-SPEC-138 | Whole object | Note that the `?` prefix is not appropriate for serializing `application/x-www-form-urlencoded` HTTP message bodies, and MUST be stripped or (if constructing the string manually) not added when used in that context; see the Encoding Object for more information | [3.0](https://spec.openapis.org/oas/v3.0.4.html#style-examples) | For tools, not for API files |
| OAS-SPEC-234 | Whole object | "header"` parameters with `schema`, URI percent-encoding MUST NOT be applied; if using an RFC6570 implementation that automatically applies it, it MUST be removed before use. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-for-use-with-schema) | For tools, not for API files |
| OAS-SPEC-235 | Whole object | Implementations MUST pass header values through unchanged rather than attempting to automatically quote header values, as the quoting rules vary too widely among different headers; see Appendix D for guidance on quoting and escaping. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-for-use-with-schema-0), [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields-for-use-with-schema-0) | For tools, not for API files |
| OAS-SPEC-236 | Whole object | All API URLs MUST successfully parse and percent-decode using [RFC3986] rules. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#url-percent-encoding), [3.2](https://spec.openapis.org/oas/v3.2.1.html#url-percent-encoding) | For tools, not for API files |
| OAS-SPEC-237 | Whole object | "query"`, MUST also successfully parse and percent-decode using [WHATWG-URL] rules, including treating non-percent-encoded `+` as an escaped space character. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#url-percent-encoding), [3.2](https://spec.openapis.org/oas/v3.2.1.html#url-percent-encoding) | For tools, not for API files |
| OAS-SPEC-238 | Whole object | Reserved characters MUST NOT be percent-encoded when being used for reserved purposes such as `&=+` for `form-urlencoded` or `,` for delimiting non-exploded array and object values in RFC6570 expansions. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#url-percent-encoding), [3.2](https://spec.openapis.org/oas/v3.2.1.html#url-percent-encoding) | For tools, not for API files |
| OAS-SPEC-239 | Whole object | "form", explode: false`, the name and any delimiter between the name and value MUST be included. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#serialization-and-examples), [3.2](https://spec.openapis.org/oas/v3.2.1.html#serialization-and-examples) | For tools, not for API files |
| OAS-SPEC-240 | Whole object | The `matrix` and `label` styles produce a leading delimiter which is always a valid part of the serialization and MUST be included. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#serialization-and-examples), [3.2](https://spec.openapis.org/oas/v3.2.1.html#serialization-and-examples) | For tools, not for API files |
| OAS-SPEC-241 | Whole object | As the suitability of either delimiter depends on where in the query string the parameter occurs, as well as whether it is in a URI or in `application/x-www-form-urlencoded` content, this leading delimiter MUST NOT be included in examples of individual parameters or media type documents. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#serialization-and-examples), [3.2](https://spec.openapis.org/oas/v3.2.1.html#serialization-and-examples) | For tools, not for API files |
| OAS-SPEC-242 | Whole object | For headers, the header name MUST NOT be included as part of the serialization, as it is never part of the RFC6570-derived result. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#serialization-and-examples), [3.2](https://spec.openapis.org/oas/v3.2.1.html#serialization-and-examples) | For tools, not for API files |
| OAS-SPEC-271 | `style` | "cookie"` SHOULD be used with `in: | [3.2](https://spec.openapis.org/oas/v3.2.1.html#parameter-object) | Needs a person |
| OAS-SPEC-319 | Whole object | MUST NOT appear in the same operation (or in the operation’s path-item) as an `in: | [3.2](https://spec.openapis.org/oas/v3.2.1.html#parameter-locations) | Checked: OAS-RULE-0041 |
| OAS-SPEC-320 | Whole object | querystring - A parameter that treats the entire URL query string as a value which MUST be specified using the `content` field, most often with media type `application/x-www-form-urlencoded` using Encoding Objects in the same way as with request bodies of that media type; | [3.2](https://spec.openapis.org/oas/v3.2.1.html#parameter-locations) | Checked: OAS-RULE-0041 |
| OAS-SPEC-321 | Whole object | MUST NOT appear more than once, and MUST NOT appear in the same operation (or in the operation’s path-item) as any `in: | [3.2](https://spec.openapis.org/oas/v3.2.1.html#parameter-locations) | Checked: OAS-RULE-0041 |
| OAS-SPEC-322 | Whole object | These fields MUST NOT be used with `in: | [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields-for-use-with-schema) | Checked: OAS-RULE-0041 |
| OAS-SPEC-323 | Whole object | When serializing these values, URI percent-encoding MUST NOT be applied. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields-for-use-with-schema) | For tools, not for API files |
| OAS-SPEC-324 | Whole object | When parsing these parameters, any apparent percent-encoding MUST NOT be decoded. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields-for-use-with-schema) | For tools, not for API files |
| OAS-SPEC-325 | Whole object | If using an RFC6570 implementation that automatically performs encoding or decoding steps, the steps MUST be undone before use. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields-for-use-with-schema) | For tools, not for API files |
| OAS-SPEC-326 | Whole object | In these cases, implementations MUST pass values through unchanged rather than attempting to quote or escape them, as the quoting rules for headers and escaping conventions for cookies vary too widely to be performed automatically; see Appendix D for guidance on quoting and escaping. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields-for-use-with-schema) | For tools, not for API files |
| OAS-SPEC-327 | Whole object | `n1=v1; n2=v2`), and no percent-encoding or other escaping is applied; data values that require any sort of escaping MUST be provided in escaped form. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#style-values) | For tools, not for API files |

## Items Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-027 | `type` | The value MUST be one of `"string"`, `"number"`, `"integer"`, `"boolean"`, or `"array"`. | [2.0](https://spec.openapis.org/oas/v2.0.html#header-object) | Checked: OAS-RULE-0020 |
| OAS-SPEC-028 | `default` | Unlike JSON Schema this value MUST conform to the defined `type` for the data type. | [2.0](https://spec.openapis.org/oas/v2.0.html#items-object) | Checked: OAS-RULE-0050 |

## Response Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-029 | `schema` | This SHOULD be accompanied by a relevant `produces` mime-type. | [2.0](https://spec.openapis.org/oas/v2.0.html#response-object) | Needs a person |
| OAS-SPEC-080 | `headers` | If a response header is defined with the name `"Content-Type"`, it SHALL be ignored. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#response-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#response-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#response-object) | Checked: OAS-RULE-0036 |

## Example Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-030 | `{mime type}` | The name of the property MUST be one of the Operation `produces` values (either implicit or inherited). | [2.0](https://spec.openapis.org/oas/v2.0.html#example-object) | Checked: OAS-RULE-0057 |
| OAS-SPEC-031 | `{mime type}` | The value SHOULD be an example of what such a response would look like. | [2.0](https://spec.openapis.org/oas/v2.0.html#example-object) | Needs a person |
| OAS-SPEC-149 | Whole object | In all cases, the example value SHOULD be compatible with the schema of its associated value. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-15), [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-15), [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields-15) | Checked: OAS-RULE-0051 |
| OAS-SPEC-150 | Whole object | Tooling implementations MAY choose to validate compatibility automatically, and reject the example value(s) if incompatible. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-15), [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-15), [3.2](https://spec.openapis.org/oas/v3.2.1.html#validating-examples) | For tools, not for API files |
| OAS-SPEC-151 | Whole object | The mutually exclusive fields in the Parameter or Media Type Objects are used to show example values which SHOULD both match the schema and be formatted as they would appear as a serialized parameter or within a media type representation. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#working-with-examples) | Checked: OAS-RULE-0038, OAS-RULE-0051 |
| OAS-SPEC-152 | Whole object | Because examples using these fields represent the final serialized form of the data, they SHALL override any `example` in the corresponding Schema Object. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#working-with-examples), [3.1](https://spec.openapis.org/oas/v3.1.2.html#working-with-examples) | For tools, not for API files |
| OAS-SPEC-247 | Whole object | The mutually exclusive fields in the Parameter, Header, or Media Type Objects are used to show example values which SHOULD both match the schema and be formatted as they would appear as a serialized parameter, serialized header, or within a media type representation. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#working-with-examples) | Checked: OAS-RULE-0038, OAS-RULE-0051 |
| OAS-SPEC-281 | `dataValue` | An example of the data structure that MUST be valid according to the relevant Schema Object. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#example-object) | Checked: OAS-RULE-0051 |
| OAS-SPEC-282 | `dataValue` | If this field is present, `value` MUST be absent. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#example-object) | Checked: OAS-RULE-0038 |
| OAS-SPEC-283 | `serializedValue` | If `dataValue` is present, then this field SHOULD contain the serialization of the given data. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#example-object) | Needs a person |
| OAS-SPEC-284 | `serializedValue` | Otherwise, it SHOULD be the valid serialization of a data value that itself MUST be valid as described for `dataValue`. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#example-object) | Needs a person |
| OAS-SPEC-285 | `serializedValue` | This field SHOULD NOT be used if the serialization format is JSON, as the data form is easier to work with. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#example-object) | Needs a person |
| OAS-SPEC-286 | `serializedValue` | If this field is present, `value`, and `externalValue` MUST be absent. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#example-object) | Checked: OAS-RULE-0038 |
| OAS-SPEC-287 | `externalValue` | If `dataValue` is present, then this field SHOULD identify a serialization of the given data. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#example-object) | Needs a person |
| OAS-SPEC-288 | `externalValue` | Otherwise, the value SHOULD identify the valid serialization of a data value that itself MUST be valid as described for `dataValue`. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#example-object) | Needs a person |
| OAS-SPEC-289 | `externalValue` | If this field is present, `serializedValue` and `value` MUST be absent. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#example-object) | Checked: OAS-RULE-0038 |
| OAS-SPEC-354 | Whole object | OAD authors SHOULD use other fields to ensure interoperability. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#json-compatible-and-value-safe-examples) | Needs a person |
| OAS-SPEC-355 | Whole object | The `serializedValue` and `externalValue` fields both MUST show the serialized form of the data. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#choosing-which-field-s-to-use) | Needs a person |
| OAS-SPEC-356 | Whole object | For `externalValue`, if the character set is neither explicitly stated nor determined by the format or media type specification, implementations SHOULD assume UTF-8. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#criteria-for-serializedvalue) | For tools, not for API files |

## Header Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-032 | `default` | Unlike JSON Schema this value MUST conform to the defined `type` for the header. | [2.0](https://spec.openapis.org/oas/v2.0.html#header-object) | Checked: OAS-RULE-0050 |
| OAS-SPEC-082 | `deprecated` | Specifies that the header is deprecated and SHOULD be transitioned out of usage. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#header-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#header-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#header-object) | Needs a person |
| OAS-SPEC-159 | Whole object | `name` MUST NOT be specified, it is given in the corresponding `headers` map. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#header-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#header-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#header-object) | Checked: OAS-RULE-0017 |
| OAS-SPEC-160 | Whole object | `in` MUST NOT be specified, it is implicitly in `header`. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#header-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#header-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#header-object) | Checked: OAS-RULE-0017 |
| OAS-SPEC-161 | Whole object | All traits that are affected by the location MUST be applicable to a location of `header` (for example, `style`). | [3.0](https://spec.openapis.org/oas/v3.0.4.html#header-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#header-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#header-object) | Checked: OAS-RULE-0037 |
| OAS-SPEC-162 | Whole object | This means that `allowEmptyValue` MUST NOT be used, and `style`, if used, MUST be limited to `"simple"`. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#header-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#header-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#header-object) | Checked: OAS-RULE-0017, OAS-RULE-0037 |
| OAS-SPEC-163 | Whole object | When `example` or `examples` are provided in conjunction with the `schema` field, the example SHOULD match the specified schema and follow the prescribed serialization strategy for the header. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-for-use-with-schema-0), [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-for-use-with-schema-0) | Checked: OAS-RULE-0051 |
| OAS-SPEC-164 | Whole object | Serializing with `schema` is NOT RECOMMENDED for headers with parameters (name=value pairs following a `;`) in their values, or where values might have non-URL-safe characters; see Appendix D for details. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-for-use-with-schema-0) | Needs a person |
| OAS-SPEC-165 | Whole object | Using `content` with a `text/plain` media type is RECOMMENDED for headers where the `schema` strategy is not appropriate. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-for-use-with-content-0) | Needs a person |
| OAS-SPEC-249 | Whole object | When serializing headers with `schema`, URI percent-encoding MUST NOT be applied; if using an RFC6570 implementation that automatically applies it, it MUST be removed before use. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-for-use-with-schema-0), [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields-for-use-with-schema-0) | For tools, not for API files |
| OAS-SPEC-357 | Whole object | To use either of these media types, the `schema` in the Media Type Object MUST describe the links as they would be structured in the `application/linkset+json` format. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#modeling-link-headers) | Needs a person |
| OAS-SPEC-358 | Whole object | If the Media Type Object’s parent key is `application/linkset`, then the serialization MUST be the equivalent representation of the `schema`-modeled links in the `application/linkset` format. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#modeling-link-headers) | For tools, not for API files |
| OAS-SPEC-359 | Whole object | "header"`), the serialization MUST be made compatible with the HTTP field syntax as described by [RFC9264] Section 4.1. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#modeling-link-headers) | For tools, not for API files |
| OAS-SPEC-360 | Whole object | However, because examples and values modeled with `content` do not incorporate the header name, for these fields `Set-Cookie` MUST be handled by placing each value on a separate line, without the header name or the `:` delimiter. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#representing-the-set-cookie-header) | For tools, not for API files |
| OAS-SPEC-361 | Whole object | Note also that any URI percent-encoding, base64 encoding, or other escaping MUST be performed prior to supplying the data to OAS tooling; see Appendix D for details. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#representing-the-set-cookie-header) | Needs a person |

## Schema Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-033 | `discriminator` | The property name used MUST be defined at this schema and it MUST be in the `required` property list. | [2.0](https://spec.openapis.org/oas/v2.0.html#schema-object) | Checked: OAS-RULE-0052 |
| OAS-SPEC-034 | `discriminator` | When used, the value MUST be the name of this schema or any schema that inherits it. | [2.0](https://spec.openapis.org/oas/v2.0.html#schema-object) | Needs a person |
| OAS-SPEC-035 | `readOnly` | This means that it MAY be sent as part of a response but SHOULD NOT be sent as part of the request. | [2.0](https://spec.openapis.org/oas/v2.0.html#schema-object), [3.0](https://spec.openapis.org/oas/v3.0.4.html#schema-object) | Needs a person |
| OAS-SPEC-036 | `readOnly` | Properties marked as `readOnly` being `true` SHOULD NOT be in the `required` list of the defined schema. | [2.0](https://spec.openapis.org/oas/v2.0.html#schema-object) | Checked: OAS-RULE-0049 |
| OAS-SPEC-037 | `xml` | This MAY be used only on property schemas. | [2.0](https://spec.openapis.org/oas/v2.0.html#schema-object), [3.0](https://spec.openapis.org/oas/v3.0.4.html#schema-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#schema-object) | Needs a person |
| OAS-SPEC-038 | `namespace` | Value SHOULD be in the form of a URL. | [2.0](https://spec.openapis.org/oas/v2.0.html#schema-object) | Checked: OAS-RULE-0055 |
| OAS-SPEC-039 | `wrapped` | MAY be used only for an array definition. | [2.0](https://spec.openapis.org/oas/v2.0.html#schema-object), [3.0](https://spec.openapis.org/oas/v3.0.4.html#discriminator-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#discriminator-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#xml-object) | Checked: OAS-RULE-0055 |
| OAS-SPEC-045 | Whole object | default (Unlike JSON Schema, the value MUST conform to the defined type for the Schema Object) | [2.0](https://spec.openapis.org/oas/v2.0.html#schema-object) | Checked: OAS-RULE-0050 |
| OAS-SPEC-046 | Whole object | As such, the `discriminator` field MUST be a required field. | [2.0](https://spec.openapis.org/oas/v2.0.html#composition-and-inheritance-polymorphism), [3.0](https://spec.openapis.org/oas/v3.0.4.html#composition-and-inheritance-polymorphism), [3.1](https://spec.openapis.org/oas/v3.1.2.html#composition-and-inheritance-polymorphism) | Checked: OAS-RULE-0052 |
| OAS-SPEC-083 | `readOnly` | A property MUST NOT be marked as both `readOnly` and `writeOnly` being `true`. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#schema-object) | Checked: OAS-RULE-0049 |
| OAS-SPEC-084 | `writeOnly` | Therefore, it MAY be sent as part of a request but SHOULD NOT be sent as part of the response. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#schema-object) | Needs a person |
| OAS-SPEC-085 | `writeOnly` | A property MUST NOT be marked as both `readOnly` and `writeOnly` being `true`. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#schema-object) | Checked: OAS-RULE-0049 |
| OAS-SPEC-086 | `deprecated` | Specifies that a schema is deprecated and SHOULD be transitioned out of usage. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#schema-object) | Needs a person |
| OAS-SPEC-167 | Whole object | pattern (This string SHOULD be a valid regular expression, according to the Ecma-262 Edition 5.1 regular expression dialect) | [3.0](https://spec.openapis.org/oas/v3.0.4.html#json-schema-keywords) | Checked: OAS-RULE-0054 |
| OAS-SPEC-168 | Whole object | type - Value MUST be a string. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#json-schema-keywords) | Checked: OAS-RULE-0019 |
| OAS-SPEC-169 | Whole object | Inline or referenced schema MUST be of a Schema Object and not a standard JSON Schema. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#json-schema-keywords) | Checked: OAS-RULE-0017 |
| OAS-SPEC-170 | Whole object | items - Value MUST be an object and not an array. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#json-schema-keywords) | Checked: OAS-RULE-0019 |
| OAS-SPEC-171 | Whole object | `items` MUST be present if `type` is `"array"`. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#json-schema-keywords) | Checked: OAS-RULE-0048 |
| OAS-SPEC-172 | Whole object | properties - Property definitions MUST be a Schema Object and not a standard JSON Schema (inline or referenced). | [3.0](https://spec.openapis.org/oas/v3.0.4.html#json-schema-keywords) | Checked: OAS-RULE-0017 |
| OAS-SPEC-173 | Whole object | description - [CommonMark] syntax MAY be used for rich text representation. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#json-schema-keywords), [3.1](https://spec.openapis.org/oas/v3.1.2.html#json-schema-keywords), [3.2](https://spec.openapis.org/oas/v3.2.1.html#json-schema-keywords) | Permission or definition |
| OAS-SPEC-174 | Whole object | Unlike JSON Schema, the value MUST conform to the defined `type` for the Schema Object defined at the same level. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#json-schema-keywords) | Checked: OAS-RULE-0050 |
| OAS-SPEC-175 | Whole object | Other than the JSON Schema subset fields, the following fields MAY be used for further schema documentation: | [3.0](https://spec.openapis.org/oas/v3.0.4.html#json-schema-keywords) | Permission or definition |
| OAS-SPEC-250 | Whole object | The empty schema (which allows any instance to validate) MAY be represented by the boolean value `true` and a schema which allows no instance to validate MAY be represented by the boolean value `false`. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#schema-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#schema-object) | Permission or definition |
| OAS-SPEC-251 | Whole object | JSON Schema implementations MAY choose to treat keywords defined by the OpenAPI Specification’s base vocabulary as unknown keywords, due to its inclusion in the OAS dialect with a `$vocabulary` value of `false`. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#json-schema-keywords), [3.2](https://spec.openapis.org/oas/v3.2.1.html#json-schema-keywords) | For tools, not for API files |
| OAS-SPEC-252 | Whole object | OAS implementations MAY use such annotations, including extensions not recognized as part of a declared JSON Schema vocabulary, as the basis for further validation. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#extended-validation-with-annotations), [3.2](https://spec.openapis.org/oas/v3.2.1.html#extended-validation-with-annotations) | For tools, not for API files |
| OAS-SPEC-253 | Whole object | Extended validation is one way that these constraints MAY be enforced. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#non-validating-constraint-keywords), [3.2](https://spec.openapis.org/oas/v3.2.1.html#non-validating-constraint-keywords) | For tools, not for API files |
| OAS-SPEC-254 | Whole object | Validation of these keywords MAY be done by checking the annotation, the read or write direction, and (if relevant) the current value of the field. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#validating-readonly-and-writeonly), [3.2](https://spec.openapis.org/oas/v3.2.1.html#validating-readonly-and-writeonly) | For tools, not for API files |
| OAS-SPEC-255 | Whole object | JSON Schema Validation Draft 2020-12 Section 9.4 defines the expectations of these keywords, including that a resource (described as the “owning authority”) MAY either ignore a `readOnly` field or treat it as an error. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#validating-readonly-and-writeonly), [3.2](https://spec.openapis.org/oas/v3.2.1.html#validating-readonly-and-writeonly) | For tools, not for API files |
| OAS-SPEC-256 | Whole object | Implementations SHOULD support defining generic or template data structures using JSON Schema’s dynamic referencing feature: | [3.1](https://spec.openapis.org/oas/v3.1.2.html#generic-template-data-structures), [3.2](https://spec.openapis.org/oas/v3.2.1.html#generic-template-data-structures) | For tools, not for API files |
| OAS-SPEC-257 | Whole object | Implementations MAY support recognizing a `oneOf` or `anyOf` where each subschema in the keyword’s array consists of a `const` keyword and annotations such as `title` or `description` as an enumerated type with additional information. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#annotated-enumerations), [3.2](https://spec.openapis.org/oas/v3.2.1.html#annotated-enumerations) | For tools, not for API files |
| OAS-SPEC-258 | Whole object | The `$schema` keyword MAY be present in any Schema Object that is a schema resource root, and if present MUST be used to determine which dialect should be used when processing the schema. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#specifying-schema-dialects), [3.2](https://spec.openapis.org/oas/v3.2.1.html#specifying-schema-dialects) | For tools, not for API files |
| OAS-SPEC-259 | Whole object | Tooling MUST support the OAS dialect schema id, and MAY support additional values of `$schema`. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#specifying-schema-dialects), [3.2](https://spec.openapis.org/oas/v3.2.1.html#specifying-schema-dialects) | For tools, not for API files |
| OAS-SPEC-260 | Whole object | If this default is not set, then the OAS dialect schema id MUST be used for these Schema Objects. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#specifying-schema-dialects), [3.2](https://spec.openapis.org/oas/v3.2.1.html#specifying-schema-dialects) | For tools, not for API files |
| OAS-SPEC-261 | Whole object | For standalone JSON Schema documents that do not set `$schema`, or for Schema Objects in OpenAPI description documents that are not complete documents, the dialect SHOULD be assumed to be the OAS dialect. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#specifying-schema-dialects), [3.2](https://spec.openapis.org/oas/v3.2.1.html#specifying-schema-dialects) | For tools, not for API files |
| OAS-SPEC-262 | Whole object | However, for maximum interoperability, it is RECOMMENDED that OpenAPI description authors explicitly set the dialect through `$schema` in such documents. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#specifying-schema-dialects), [3.2](https://spec.openapis.org/oas/v3.2.1.html#specifying-schema-dialects) | Needs a person |
| OAS-SPEC-362 | Whole object | The application form, which incorporates any additional information conveyed by JSON Schema keywords such as `format` and `contentMediaType`, and possibly additional information such as class hierarchies that are beyond the scope of this specification, although they MAY be based on specification elements such as the Discriminator Object or guidance regarding Data Modeling Techniques. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#parsing-and-serializing) | Permission or definition |
| OAS-SPEC-363 | Whole object | When inspecting schemas, given a starting point schema, implementations MUST examine that schema and all schemas that can be reached from it by following only `$ref` and `allOf` keywords. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#non-json-data) | For tools, not for API files |
| OAS-SPEC-364 | Whole object | Schema Objects that do not contain `type` MUST be considered to allow all types, regardless of which other keywords are present (e.g. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#non-json-data) | For tools, not for API files |
| OAS-SPEC-365 | Whole object | Implementations MAY inspect subschemas or possible reference targets of other keywords such as `oneOf` or `$dynamicRef`, but MUST NOT attempt to resolve ambiguities. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#non-json-data) | For tools, not for API files |
| OAS-SPEC-366 | Whole object | Due to these limited requirements for searching schemas, serializers that have access to validated data MUST inspect the data if possible; implementations that either do not work with runtime data (such as code generators) or cannot access validated data for some reason MUST fall back to schema inspection. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#non-json-data) | For tools, not for API files |
| OAS-SPEC-367 | Whole object | OAS Implementations that do not have access to a binary-instance-supporting JSON Schema implementation MUST examine schemas and apply them in accordance with Working with Binary Data. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#schema-evaluation-and-binary-data) | For tools, not for API files |
| OAS-SPEC-368 | Whole object | The discriminating property MAY be defined as required or optional, but when defined as an optional property the Discriminator Object MUST include a `defaultMapping` field that specifies which schema of the `anyOf` or `oneOf`, or which schema that references the current schema in an `allOf`, is expected to validate the structure of the model when the discriminating property is not present. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#composition-and-inheritance-polymorphism) | Checked: OAS-RULE-0052 |

## Security Scheme Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-040 | `authorizationUrl` | This SHOULD be in the form of a URL. | [2.0](https://spec.openapis.org/oas/v2.0.html#security-scheme-object) | Checked: OAS-RULE-0021 |
| OAS-SPEC-041 | `tokenUrl` | This SHOULD be in the form of a URL. | [2.0](https://spec.openapis.org/oas/v2.0.html#security-scheme-object) | Checked: OAS-RULE-0021 |
| OAS-SPEC-089 | `scheme` | The values used SHOULD be registered in the IANA Authentication Scheme registry. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#security-scheme-object-0), [3.1](https://spec.openapis.org/oas/v3.1.2.html#security-scheme-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#security-scheme-object) | Checked: OAS-RULE-0068 |
| OAS-SPEC-296 | `deprecated` | Consumers SHOULD refrain from usage of the declared scheme. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#security-scheme-object) | Needs a person |

## Security Requirement Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-042 | `{name}` | For other security scheme types, the array MUST be empty. | [2.0](https://spec.openapis.org/oas/v2.0.html#security-requirement-object), [3.0](https://spec.openapis.org/oas/v3.0.4.html#security-requirement-object) | Checked: OAS-RULE-0059 |
| OAS-SPEC-047 | Whole object | The name used for each property MUST correspond to a security scheme declared in the Security Definitions. | [2.0](https://spec.openapis.org/oas/v2.0.html#security-requirement-object) | Checked: OAS-RULE-0058 |
| OAS-SPEC-094 | `{name}` | Each name MUST correspond to a security scheme which is declared in the Security Schemes under the Components Object. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#security-requirement-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#security-requirement-object) | Checked: OAS-RULE-0058 |
| OAS-SPEC-095 | `{name}` | If the security scheme is of type `"oauth2"` or `"openIdConnect"`, then the value is a list of scope names required for the execution, and the list MAY be empty if authorization does not require a specified scope. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#security-requirement-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#security-requirement-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#security-requirement-object) | Permission or definition |
| OAS-SPEC-190 | Whole object | The name used for each property MUST correspond to a security scheme declared in the Security Schemes under the Components Object. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#security-requirement-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#security-requirement-object) | Checked: OAS-RULE-0058 |
| OAS-SPEC-191 | Whole object | A Security Requirement Object MAY refer to multiple security schemes in which case all schemes MUST be satisfied for a request to be authorized. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#security-requirement-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#security-requirement-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#security-requirement-object) | For tools, not for API files |
| OAS-SPEC-223 | `{name}` | For other security scheme types, the array MAY contain a list of role names which are required for the execution, but are not otherwise defined or exchanged in-band. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#security-requirement-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#security-requirement-object) | Permission or definition |
| OAS-SPEC-298 | `{name}` | Each name or URI MUST correspond to a security scheme as described above. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#security-requirement-object) | Checked: OAS-RULE-0058 |
| OAS-SPEC-374 | Whole object | The name used for each property MUST either correspond to a security scheme declared in the Security Schemes under the Components Object, or be the URI of a Security Scheme Object. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#security-requirement-object) | Checked: OAS-RULE-0058 |
| OAS-SPEC-375 | Whole object | Property names that are identical to a component name under the Components Object MUST be treated as a component name. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#security-requirement-object) | For tools, not for API files |
| OAS-SPEC-376 | Whole object | Using a Security Scheme component name that appears to be a URI is NOT RECOMMENDED, as the precedence of component-name-matching over URI resolution, which is necessary to maintain compatibility with prior OAS versions, is counter-intuitive. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#security-requirement-object) | Needs a person |

## Version 2.0

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-043 | Whole object | The key words “MUST”, “MUST NOT”, “REQUIRED”, “SHALL”, “SHALL NOT”, “SHOULD”, “SHOULD NOT”, “RECOMMENDED”, “MAY”, and “OPTIONAL” in this document are to be interpreted as described in [RFC2119]. | [2.0](https://spec.openapis.org/oas/v2.0.html#fka-swagger-restful-api-documentation-specification) | Permission or definition |

## Responses Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-044 | Whole object | The Responses Object MUST contain at least one response code, and if only one response code is provided it SHOULD be the response for a successful operation call. | [2.0](https://spec.openapis.org/oas/v2.0.html#responses-object), [3.0](https://spec.openapis.org/oas/v3.0.4.html#responses-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#responses-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#responses-object) | Checked: OAS-RULE-0044, OAS-RULE-0064 |
| OAS-SPEC-078 | `HTTP Status Code` | This field MUST be enclosed in quotation marks (for example, “200”) for compatibility between JSON and YAML. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#responses-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#responses-object) | Checked: OAS-RULE-0044 |
| OAS-SPEC-079 | `HTTP Status Code` | To define a range of response codes, this field MAY contain the uppercase wildcard character `X`. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#responses-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#responses-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#responses-object) | Permission or definition |
| OAS-SPEC-148 | Whole object | The `default` MAY be used as a default Response Object for all HTTP codes that are not covered individually by the Responses Object. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#responses-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#responses-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#responses-object) | Permission or definition |
| OAS-SPEC-280 | `HTTP Status Code` | This field MUST be represented by a string (for example, `"200"` enclosed in quotes in YAML) for compatibility between JSON and YAML. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#responses-object) | Checked: OAS-RULE-0044 |

## OpenAPI Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-048 | `openapi` | This string MUST be the version number of the OpenAPI Specification that the OpenAPI document uses. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#openapi-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#openapi-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#openapi-object) | Checked when the file opens |
| OAS-SPEC-049 | `openapi` | The `openapi` field SHOULD be used by tooling to interpret the OpenAPI document. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#openapi-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#openapi-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#openapi-object) | For tools, not for API files |
| OAS-SPEC-050 | `info` | The metadata MAY be used by tooling as required. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#openapi-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#openapi-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#openapi-object) | For tools, not for API files |
| OAS-SPEC-051 | `tags` | The tags that are not declared MAY be organized randomly or based on the tools’ logic. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#openapi-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#openapi-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#openapi-object) | Permission or definition |
| OAS-SPEC-209 | `jsonSchemaDialect` | This MUST be in the form of a URI. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#openapi-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#openapi-object) | Checked: OAS-RULE-0021 |
| OAS-SPEC-210 | `webhooks` | The incoming webhooks that MAY be received as part of this API and that the API consumer MAY choose to implement. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#openapi-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#openapi-object) | Permission or definition |
| OAS-SPEC-268 | `$self` | This string MUST be in the form of a URI reference as defined by [RFC3986] Section 4.1. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#openapi-object) | Checked: OAS-RULE-0021 |
| OAS-SPEC-269 | `$self` | Implementations MUST support identifying the targets of API description URIs using the URI defined by this field when it is present. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#openapi-object) | For tools, not for API files |
| OAS-SPEC-301 | Whole object | In addition to the required fields, at least one of the `components`, `paths`, or `webhooks` fields MUST be present. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields) | Checked: OAS-RULE-0026 |
| OAS-SPEC-302 | Whole object | To ensure interoperability, references MUST use the target document’s `$self` URI if the `$self` field is present. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields) | Needs a person |
| OAS-SPEC-303 | Whole object | Implementations MAY choose to support referencing by other URIs such as the retrieval URI even when `$self` is present, however this behavior is not interoperable and relying on it is NOT RECOMMENDED. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields) | For tools, not for API files |
| OAS-SPEC-304 | Whole object | An OAD MAY be made up of a single document, or be distributed across multiple documents that are connected by various fields using URI references and implicit connections. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#openapi-description-structure) | Permission or definition |
| OAS-SPEC-305 | Whole object | In order for parsing behavior to be well-defined, all documents in an OAD MUST have either an OpenAPI Object or a Schema Object at the root, and MUST be parsed as complete documents, as described in the next section. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#openapi-description-structure) | For tools, not for API files |
| OAS-SPEC-306 | Whole object | Documents with a different Object at the root, or that mix OAD content with other content, MAY be supported, but will have implementation-defined or, potentially, undefined behavior as described in Appendix G: | [3.2](https://spec.openapis.org/oas/v3.2.1.html#openapi-description-structure) | Permission or definition |
| OAS-SPEC-307 | Whole object | It is RECOMMENDED that the entry document of an OAD be named `openapi.json` or `openapi.yaml`. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#openapi-description-structure) | Needs a person |
| OAS-SPEC-308 | Whole object | An OpenAPI Object MAY be embedded in another format, called the embedding format, just as JSON Schema is embedded in the OAS in the form of Schema Objects. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#openapi-description-structure) | Permission or definition |
| OAS-SPEC-309 | Whole object | Each document in an OAD MUST be fully parsed in order to locate possible reference targets. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#parsing-documents) | For tools, not for API files |
| OAS-SPEC-310 | Whole object | Implementations MUST NOT treat a reference as unresolvable before completely parsing all documents provided to the implementation as possible parts of the OAD. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#parsing-documents) | For tools, not for API files |
| OAS-SPEC-311 | Whole object | Relative URI references are resolved using the appropriate base URI, which MUST be determined in accordance with [RFC3986] Section 5.1.1 – 5.1.4 and, for Schema objects, JSON Schema draft 2020-12 Section 8.2, as illustrated by the examples in Appendix F: | [3.2](https://spec.openapis.org/oas/v3.2.1.html#establishing-the-base-uri) | For tools, not for API files |
| OAS-SPEC-312 | Whole object | Implementations MAY support document retrieval, although see the Security Considerations sections for additional guidance. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#establishing-the-base-uri) | For tools, not for API files |
| OAS-SPEC-313 | Whole object | Therefore, all implementations SHOULD allow users to provide documents with their intended retrieval URIs so that references can be resolved as if retrievals were performed. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#establishing-the-base-uri) | For tools, not for API files |
| OAS-SPEC-314 | Whole object | In some cases, an unambiguous URI-based alternative is available, and OAD authors are RECOMMENDED to use the alternative to maximize interoperability. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#resolving-implicit-connections) | Needs a person |
| OAS-SPEC-315 | Whole object | For resolving Components Object and Tag Object names from a referenced (non-entry) document, it is RECOMMENDED that tools resolve from the entry document, rather than the current document. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#resolving-implicit-connections) | For tools, not for API files |
| OAS-SPEC-316 | Whole object | For resolving an Operation Object based on an `operationId`, it is RECOMMENDED to consider all Operation Objects from all parsed documents. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#resolving-implicit-connections) | For tools, not for API files |

## Info Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-052 | `termsOfService` | This MUST be in the form of a URI. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#info-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#info-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#info-object) | Checked: OAS-RULE-0021 |
| OAS-SPEC-128 | Whole object | The metadata MAY be used by the clients if needed, and MAY be presented in editing or documentation generation tools for convenience. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#info-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#info-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#info-object) | Permission or definition |

## License Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-053 | `url` | This MUST be in the form of a URI. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#external-documentation-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#license-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#license-object) | Checked: OAS-RULE-0021 |

## Server Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-054 | `url` | This URL supports Server Variables and MAY be relative, to indicate that the host location is relative to the location where the document containing the Server Object is being served. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#server-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#server-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#server-object) | Permission or definition |
| OAS-SPEC-212 | `url` | Query and fragment MUST NOT be part of this URL. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#server-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#server-object) | Checked: OAS-RULE-0028 |

## Server Variable Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-055 | `enum` | The array SHOULD NOT be empty. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#server-variable-object) | Checked: OAS-RULE-0029 |
| OAS-SPEC-056 | `default` | The default value to use for substitution, which SHALL be sent if an alternate value is not supplied. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#server-variable-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#server-variable-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#server-variable-object) | For tools, not for API files |
| OAS-SPEC-057 | `default` | If the `enum` is defined, the value MUST exist in the enum’s values. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#server-variable-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#server-variable-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#server-variable-object) | Checked: OAS-RULE-0029 |
| OAS-SPEC-213 | `enum` | The array MUST NOT be empty. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#server-variable-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#server-variable-object) | Checked: OAS-RULE-0029 |
| OAS-SPEC-317 | Whole object | Each server variable MUST NOT appear more than once in the URL template. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#server-variable-object) | Checked: OAS-RULE-0027 |

## Media Type Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-070 | `encoding` | The key, being the property name, MUST exist in the schema as a property. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#media-type-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#media-type-object) | Checked: OAS-RULE-0056 |
| OAS-SPEC-071 | `encoding` | The `encoding` field SHALL only apply when the media type is `multipart` or `application/x-www-form-urlencoded`. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#media-type-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#media-type-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#media-type-object) | Checked: OAS-RULE-0056 |
| OAS-SPEC-139 | Whole object | When `example` or `examples` are provided, the example SHOULD match the specified schema and be in the correct format as specified by the media type and its encoding. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#media-type-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#media-type-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#media-type-object) | Checked: OAS-RULE-0051 |
| OAS-SPEC-140 | Whole object | In addition, specific media types MAY be specified: | [3.0](https://spec.openapis.org/oas/v3.0.4.html#considerations-for-file-uploads), [3.1](https://spec.openapis.org/oas/v3.1.2.html#considerations-for-file-uploads), [3.2](https://spec.openapis.org/oas/v3.2.1.html#considerations-for-file-uploads) | Permission or definition |
| OAS-SPEC-141 | Whole object | To upload multiple files, a `multipart` media type MUST be used as shown under Example: | [3.0](https://spec.openapis.org/oas/v3.0.4.html#considerations-for-file-uploads), [3.1](https://spec.openapis.org/oas/v3.1.2.html#considerations-for-file-uploads), [3.2](https://spec.openapis.org/oas/v3.2.1.html#considerations-for-file-uploads) | Needs a person |
| OAS-SPEC-243 | Whole object | Content transferred in binary (octet-stream) MAY omit `schema`: | [3.1](https://spec.openapis.org/oas/v3.1.2.html#considerations-for-file-uploads), [3.2](https://spec.openapis.org/oas/v3.2.1.html#considerations-for-file-uploads) | Permission or definition |
| OAS-SPEC-272 | `encoding` | This field MUST NOT be present if `prefixEncoding` or `itemEncoding` are present. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#media-type-object) | Checked: OAS-RULE-0056 |
| OAS-SPEC-273 | `prefixEncoding` | The `prefixEncoding` field SHALL only apply when the media type is `multipart`. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#media-type-object) | Checked: OAS-RULE-0056 |
| OAS-SPEC-274 | `prefixEncoding` | This field MUST NOT be present if `encoding` is present. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#media-type-object) | Checked: OAS-RULE-0056 |
| OAS-SPEC-275 | `itemEncoding` | The `itemEncoding` field SHALL only apply when the media type is `multipart`. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#media-type-object) | Checked: OAS-RULE-0056 |
| OAS-SPEC-276 | `itemEncoding` | This field MUST NOT be present if `encoding` is present. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#media-type-object) | Checked: OAS-RULE-0056 |
| OAS-SPEC-328 | Whole object | Any additional media types added to this registry as extensions or for later versions of this or other OpenAPI specifications MAY be supported by implementations of this version of the OAS. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#openapi-media-type-registry) | For tools, not for API files |
| OAS-SPEC-329 | Whole object | The `schema` field MUST be applied to the complete content, as defined by the media type and the context (Request Body Object, Response Object, Parameter Object, or Header Object. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#complete-vs-streaming-content) | For tools, not for API files |
| OAS-SPEC-330 | Whole object | Implementations MUST support mapping sequential media types into the JSON Schema data model by treating them as if the values were in an array in the same order. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#sequential-media-types) | For tools, not for API files |
| OAS-SPEC-331 | Whole object | Unlike `schema`, which is applied to the complete content (treated as an array as described in the sequential media types section), `itemSchema` MUST be applied to each item in the stream independently, which supports processing each item as it is read from the stream. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#streaming-sequential-media-types) | For tools, not for API files |
| OAS-SPEC-332 | Whole object | Both `schema` and `itemSchema` MAY be used in the same Media Type Object. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#streaming-sequential-media-types) | Permission or definition |
| OAS-SPEC-333 | Whole object | The `maxLength` keyword MAY be used to set an expected upper bound on the length of a streaming payload that consists of either string data, including encoded binary data, or unencoded binary data. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#binary-streams) | Permission or definition |
| OAS-SPEC-334 | Whole object | For this use case, `maxLength` MAY be implemented outside of regular JSON Schema evaluation as JSON Schema does not directly apply to binary data, and an encoded binary stream may be impractical to store in memory in its entirety. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#binary-streams) | For tools, not for API files |
| OAS-SPEC-335 | Whole object | For `text/event-stream`, implementations MUST work with event data after it has been parsed according to the `text/event-stream` specification, including all guidance on ignoring certain fields (including comments) and/or values, and on combining values split across multiple lines. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#special-considerations-for-server-sent-events) | For tools, not for API files |
| OAS-SPEC-336 | Whole object | Field value types MUST be handled as specified by the `text/event-stream` specification (e.g. the `retry` field value is modeled as a JSON number that is expected to be of JSON Schema `type: integer`), and fields not given an explicit value type MUST be handled as strings. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#special-considerations-for-server-sent-events) | For tools, not for API files |
| OAS-SPEC-337 | Whole object | Each field has its own set of media types with which it can be used; for all other media types all three fields SHALL be ignored. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-usage-and-restrictions) | Checked: OAS-RULE-0056 |
| OAS-SPEC-338 | Whole object | To use the `encoding` field, each key under the field MUST exist in the data instance as a property; | [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-by-name) | Checked: OAS-RULE-0056 |
| OAS-SPEC-339 | Whole object | `encoding` entries with no corresponding property SHALL be ignored. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-by-name) | Checked: OAS-RULE-0056 |
| OAS-SPEC-340 | Whole object | When serializing, property values of the array type MUST be handled by applying the given Encoding Object to produce one encoded value per array item, each with the same `name`, as is recommended by [RFC7578] Section 4.3 for supplying multiple values per form field; when deserializing, the Encoding Object is applied to each item of the array property of the same name. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-by-name) | For tools, not for API files |
| OAS-SPEC-341 | Whole object | For deserialization to an object, multiple values with the same `name` MUST be collapsed into an array value for that named property, with one item per value, in order. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-by-name) | For tools, not for API files |
| OAS-SPEC-342 | Whole object | For all other value types for both top-level non-array property values and for other values, including items of the array type within a top-level array, the Encoding Object MUST be applied to the entire value. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-by-name) | For tools, not for API files |
| OAS-SPEC-343 | Whole object | For `application/x-www-form-urlencoded`, the `encoding` keys MUST map to parameter names, with the serialized values produced according to the rules of the Encoding Object. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-by-name) | For tools, not for API files |
| OAS-SPEC-344 | Whole object | For `multipart` types that decode to an object, such as `multipart/form-data`, the `encoding` keys MUST map to the `name` parameter of the `Content-Disposition: form-data` header of each part, as is defined for `multipart/form-data` in [RFC7578]. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-by-name) | For tools, not for API files |
| OAS-SPEC-345 | Whole object | For applications that wish to preserve part order, `multipart/form-data` content may also be modelled as an array, with one item per part, in order (where each item consists of an object containing the name/value pair); the `schema` SHALL be used to determine whether deserializing to an `object` or an `array` is preferred. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-by-position) | Permission or definition |
| OAS-SPEC-346 | Whole object | To use the `prefixEncoding` and/or `itemEncoding` fields, each item referenced by the field MUST exist in the data instance; | [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-by-position) | Needs a person |
| OAS-SPEC-347 | Whole object | `prefixEncoding` and `itemEncoding` entries with no corresponding item SHALL be ignored. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-by-position) | For tools, not for API files |
| OAS-SPEC-348 | Whole object | As with `prefixItems`, it is not an error if the instance array is shorter than the `prefixEncoding` array; the additional Encoding Objects SHALL be ignored. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-by-position) | For tools, not for API files |
| OAS-SPEC-349 | Whole object | Implementations MAY choose to support this workaround, but as this usage is not common, implementations of non-`form-data` `multipart` media types are unlikely to support it. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#additional-encoding-approaches) | For tools, not for API files |

## Encoding Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-072 | `headers` | `Content-Type` is described separately and SHALL be ignored in this section. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#encoding-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#encoding-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-object) | Checked: OAS-RULE-0036 |
| OAS-SPEC-073 | `headers` | This field SHALL be ignored if the media type is not a `multipart`. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#encoding-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#encoding-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-object) | Checked: OAS-RULE-0056 |
| OAS-SPEC-074 | `style` | Note that the initial `?` used in query strings is not used in `application/x-www-form-urlencoded` message bodies, and MUST be removed (if using an RFC6570 implementation) or simply not added (if constructing the string manually). | [3.0](https://spec.openapis.org/oas/v3.0.4.html#encoding-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#encoding-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-object) | For tools, not for API files |
| OAS-SPEC-075 | `style` | This field SHALL be ignored if the request body media type is not `application/x-www-form-urlencoded` or `multipart/form-data`. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#encoding-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#encoding-object) | Checked: OAS-RULE-0056 |
| OAS-SPEC-076 | `explode` | This field SHALL be ignored if the request body media type is not `application/x-www-form-urlencoded` or `multipart/form-data`. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#encoding-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#encoding-object) | Checked: OAS-RULE-0056 |
| OAS-SPEC-077 | `allowReserved` | This field SHALL be ignored if the request body media type is not `application/x-www-form-urlencoded` or `multipart/form-data`. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#encoding-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#encoding-object) | Checked: OAS-RULE-0056 |
| OAS-SPEC-142 | Whole object | These fields MAY be used either with or without the RFC6570-style serialization fields defined in the next section below. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#common-fixed-fields-0), [3.1](https://spec.openapis.org/oas/v3.1.2.html#common-fixed-fields-0), [3.2](https://spec.openapis.org/oas/v3.2.1.html#common-fixed-fields-0) | Permission or definition |
| OAS-SPEC-143 | Whole object | To match the intent of these fields and be compatible with version 3.1 of this specification, it is RECOMMENDED that whenever any of `style`, `explode`, or `allowReserved` are present with an explicit value: | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-for-rfc6570-style-serialization) | Needs a person |
| OAS-SPEC-144 | Whole object | However, if all three of `style`, `explode`, and `allowReserved` fields are absent, it is RECOMMENDED that: | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-for-rfc6570-style-serialization) | Needs a person |
| OAS-SPEC-145 | Whole object | This configuration means that the request body MUST be encoded per [RFC1866] when passed to the server, after any complex objects have been serialized to a string representation. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#encoding-the-x-www-form-urlencoded-media-type), [3.1](https://spec.openapis.org/oas/v3.1.2.html#encoding-the-x-www-form-urlencoded-media-type) | For tools, not for API files |
| OAS-SPEC-146 | Whole object | In contrast to OpenAPI 2.0, a `schema` is REQUIRED to define the input parameters to the operation when using `multipart` content. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#encoding-multipart-media-types), [3.1](https://spec.openapis.org/oas/v3.1.2.html#encoding-multipart-media-types) | Checked: OAS-RULE-0056 |
| OAS-SPEC-147 | Whole object | It is not currently possible to correlate schema properties with unnamed, ordered parts in media types such as `multipart/mixed`, but implementations MAY choose to support such types when `Content-Disposition: form-data` is used with a `name` parameter. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#encoding-multipart-media-types), [3.1](https://spec.openapis.org/oas/v3.1.2.html#encoding-multipart-media-types) | Permission or definition |
| OAS-SPEC-216 | `style` | If a value is explicitly defined, then the value of `contentType` (implicit or explicit) SHALL be ignored. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#encoding-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-object) | Needs a person |
| OAS-SPEC-217 | `explode` | If a value is explicitly defined, then the value of `contentType` (implicit or explicit) SHALL be ignored. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#encoding-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-object) | Needs a person |
| OAS-SPEC-218 | `allowReserved` | If a value is explicitly defined, then the value of `contentType` (implicit or explicit) SHALL be ignored. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#encoding-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-object) | Needs a person |
| OAS-SPEC-244 | Whole object | When using RFC6570-style serialization for `multipart/form-data`, URI percent-encoding MUST NOT be applied, and the value of `allowReserved` has no effect. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-for-rfc6570-style-serialization), [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields-for-rfc6570-style-serialization) | Needs a person |
| OAS-SPEC-245 | Whole object | Note that as stated in Working with Binary Data, if the Encoding Object’s `contentType`, whether set explicitly or implicitly through its default value rules, disagrees with the `contentMediaType` in a Schema Object, the `contentMediaType` SHALL be ignored. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#encoding-multipart-media-types), [3.2](https://spec.openapis.org/oas/v3.2.1.html#content-transfer-encoding-and-contentencoding) | Needs a person |
| OAS-SPEC-246 | Whole object | Because of this, and because the Encoding Object’s `contentType` defaulting rules do not take the Schema Object’s `contentMediaType` into account, the use of `contentMediaType` with an Encoding Object is NOT RECOMMENDED. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#encoding-multipart-media-types), [3.2](https://spec.openapis.org/oas/v3.2.1.html#content-transfer-encoding-and-contentencoding) | Needs a person |
| OAS-SPEC-277 | `style` | This field SHALL be ignored if the media type is not `application/x-www-form-urlencoded` or `multipart/form-data`. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-object) | Checked: OAS-RULE-0056 |
| OAS-SPEC-278 | `explode` | This field SHALL be ignored if the media type is not `application/x-www-form-urlencoded` or `multipart/form-data`. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-object) | Checked: OAS-RULE-0056 |
| OAS-SPEC-279 | `allowReserved` | This field SHALL be ignored if the media type is not `application/x-www-form-urlencoded` or `multipart/form-data`. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-object) | Checked: OAS-RULE-0056 |
| OAS-SPEC-350 | Whole object | Implementations MUST support one level of nesting, and MAY support additional levels. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#nested-encoding) | For tools, not for API files |
| OAS-SPEC-351 | Whole object | This configuration means that the content MUST be percent-encoded per [WHATWG-URL]'s rules for that media type, after any complex objects have been serialized to a string representation. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#encoding-the-x-www-form-urlencoded-media-type) | For tools, not for API files |
| OAS-SPEC-352 | Whole object | For encoding and serialization, implementations MUST provide a mechanism for applications to indicate which media type is intended. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#handling-multiple-contenttype-values) | For tools, not for API files |
| OAS-SPEC-353 | Whole object | Implementations MAY choose to offer media type sniffing ([SNIFF]) as an alternative, but this MUST NOT be the default behavior due to the security risks inherent in the process. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#handling-multiple-contenttype-values) | For tools, not for API files |

## Link Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-081 | `operationRef` | This field is mutually exclusive of the `operationId` field, and MUST point to an Operation Object. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#link-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#link-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#link-object) | Checked: OAS-RULE-0045 |
| OAS-SPEC-153 | Whole object | A linked operation MUST be identified using either an `operationRef` or `operationId`. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-16), [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-16), [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields-16) | Checked: OAS-RULE-0045 |
| OAS-SPEC-154 | Whole object | The identified or referenced operation MUST be unique, and in the case of an `operationId`, it MUST be resolved within the scope of the OpenAPI Description (OAD). | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-16), [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-16), [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields-16) | Checked: OAS-RULE-0045 |
| OAS-SPEC-155 | Whole object | In such ambiguous cases, the resulting behavior is implementation-defined and MAY result in an error. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-16), [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-16), [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields-16) | For tools, not for API files |
| OAS-SPEC-156 | Whole object | "query"`; this is NOT RECOMMENDED and the behavior is implementation-defined, however implementations SHOULD prefer the qualified interpretation (`path.id` as a path parameter), as the names can always be qualified to disambiguate them (e.g. using `query.path.id` for the query parameter). | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-16), [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-16), [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields-16) | Needs a person |
| OAS-SPEC-157 | Whole object | As references to `operationId` MAY NOT be possible (the `operationId` is an optional field in an Operation Object), references MAY also be made through a relative `operationRef`: | [3.0](https://spec.openapis.org/oas/v3.0.4.html#operationref-examples) | Permission or definition |
| OAS-SPEC-158 | Whole object | Request parameter \| `$request.path.id` \| Request parameters MUST be declared in the `parameters` section of the parent operation or they cannot be evaluated. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#examples-0), [3.1](https://spec.openapis.org/oas/v3.1.2.html#example-expressions), [3.2](https://spec.openapis.org/oas/v3.2.1.html#example-expressions) | Checked: OAS-RULE-0066 |
| OAS-SPEC-219 | `operationRef` | Relative `operationRef` values MAY be used to locate an existing Operation Object in the OpenAPI Description. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#link-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#link-object) | Permission or definition |
| OAS-SPEC-248 | Whole object | As the `operationId` is an optional field in an Operation Object, references MAY instead be made through a URI reference with `operationRef`. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#operationref-examples), [3.2](https://spec.openapis.org/oas/v3.2.1.html#operationref-examples) | Permission or definition |

## Discriminator Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-087 | `propertyName` | This property SHOULD be required in the payload schema, as the behavior when the property is absent is undefined. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#discriminator-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#discriminator-object) | Checked: OAS-RULE-0052 |
| OAS-SPEC-088 | `namespace` | Value MUST be in the form of a non-relative URI. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#discriminator-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#discriminator-object) | Checked: OAS-RULE-0055 |
| OAS-SPEC-176 | Whole object | Note that `discriminator` MUST NOT change the validation outcome of the schema. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#discriminator-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#discriminator-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#discriminator-object) | For tools, not for API files |
| OAS-SPEC-177 | Whole object | In both the `oneOf` and `anyOf` use cases, where those keywords are adjacent to `discriminator`, all possible schemas MUST be listed explicitly. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#conditions-for-using-the-discriminator-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#conditions-for-using-the-discriminator-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#conditions-for-using-the-discriminator-object) | Needs a person |
| OAS-SPEC-178 | Whole object | To avoid redundancy, the discriminator MAY be added to a parent schema definition, and all schemas building on the parent schema via an `allOf` construct may be used as an alternate schema. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#conditions-for-using-the-discriminator-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#conditions-for-using-the-discriminator-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#conditions-for-using-the-discriminator-object) | Permission or definition |
| OAS-SPEC-179 | Whole object | However, it is RECOMMENDED to search all named schemas in the Components Object because it is common with the `allOf` usage for other parts of the API to only directly reference the parent schema. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#conditions-for-using-the-discriminator-object) | For tools, not for API files |
| OAS-SPEC-180 | Whole object | The behavior of a `mapping` value that is both a valid schema name and a valid relative URI reference is implementation-defined, but it is RECOMMENDED that it be treated as a schema name. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#options-for-mapping-values-to-schemas), [3.1](https://spec.openapis.org/oas/v3.1.2.html#options-for-mapping-values-to-schemas) | For tools, not for API files |
| OAS-SPEC-181 | Whole object | `"foo"`) is treated as a relative URI reference by all implementations, authors MUST prefix it with the `"."` path segment (e.g. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#options-for-mapping-values-to-schemas), [3.1](https://spec.openapis.org/oas/v3.1.2.html#options-for-mapping-values-to-schemas), [3.2](https://spec.openapis.org/oas/v3.2.1.html#options-for-mapping-values-to-schemas) | Needs a person |
| OAS-SPEC-182 | Whole object | Mapping keys MUST be string values, but tooling MAY convert response values to strings for comparison. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#options-for-mapping-values-to-schemas), [3.1](https://spec.openapis.org/oas/v3.1.2.html#options-for-mapping-values-to-schemas), [3.2](https://spec.openapis.org/oas/v3.2.1.html#options-for-mapping-values-to-schemas) | Checked: OAS-RULE-0019 |
| OAS-SPEC-183 | Whole object | In OAS 3.x, a response payload MAY be described to be exactly one of any number of types: | [3.0](https://spec.openapis.org/oas/v3.0.4.html#examples-1), [3.1](https://spec.openapis.org/oas/v3.1.2.html#examples-0), [3.2](https://spec.openapis.org/oas/v3.2.1.html#examples-0) | Permission or definition |
| OAS-SPEC-184 | Whole object | which means the payload MUST, by validation, match exactly one of the schemas described by `Cat`, `Dog`, or `Lizard`. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#examples-1), [3.1](https://spec.openapis.org/oas/v3.1.2.html#examples-0) | Permission or definition |
| OAS-SPEC-185 | Whole object | A `discriminator` MAY be used as a “hint” to improve the efficiency of selection of the matching schema. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#examples-1), [3.1](https://spec.openapis.org/oas/v3.1.2.html#examples-0) | Permission or definition |
| OAS-SPEC-186 | Whole object | The expectation now is that a property with name `petType` MUST be present in the response payload, and the value will correspond to the name of a schema defined in the OpenAPI Description. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#examples-1), [3.1](https://spec.openapis.org/oas/v3.1.2.html#examples-0), [3.2](https://spec.openapis.org/oas/v3.2.1.html#examples-0) | Permission or definition |
| OAS-SPEC-187 | Whole object | In scenarios where the value of the `discriminator` field does not match the schema name or implicit mapping is not possible, an optional `mapping` definition MAY be used: | [3.0](https://spec.openapis.org/oas/v3.0.4.html#examples-1), [3.1](https://spec.openapis.org/oas/v3.1.2.html#examples-0) | Permission or definition |
| OAS-SPEC-188 | Whole object | If the discriminating value does not match an implicit or explicit mapping, no schema can be determined and validation SHOULD fail. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#examples-1), [3.1](https://spec.openapis.org/oas/v3.1.2.html#examples-0), [3.2](https://spec.openapis.org/oas/v3.2.1.html#examples-0) | For tools, not for API files |
| OAS-SPEC-189 | Whole object | When using arrays, XML element names are not inferred (for singular/plural forms) and the `name` field SHOULD be used to add that information. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#xml-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#xml-object) | Needs a person |
| OAS-SPEC-263 | Whole object | However, implementations SHOULD handle `null` values as follows: | [3.1](https://spec.openapis.org/oas/v3.1.2.html#handling-null-values), [3.2](https://spec.openapis.org/oas/v3.2.1.html#handling-null-values) | For tools, not for API files |
| OAS-SPEC-264 | Whole object | However, because there is no distinct way to represent `null` as an attribute, it is RECOMMENDED to make attribute properties optional rather than use `null`. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#handling-null-values), [3.2](https://spec.openapis.org/oas/v3.2.1.html#handling-null-values) | Needs a person |
| OAS-SPEC-265 | Whole object | To ensure correct round-trip behavior, when parsing an element that omits an attribute, implementations SHOULD set the corresponding property to `null` if the schema allows for that value (e.g. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#handling-null-values), [3.2](https://spec.openapis.org/oas/v3.2.1.html#handling-null-values) | For tools, not for API files |
| OAS-SPEC-291 | `propertyName` | The discriminating property MAY be defined as required or optional, but when defined as optional the Discriminator Object MUST include a `defaultMapping` field that specifies which schema is expected to validate the structure of the model when the discriminating property is not present. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#discriminator-object) | Checked: OAS-RULE-0052 |
| OAS-SPEC-369 | Whole object | A polymorphic schema MAY include a Discriminator Object, which defines the name of the property that may be used as a hint for which schema of the `anyOf` or `oneOf`, or which schema that references the current schema in an `allOf`, is expected to validate the structure of the model. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#discriminator-object) | Permission or definition |
| OAS-SPEC-370 | Whole object | The behavior of a `mapping` value or `defaultMapping` value that is both a valid schema name and a valid relative URI reference is implementation-defined, but it is RECOMMENDED that it be treated as a schema name. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#options-for-mapping-values-to-schemas) | For tools, not for API files |
| OAS-SPEC-371 | Whole object | When the discriminating property is defined as optional, the Discriminator Object MUST include a `defaultMapping` field that specifies a schema that is expected to validate the structure of the model when the discriminating property is not present in the payload or contains a value for which there is no explicit or implicit mapping. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#optional-discriminating-property) | Checked: OAS-RULE-0052 |

## OAuth Flow Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-090 | `authorizationUrl` | This MUST be in the form of a URL. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#oauth-flow-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#oauth-flow-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#oauth-flow-object) | Checked: OAS-RULE-0021 |
| OAS-SPEC-091 | `tokenUrl` | This MUST be in the form of a URL. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#oauth-flow-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#oauth-flow-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#oauth-flow-object) | Checked: OAS-RULE-0021 |
| OAS-SPEC-092 | `refreshUrl` | This MUST be in the form of a URL. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#oauth-flow-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#oauth-flow-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#oauth-flow-object) | Checked: OAS-RULE-0021 |
| OAS-SPEC-093 | `scopes` | The map MAY be empty. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#oauth-flow-object), [3.1](https://spec.openapis.org/oas/v3.1.2.html#oauth-flow-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#oauth-flow-object) | Permission or definition |
| OAS-SPEC-297 | `deviceAuthorizationUrl` | This MUST be in the form of a URL. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#oauth-flow-object) | Checked: OAS-RULE-0021 |

## Version 3.0.4

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-096 | Whole object | The key words “MUST”, “MUST NOT”, “REQUIRED”, “SHALL”, “SHALL NOT”, “SHOULD”, “SHOULD NOT”, “RECOMMENDED”, “NOT RECOMMENDED”, “MAY”, and “OPTIONAL” in this document are to be interpreted as described in BCP 14 [RFC2119] [RFC8174] when, and only when, they appear in all capitals, as shown here. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#openapi-specification), [3.1](https://spec.openapis.org/oas/v3.1.2.html#openapi-specification), [3.2](https://spec.openapis.org/oas/v3.2.1.html#openapi-specification) | Permission or definition |

## Path Templating

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-097 | Whole object | Each template expression in the path MUST correspond to a path parameter that is included in the Path Item itself and/or in each of the Path Item’s Operations. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#path-templating), [3.1](https://spec.openapis.org/oas/v3.1.2.html#path-templating), [3.2](https://spec.openapis.org/oas/v3.2.1.html#path-templating) | Checked: OAS-RULE-0032 |
| OAS-SPEC-225 | Whole object | The value for these path parameters MUST NOT contain any unescaped “generic syntax” characters described by [RFC3986] Section 3: forward slashes (`/`), question marks (`?`), or hashes (`#`). | [3.1](https://spec.openapis.org/oas/v3.1.2.html#path-templating), [3.2](https://spec.openapis.org/oas/v3.2.1.html#path-templating) | For tools, not for API files |

## Media Types

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-098 | Whole object | The media type definitions SHOULD be in compliance with [RFC6838]. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#media-types), [3.1](https://spec.openapis.org/oas/v3.1.2.html#media-types) | Checked: OAS-RULE-0057 |

## Status Codes

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-099 | Whole object | Status codes SHOULD be selected from the available status codes registered in the IANA Status Code Registry. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#http-status-codes), [3.1](https://spec.openapis.org/oas/v3.1.2.html#http-status-codes), [3.2](https://spec.openapis.org/oas/v3.2.1.html#http-status-codes) | Checked: OAS-RULE-0067 |

## Undefined and Implementation-Defined Behavior

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-100 | Whole object | Implementations MAY support undefined scenarios for historical reasons, including ambiguous text in prior versions of the specification. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#undefined-and-implementation-defined-behavior), [3.1](https://spec.openapis.org/oas/v3.1.2.html#undefined-and-implementation-defined-behavior), [3.2](https://spec.openapis.org/oas/v3.2.1.html#undefined-and-implementation-defined-behavior) | For tools, not for API files |
| OAS-SPEC-101 | Whole object | This support might produce correct outcomes in many cases, but relying on it is NOT RECOMMENDED as there is no guarantee that it will work across all tools or with future specification versions, even if those versions are otherwise strictly compatible with this one. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#undefined-and-implementation-defined-behavior), [3.1](https://spec.openapis.org/oas/v3.1.2.html#undefined-and-implementation-defined-behavior), [3.2](https://spec.openapis.org/oas/v3.2.1.html#undefined-and-implementation-defined-behavior) | Needs a person |
| OAS-SPEC-102 | Whole object | This documents ambiguous requirements that API description authors are RECOMMENDED to avoid in order to maximize interoperability. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#undefined-and-implementation-defined-behavior), [3.1](https://spec.openapis.org/oas/v3.1.2.html#undefined-and-implementation-defined-behavior), [3.2](https://spec.openapis.org/oas/v3.2.1.html#undefined-and-implementation-defined-behavior) | Needs a person |

## Versions

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-103 | Whole object | The `major`.`minor` portion of the version string (for example `3.1`) SHALL designate the OAS feature set. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#versions), [3.1](https://spec.openapis.org/oas/v3.1.2.html#versions), [3.2](https://spec.openapis.org/oas/v3.2.1.html#versions-and-deprecation) | Checked when the file opens |
| OAS-SPEC-104 | Whole object | Tooling which supports OAS 3.1 SHOULD be compatible with all OAS 3.1.* versions. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#versions), [3.1](https://spec.openapis.org/oas/v3.1.2.html#versions), [3.2](https://spec.openapis.org/oas/v3.2.1.html#versions-and-deprecation) | For tools, not for API files |
| OAS-SPEC-105 | Whole object | The patch version SHOULD NOT be considered by tooling, making no distinction between `3.1.0` and `3.1.1` for example. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#versions), [3.1](https://spec.openapis.org/oas/v3.1.2.html#versions), [3.2](https://spec.openapis.org/oas/v3.2.1.html#versions-and-deprecation) | For tools, not for API files |

## Format

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-106 | Whole object | Patterned fields MUST have unique names within the containing object. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#format), [3.1](https://spec.openapis.org/oas/v3.1.2.html#format), [3.2](https://spec.openapis.org/oas/v3.2.1.html#format) | Checked: OAS-RULE-0022 |
| OAS-SPEC-107 | Whole object | In order to preserve the ability to round-trip between YAML and JSON formats, YAML version 1.2 is RECOMMENDED along with some additional constraints: | [3.0](https://spec.openapis.org/oas/v3.0.4.html#format), [3.1](https://spec.openapis.org/oas/v3.1.2.html#format) | Checked: OAS-RULE-0070 |
| OAS-SPEC-108 | Whole object | Tags MUST be limited to those allowed by YAML’s JSON schema ruleset, which defines a subset of the YAML syntax and is unrelated to JSON Schema. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#format), [3.1](https://spec.openapis.org/oas/v3.1.2.html#format) | Checked: OAS-RULE-0070 |
| OAS-SPEC-109 | Whole object | Keys used in YAML maps MUST be limited to a scalar string, as defined by the YAML Failsafe schema ruleset. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#format), [3.1](https://spec.openapis.org/oas/v3.1.2.html#format) | Checked when the file opens |

## OpenAPI Description Structure

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-110 | Whole object | An OpenAPI Description (OAD) MAY be made up of a single JSON or YAML document or be divided into multiple, connected parts at the discretion of the author. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#openapi-description-structure), [3.1](https://spec.openapis.org/oas/v3.1.2.html#openapi-description-structure) | Permission or definition |
| OAS-SPEC-111 | Whole object | It is RECOMMENDED that the entry document of an OAD be named: | [3.0](https://spec.openapis.org/oas/v3.0.4.html#openapi-description-structure), [3.1](https://spec.openapis.org/oas/v3.1.2.html#openapi-description-structure) | Needs a person |

## Structural Interoperability

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-112 | Whole object | If the same JSON/YAML object is parsed multiple times and the respective contexts require it to be parsed as different Object types, the resulting behavior is implementation defined, and MAY be treated as an error if detected. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#structural-interoperability), [3.1](https://spec.openapis.org/oas/v3.1.2.html#structural-interoperability), [3.2](https://spec.openapis.org/oas/v3.2.1.html#conflicts-between-field-types-and-reference-contexts) | For tools, not for API files |
| OAS-SPEC-113 | Whole object | For maximum interoperability, it is RECOMMENDED that OpenAPI Description authors avoid such scenarios. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#structural-interoperability), [3.1](https://spec.openapis.org/oas/v3.1.2.html#structural-interoperability), [3.2](https://spec.openapis.org/oas/v3.2.1.html#conflicts-between-field-types-and-reference-contexts) | Needs a person |

## Resolving Implicit Connections

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-114 | Whole object | In some cases, an unambiguous URI-based alternative is available, and OAD authors are RECOMMENDED to always use the alternative: | [3.0](https://spec.openapis.org/oas/v3.0.4.html#resolving-implicit-connections), [3.1](https://spec.openapis.org/oas/v3.1.2.html#resolving-implicit-connections) | Needs a person |
| OAS-SPEC-115 | Whole object | It is RECOMMENDED to consider all Operation Objects from all parsed documents when resolving any Link Object `operationId`. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#resolving-implicit-connections), [3.1](https://spec.openapis.org/oas/v3.1.2.html#resolving-implicit-connections) | For tools, not for API files |
| OAS-SPEC-116 | Whole object | For resolving component and tag name connections from a referenced (non-entry) document, it is RECOMMENDED that tools resolve from the entry document, rather than the current document. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#resolving-implicit-connections), [3.1](https://spec.openapis.org/oas/v3.1.2.html#resolving-implicit-connections), [3.2](https://spec.openapis.org/oas/v3.2.1.html#guidance-regarding-implicit-connections) | For tools, not for API files |

## Data Type Format

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-117 | Whole object | Support for any registered format is strictly OPTIONAL, and support for one registered format does not imply support for any others. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#data-type-format), [3.1](https://spec.openapis.org/oas/v3.1.2.html#data-type-format), [3.2](https://spec.openapis.org/oas/v3.2.1.html#data-type-format) | For tools, not for API files |
| OAS-SPEC-118 | Whole object | Tools that do not recognize a specific `format` MAY default back to the `type` alone, as if the `format` is not specified. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#data-type-format), [3.1](https://spec.openapis.org/oas/v3.1.2.html#data-type-format), [3.2](https://spec.openapis.org/oas/v3.2.1.html#data-type-format) | For tools, not for API files |

## Working with Binary Data

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-119 | Whole object | The `maxLength` keyword MAY be used to set an expected upper bound on the length of a streaming payload. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#working-with-binary-data), [3.1](https://spec.openapis.org/oas/v3.1.2.html#working-with-binary-data) | Permission or definition |
| OAS-SPEC-228 | Whole object | However, if `contentMediaType` contradicts a relevant Media Type Object or Encoding Object, then `contentMediaType` SHALL be ignored. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#working-with-binary-data), [3.2](https://spec.openapis.org/oas/v3.2.1.html#working-with-binary-data) | Needs a person |

## Rich Text Formatting

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-120 | Whole object | Where OpenAPI tooling renders rich text it MUST support, at a minimum, markdown syntax as described by [CommonMark-0.27]. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#rich-text-formatting), [3.1](https://spec.openapis.org/oas/v3.1.2.html#rich-text-formatting), [3.2](https://spec.openapis.org/oas/v3.2.1.html#rich-text-formatting) | For tools, not for API files |
| OAS-SPEC-121 | Whole object | Tooling MAY choose to ignore some CommonMark or extension features to address security concerns. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#rich-text-formatting), [3.1](https://spec.openapis.org/oas/v3.1.2.html#rich-text-formatting), [3.2](https://spec.openapis.org/oas/v3.2.1.html#rich-text-formatting) | For tools, not for API files |
| OAS-SPEC-122 | Whole object | While the framing of CommonMark 0.27 as a minimum requirement means that tooling MAY choose to implement extensions on top of it, note that any such extensions are by definition implementation-defined and will not be interoperable. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#rich-text-formatting), [3.1](https://spec.openapis.org/oas/v3.1.2.html#rich-text-formatting), [3.2](https://spec.openapis.org/oas/v3.2.1.html#rich-text-formatting) | For tools, not for API files |
| OAS-SPEC-123 | Whole object | OpenAPI Description authors SHOULD consider how text using such extensions will be rendered by tools that offer only the minimum support. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#rich-text-formatting), [3.1](https://spec.openapis.org/oas/v3.1.2.html#rich-text-formatting), [3.2](https://spec.openapis.org/oas/v3.2.1.html#rich-text-formatting) | Needs a person |

## Relative References in URLs

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-124 | Whole object | Unless specified otherwise, all fields that are URLs MAY be relative references as defined by [RFC3986] Section 4.2. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#relative-references-in-urls), [3.1](https://spec.openapis.org/oas/v3.1.2.html#relative-references-in-api-urls), [3.2](https://spec.openapis.org/oas/v3.2.1.html#relative-references-in-api-urls) | Permission or definition |
| OAS-SPEC-125 | Whole object | For compatibility with future versions of this specification, the `$ref` process is RECOMMENDED for all of these fields. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#relative-references-in-urls) | Needs a person |

## Schema

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-126 | Whole object | If the JSON Schema differs from this section, then this section MUST be considered authoritative. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#schema-0), [3.1](https://spec.openapis.org/oas/v3.1.2.html#schema-0), [3.2](https://spec.openapis.org/oas/v3.2.1.html#objects-and-fields) | Permission or definition |
| OAS-SPEC-127 | Whole object | In the following description, if a field is not explicitly REQUIRED or described with a MUST or SHALL, it can be considered OPTIONAL. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#schema-0), [3.1](https://spec.openapis.org/oas/v3.1.2.html#schema-0), [3.2](https://spec.openapis.org/oas/v3.2.1.html#objects-and-fields) | Permission or definition |

## Components Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-129 | Whole object | All the fixed fields declared above are objects that MUST use keys that match the regular expression: | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-5), [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-5), [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields-5) | Checked: OAS-RULE-0046 |

## Reference Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-166 | Whole object | This object cannot be extended with additional properties, and any properties added SHALL be ignored. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#fixed-fields-19), [3.1](https://spec.openapis.org/oas/v3.1.2.html#fixed-fields-19), [3.2](https://spec.openapis.org/oas/v3.2.1.html#fixed-fields-19) | Checked: OAS-RULE-0025 |
| OAS-SPEC-220 | `$ref` | This MUST be in the form of a URI. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#reference-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#reference-object) | Checked: OAS-RULE-0021 |
| OAS-SPEC-221 | `summary` | A short summary which by default SHOULD override that of the referenced component. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#reference-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#reference-object) | For tools, not for API files |
| OAS-SPEC-222 | `description` | A description which by default SHOULD override that of the referenced component. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#reference-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#reference-object) | For tools, not for API files |

## Specification Extensions

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-192 | Whole object | It is therefore RECOMMENDED that implementations be designed for extensibility to support community experimentation. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#specification-extensions), [3.1](https://spec.openapis.org/oas/v3.1.2.html#specification-extensions), [3.2](https://spec.openapis.org/oas/v3.2.1.html#specification-extensions) | For tools, not for API files |
| OAS-SPEC-193 | Whole object | Support for any one extension is OPTIONAL, and support for one extension does not imply support for others. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#specification-extensions), [3.1](https://spec.openapis.org/oas/v3.1.2.html#specification-extensions), [3.2](https://spec.openapis.org/oas/v3.2.1.html#specification-extensions) | For tools, not for API files |

## Security Filtering

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-194 | Whole object | Some objects in the OpenAPI Specification MAY be declared and remain empty, or be completely removed, even though they are inherently the core of the API documentation. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#security-filtering), [3.1](https://spec.openapis.org/oas/v3.1.2.html#security-filtering), [3.2](https://spec.openapis.org/oas/v3.2.1.html#security-filtering) | Permission or definition |
| OAS-SPEC-195 | Whole object | While not part of the specification itself, certain libraries MAY choose to allow access to parts of the documentation based on some form of authentication/authorization. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#security-filtering), [3.1](https://spec.openapis.org/oas/v3.1.2.html#security-filtering), [3.2](https://spec.openapis.org/oas/v3.2.1.html#security-filtering) | Permission or definition |
| OAS-SPEC-196 | Whole object | The Paths Object MAY be present but empty. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#security-filtering), [3.1](https://spec.openapis.org/oas/v3.1.2.html#security-filtering), [3.2](https://spec.openapis.org/oas/v3.2.1.html#security-filtering) | Permission or definition |
| OAS-SPEC-197 | Whole object | The Path Item Object MAY be empty. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#security-filtering), [3.1](https://spec.openapis.org/oas/v3.1.2.html#security-filtering), [3.2](https://spec.openapis.org/oas/v3.2.1.html#security-filtering) | Permission or definition |

## Appendix C: Using RFC6570-Based Serialization

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-198 | Whole object | Implementations of this specification MAY use an implementation of RFC6570 to perform variable expansion, however, some caveats apply. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#markdown-and-html-sanitization), [3.1](https://spec.openapis.org/oas/v3.1.2.html#markdown-and-html-sanitization), [3.2](https://spec.openapis.org/oas/v3.2.1.html#markdown-and-html-sanitization) | For tools, not for API files |

## Non-RFC6570 Field Values and Combinations

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-199 | Whole object | Configurations with no direct [RFC6570] equivalent SHOULD also be handled according to RFC6570. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#non-rfc6570-field-values-and-combinations), [3.1](https://spec.openapis.org/oas/v3.1.2.html#non-rfc6570-field-values-and-combinations), [3.2](https://spec.openapis.org/oas/v3.2.1.html#non-rfc6570-field-values-and-combinations) | For tools, not for API files |
| OAS-SPEC-200 | Whole object | Implementations MAY create a properly delimited URI Template with variables for individual names and values using RFC6570 regular or reserved expansion (based on `allowReserved`). | [3.0](https://spec.openapis.org/oas/v3.0.4.html#non-rfc6570-field-values-and-combinations), [3.1](https://spec.openapis.org/oas/v3.1.2.html#non-rfc6570-field-values-and-combinations), [3.2](https://spec.openapis.org/oas/v3.2.1.html#non-rfc6570-field-values-and-combinations) | For tools, not for API files |
| OAS-SPEC-201 | Whole object | A parameter name that includes characters outside of the allowed RFC6570 variable character set MUST be percent-encoded before it can be used in a URI Template. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#non-rfc6570-field-values-and-combinations), [3.1](https://spec.openapis.org/oas/v3.1.2.html#non-rfc6570-field-values-and-combinations), [3.2](https://spec.openapis.org/oas/v3.2.1.html#non-rfc6570-field-values-and-combinations) | For tools, not for API files |

## Appendix D: Serializing Headers and Cookies

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-202 | Whole object | Note that the standard base64-encoding alphabet includes non-URL-safe characters that are percent-encoded by RFC6570 expansion; serializing values through both encodings is NOT RECOMMENDED. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#illegal-variable-names-as-parameter-names), [3.1](https://spec.openapis.org/oas/v3.1.2.html#percent-encoding-and-cookies) | Needs a person |

## Interoperability with Historical Specifications

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-203 | Whole object | Since all RFC1738-compliant URIs are compliant with RFC3986, applications needing to ensure historical interoperability SHOULD use RFC1738’s rules. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#interoperability-with-historical-specifications), [3.1](https://spec.openapis.org/oas/v3.1.2.html#interoperability-with-historical-specifications) | For tools, not for API files |

## Interoperability with Web Browser Environments

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-204 | Whole object | Implementations needing maximum compatibility with web browsers SHOULD use WHATWG’s `form-urlencoded` percent-encoding rules. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#interoperability-with-web-browser-environments), [3.1](https://spec.openapis.org/oas/v3.1.2.html#interoperability-with-web-browser-environments) | For tools, not for API files |
| OAS-SPEC-205 | Whole object | However, they SHOULD NOT rely on WHATWG’s less stringent generic query string rules, as the resulting URLs would fail RFC3986 validation, including JSON Schema’s `format: uri` and `format: uri-reference` (when `format` validation is endabled). | [3.0](https://spec.openapis.org/oas/v3.0.4.html#interoperability-with-web-browser-environments), [3.1](https://spec.openapis.org/oas/v3.1.2.html#interoperability-with-web-browser-environments) | For tools, not for API files |

## Percent-Encoding and Illegal or Reserved Delimiters

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-206 | Whole object | The `[`, `]`, `\|`, and space characters, which are used as delimiters for the `deepObject`, `pipeDelimited`, and `spaceDelimited` styles, respectively, all MUST be percent-encoded to comply with [RFC3986]. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#percent-encoding-and-illegal-or-reserved-delimiters), [3.1](https://spec.openapis.org/oas/v3.1.2.html#percent-encoding-and-illegal-or-reserved-delimiters), [3.2](https://spec.openapis.org/oas/v3.2.1.html#percent-encoding-and-illegal-or-reserved-delimiters) | Needs a person |
| OAS-SPEC-207 | Whole object | For maximum interoperability, it is RECOMMENDED to either define and document an additional escape convention while percent-encoding the delimiters for these styles, or to avoid these styles entirely. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#percent-encoding-and-illegal-or-reserved-delimiters), [3.1](https://spec.openapis.org/oas/v3.1.2.html#percent-encoding-and-illegal-or-reserved-delimiters), [3.2](https://spec.openapis.org/oas/v3.2.1.html#percent-encoding-and-illegal-or-reserved-delimiters) | Needs a person |

## Appendix F: Resolving Security Requirements in a Referenced Document

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-208 | Whole object | However, documented in that section, it is RECOMMENDED that tools resolve component names from the entry document. | [3.0](https://spec.openapis.org/oas/v3.0.4.html#percent-encoding-and-illegal-or-reserved-delimiters), [3.1](https://spec.openapis.org/oas/v3.1.2.html#percent-encoding-and-illegal-or-reserved-delimiters) | For tools, not for API files |

## Request Body Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-215 | `content` | The map SHOULD have at least one entry; if it does not, the behavior is implementation-defined. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#request-body-object), [3.2](https://spec.openapis.org/oas/v3.2.1.html#request-body-object) | Checked: OAS-RULE-0071 |

## OpenAPI Description

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-224 | Whole object | An OAD uses and conforms to the OpenAPI Specification, and MUST contain at least one paths field, components field, or webhooks field. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#openapi-description) | Checked: OAS-RULE-0026 |

## Parsing Documents

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-226 | Whole object | Implementations MAY support complete-document parsing in any of the following ways: | [3.1](https://spec.openapis.org/oas/v3.1.2.html#parsing-documents), [3.2](https://spec.openapis.org/oas/v3.2.1.html#resolving-relative-self-and-id) | For tools, not for API files |
| OAS-SPEC-227 | Whole object | While it is possible to structure certain OpenAPI Descriptions to ensure that they will behave correctly when references are parsed as isolated fragments, depending on this is NOT RECOMMENDED. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#parsing-documents), [3.2](https://spec.openapis.org/oas/v3.2.1.html#warnings-regarding-fragmentary-parsing) | Needs a person |

## Relative References in API Description URIs

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-229 | Whole object | Unless specified otherwise, all fields that are URIs MAY be relative references as defined by [RFC3986] Section 4.2. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#relative-references-in-api-description-uris), [3.2](https://spec.openapis.org/oas/v3.2.1.html#relative-references-in-api-description-uris) | Permission or definition |
| OAS-SPEC-230 | Whole object | Relative URI references in other Objects, and in Schema Objects where no parent schema contains an `$id`, MUST be resolved using the referring document’s base URI, which is determined in accordance with [RFC3986] Section 5.1.2 – 5.1.4. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#relative-references-in-api-description-uris) | For tools, not for API files |
| OAS-SPEC-231 | Whole object | In practice, this is usually the retrieval URI of the document, which MAY be determined based on either its current actual location or a user-supplied expected location. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#relative-references-in-api-description-uris) | For tools, not for API files |
| OAS-SPEC-232 | Whole object | If the representation of the referenced document is JSON or YAML, then the fragment identifier SHOULD be interpreted as a JSON Pointer as per [RFC6901]. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#relative-references-in-api-description-uris), [3.2](https://spec.openapis.org/oas/v3.2.1.html#resolving-uri-fragments) | For tools, not for API files |

## Relative References in API URLs

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-233 | Whole object | Note that these themselves MAY be relative to the referring document. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#relative-references-in-api-urls), [3.2](https://spec.openapis.org/oas/v3.2.1.html#relative-references-in-api-urls) | Permission or definition |

## Appendix E: Percent-Encoding and Form Media Types

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-266 | Whole object | The set of characters that MUST be encoded varies depending on which version of which specification you use, and (for URIs) in which part of the URI the character appears. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#percent-encoding-and-cookies), [3.2](https://spec.openapis.org/oas/v3.2.1.html#percent-encoding-and-cookies) | For tools, not for API files |

## Percent-Encoding and `form-data`

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-267 | Whole object | Users wishing to use percent-encoding in this way MUST provide the data in percent-encoded form, as percent-encoding is not automatically applied for this media type regardless of which Encoding Object fields are used. | [3.1](https://spec.openapis.org/oas/v3.1.2.html#percent-encoding-and-form-data), [3.2](https://spec.openapis.org/oas/v3.2.1.html#percent-encoding-and-form-data) | Needs a person |

## Tag Object

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-290 | `parent` | The named tag MUST exist in the API description, and circular references between parent and child tags MUST NOT be used. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#tag-object) | Checked: OAS-RULE-0062 |

## 

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-292 | `name` | This field SHALL be ignored if the `nodeType` is `text`, `cdata`, or `none`. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#xml-object) | Checked: OAS-RULE-0055 |
| OAS-SPEC-293 | `namespace` | Value MUST be in the form of a non-relative IRI. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#xml-object) | Checked: OAS-RULE-0055 |
| OAS-SPEC-294 | `attribute` | If `nodeType` is present, this field MUST NOT be present. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#xml-object) | Checked: OAS-RULE-0055 |
| OAS-SPEC-295 | `wrapped` | If `nodeType` is present, this field MUST NOT be present. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#xml-object) | Checked: OAS-RULE-0055 |

## and YAML Compatibility

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-299 | Whole object | In order to preserve the ability to round-trip between YAML and JSON formats, YAML version 1.2 is RECOMMENDED along with the additional constraints listed in [RFC9512] Section 3.4. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#json-and-yaml-compatibility) | Checked: OAS-RULE-0070 |
| OAS-SPEC-300 | Whole object | OAD authors SHOULD NOT rely on any such JSON-incompatible YAML values. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#json-and-yaml-compatibility) | Checked: OAS-RULE-0070 |

## Node Names

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-372 | Whole object | The `element` and `attribute` node types require a name, which MUST be inferred from the schema as follows, unless overridden by the `name` field: | [3.2](https://spec.openapis.org/oas/v3.2.1.html#xml-node-names) | For tools, not for API files |
| OAS-SPEC-373 | Whole object | In all other cases, such as an inline schema under a Media Type Object’s `schema` field, no name can be inferred and an XML Object with a `name` field MUST be present. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#xml-node-names) | Needs a person |

## Security Schemes

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-377 | Whole object | It is implementation-defined whether a component name used by a Security Requirement Object in a referenced document is resolved from the entry document (RECOMMENDED) or the referenced document. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#security-schemes) | For tools, not for API files |

## Percent-Encoding and Cookies

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-378 | Whole object | While percent-encoding seems more common as an escaping mechanism than the base64 encoding (`contentEncoding`: “base64”) recommended by [RFC6265], section 5.6 of draft-ietf-httpbis-rfc6265bis-20, the proposed update to that RFC notes that cookies sent in the `Set-Cookie` response header that appear to be percent-encoded MUST NOT be decoded when stored by the client, which would mean that they are already encoded when retrieved from that storage for use in the `Cookie` request header. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#percent-encoding-and-cookies) | Needs a person |

## Base URI Within Content

| ID | Field | Statement | Versions | Status |
| --- | --- | --- | --- | --- |
| OAS-SPEC-379 | Whole object | To guarantee interoperability, Schema Objects containing an `$id`, or that are under a schema containing an `$id`, MUST be referenced by the nearest such `$id` for the non-fragment part of the reference. | [3.2](https://spec.openapis.org/oas/v3.2.1.html#base-uri-within-content) | Needs a person |
