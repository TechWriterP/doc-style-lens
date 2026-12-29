# Objects and fields

Every object and field of the OpenAPI Specification, by version. “No” means that the version doesn’t have the field.

In the types, `[]` is a list, `{}` is a map with names that the writer chooses, `|` separates choices, and `&` means that a reference is allowed in place of the object. In versions 2.0 and 3.0, every schema can also be a reference.

## Swagger Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `swagger` | `string`, required | No | No | No |
| `info` | `Info`, required | No | No | No |
| `host` | `string` | No | No | No |
| `basePath` | `string` | No | No | No |
| `schemes` | `[]string` | No | No | No |
| `consumes` | `[]string` | No | No | No |
| `produces` | `[]string` | No | No | No |
| `paths` | `Paths`, required | No | No | No |
| `definitions` | `Definitions` | No | No | No |
| `parameters` | `Parameters Definitions` | No | No | No |
| `responses` | `Responses Definitions` | No | No | No |
| `securityDefinitions` | `Security Definitions` | No | No | No |
| `security` | `[]Security Requirement` | No | No | No |
| `tags` | `[]Tag` | No | No | No |
| `externalDocs` | `External Documentation` | No | No | No |

## Info Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `title` | `string`, required | `string`, required | `string`, required | `string`, required |
| `description` | `string` | `string` | `string` | `string` |
| `termsOfService` | `string` | `string` | `string` | `string` |
| `contact` | `Contact` | `Contact` | `Contact` | `Contact` |
| `license` | `License` | `License` | `License` | `License` |
| `version` | `string`, required | `string`, required | `string`, required | `string`, required |
| `summary` | No | No | `string` | `string` |

## Contact Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `name` | `string` | `string` | `string` | `string` |
| `url` | `string` | `string` | `string` | `string` |
| `email` | `string` | `string` | `string` | `string` |

## License Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `name` | `string`, required | `string`, required | `string`, required | `string`, required |
| `url` | `string` | `string` | `string` | `string` |
| `identifier` | No | No | `string` | `string` |

## Paths Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `/{path}` | `Path Item` | `Path Item` | `Path Item` | `Path Item` |

## Path Item Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `$ref` | `string` | `string` | `string` | `string` |
| `get` | `Operation` | `Operation` | `Operation` | `Operation` |
| `put` | `Operation` | `Operation` | `Operation` | `Operation` |
| `post` | `Operation` | `Operation` | `Operation` | `Operation` |
| `delete` | `Operation` | `Operation` | `Operation` | `Operation` |
| `options` | `Operation` | `Operation` | `Operation` | `Operation` |
| `head` | `Operation` | `Operation` | `Operation` | `Operation` |
| `patch` | `Operation` | `Operation` | `Operation` | `Operation` |
| `parameters` | `[]Parameter&` | `[]Parameter&` | `[]Parameter&` | `[]Parameter&` |
| `summary` | No | `string` | `string` | `string` |
| `description` | No | `string` | `string` | `string` |
| `trace` | No | `Operation` | `Operation` | `Operation` |
| `servers` | No | `[]Server` | `[]Server` | `[]Server` |
| `query` | No | No | No | `Operation` |
| `additionalOperations` | No | No | No | `{}Operation` |

## Operation Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `tags` | `[]string` | `[]string` | `[]string` | `[]string` |
| `summary` | `string` | `string` | `string` | `string` |
| `description` | `string` | `string` | `string` | `string` |
| `externalDocs` | `External Documentation` | `External Documentation` | `External Documentation` | `External Documentation` |
| `operationId` | `string` | `string` | `string` | `string` |
| `consumes` | `[]string` | No | No | No |
| `produces` | `[]string` | No | No | No |
| `parameters` | `[]Parameter&` | `[]Parameter&` | `[]Parameter&` | `[]Parameter&` |
| `responses` | `Responses`, required | `Responses`, required | `Responses` | `Responses` |
| `schemes` | `[]string` | No | No | No |
| `deprecated` | `boolean` | `boolean` | `boolean` | `boolean` |
| `security` | `[]Security Requirement` | `[]Security Requirement` | `[]Security Requirement` | `[]Security Requirement` |
| `requestBody` | No | `Request Body&` | `Request Body&` | `Request Body&` |
| `callbacks` | No | `{}Callback&` | `{}Callback&` | `{}Callback&` |
| `servers` | No | `[]Server` | `[]Server` | `[]Server` |

## External Documentation Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `description` | `string` | `string` | `string` | `string` |
| `url` | `string`, required | `string`, required | `string`, required | `string`, required |

## Parameter Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `name` | `string`, required | `string`, required | `string`, required | `string`, required |
| `in` | `string`, required | `string`, required | `string`, required | `string`, required |
| `description` | `string` | `string` | `string` | `string` |
| `required` | `boolean` | `boolean` | `boolean` | `boolean` |
| `schema` | `Schema`, required | `Schema&` | `Schema` | `Schema` |
| `type` | `string`, required | No | No | No |
| `format` | `string` | No | No | No |
| `allowEmptyValue` | `boolean` | `boolean` | `boolean` | `boolean` |
| `items` | `Items`, sometimes required | No | No | No |
| `collectionFormat` | `string` | No | No | No |
| `default` | `any` | No | No | No |
| `maximum` | `number` | No | No | No |
| `exclusiveMaximum` | `boolean` | No | No | No |
| `minimum` | `number` | No | No | No |
| `exclusiveMinimum` | `boolean` | No | No | No |
| `maxLength` | `integer` | No | No | No |
| `minLength` | `integer` | No | No | No |
| `pattern` | `string` | No | No | No |
| `maxItems` | `integer` | No | No | No |
| `minItems` | `integer` | No | No | No |
| `uniqueItems` | `boolean` | No | No | No |
| `enum` | `[]any` | No | No | No |
| `multipleOf` | `number` | No | No | No |
| `deprecated` | No | `boolean` | `boolean` | `boolean` |
| `style` | No | `string` | `string` | `string` |
| `explode` | No | `boolean` | `boolean` | `boolean` |
| `allowReserved` | No | `boolean` | `boolean` | `boolean` |
| `example` | No | `any` | `any` | `any` |
| `examples` | No | `{}Example&` | `{}Example&` | `{}Example&` |
| `content` | No | `{}Media Type` | `{}Media Type` | `{}Media Type&` |

## Items Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `type` | `string`, required | No | No | No |
| `format` | `string` | No | No | No |
| `items` | `Items`, sometimes required | No | No | No |
| `collectionFormat` | `string` | No | No | No |
| `default` | `any` | No | No | No |
| `maximum` | `number` | No | No | No |
| `exclusiveMaximum` | `boolean` | No | No | No |
| `minimum` | `number` | No | No | No |
| `exclusiveMinimum` | `boolean` | No | No | No |
| `maxLength` | `integer` | No | No | No |
| `minLength` | `integer` | No | No | No |
| `pattern` | `string` | No | No | No |
| `maxItems` | `integer` | No | No | No |
| `minItems` | `integer` | No | No | No |
| `uniqueItems` | `boolean` | No | No | No |
| `enum` | `[]any` | No | No | No |
| `multipleOf` | `number` | No | No | No |

## Responses Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `default` | `Response&` | `Response&` | `Response&` | `Response&` |
| `{HTTP Status Code}` | `Response&` | No | No | No |
| `HTTP Status Code` | No | `Response&` | `Response&` | `Response&` |

## Response Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `description` | `string`, required | `string`, required | `string`, required | `string` |
| `schema` | `Schema` | No | No | No |
| `headers` | `Headers` | `{}Header&` | `{}Header&` | `{}Header&` |
| `examples` | `Example` | No | No | No |
| `content` | No | `{}Media Type` | `{}Media Type` | `{}Media Type&` |
| `links` | No | `{}Link&` | `{}Link&` | `{}Link&` |
| `summary` | No | No | No | `string` |

## Headers Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `{name}` | `Header` | No | No | No |

## Example Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `{mime type}` | `any` | No | No | No |
| `summary` | No | `string` | `string` | `string` |
| `description` | No | `string` | `string` | `string` |
| `value` | No | `any` | `any` | `any` |
| `externalValue` | No | `string` | `string` | `string` |
| `dataValue` | No | No | No | `any` |
| `serializedValue` | No | No | No | `string` |

## Header Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `description` | `string` | `string` | `string` | `string` |
| `type` | `string`, required | No | No | No |
| `format` | `string` | No | No | No |
| `items` | `Items`, sometimes required | No | No | No |
| `collectionFormat` | `string` | No | No | No |
| `default` | `any` | No | No | No |
| `maximum` | `number` | No | No | No |
| `exclusiveMaximum` | `boolean` | No | No | No |
| `minimum` | `number` | No | No | No |
| `exclusiveMinimum` | `boolean` | No | No | No |
| `maxLength` | `integer` | No | No | No |
| `minLength` | `integer` | No | No | No |
| `pattern` | `string` | No | No | No |
| `maxItems` | `integer` | No | No | No |
| `minItems` | `integer` | No | No | No |
| `uniqueItems` | `boolean` | No | No | No |
| `enum` | `[]any` | No | No | No |
| `multipleOf` | `number` | No | No | No |
| `required` | No | `boolean` | `boolean` | `boolean` |
| `deprecated` | No | `boolean` | `boolean` | `boolean` |
| `style` | No | `string` | `string` | `string` |
| `explode` | No | `boolean` | `boolean` | `boolean` |
| `schema` | No | `Schema&` | `Schema` | `Schema` |
| `example` | No | `any` | `any` | `any` |
| `examples` | No | `{}Example&` | `{}Example&` | `{}Example&` |
| `content` | No | `{}Media Type` | `{}Media Type` | `{}Media Type&` |

## Tag Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `name` | `string`, required | `string`, required | `string`, required | `string`, required |
| `description` | `string` | `string` | `string` | `string` |
| `externalDocs` | `External Documentation` | `External Documentation` | `External Documentation` | `External Documentation` |
| `summary` | No | No | No | `string` |
| `parent` | No | No | No | `string` |
| `kind` | No | No | No | `string` |

## Reference Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `$ref` | `string`, required | `string`, required | `string`, required | `string`, required |
| `summary` | No | No | `string` | `string` |
| `description` | No | No | `string` | `string` |

## Schema Object

From version 3.1, a schema can use every keyword of JSON Schema draft 2020-12.

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `discriminator` | `string` | `Discriminator` | `Discriminator` | `Discriminator` |
| `readOnly` | `boolean` | `boolean` | No | No |
| `xml` | `XML` | `XML` | `XML` | `XML` |
| `externalDocs` | `External Documentation` | `External Documentation` | `External Documentation` | `External Documentation` |
| `example` | `any` | `any` | `any` | `any` |
| `nullable` | No | `boolean` | No | No |
| `writeOnly` | No | `boolean` | No | No |
| `deprecated` | No | `boolean` | No | No |

## XML Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `name` | `string` | `string` | `string` | `string` |
| `namespace` | `string` | `string` | `string` | `string` |
| `prefix` | `string` | `string` | `string` | `string` |
| `attribute` | `boolean` | `boolean` | `boolean` | `boolean` |
| `wrapped` | `boolean` | `boolean` | `boolean` | `boolean` |
| `nodeType` | No | No | No | `string` |

## Definitions Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `{name}` | `Schema` | No | No | No |

## Parameters Definitions Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `{name}` | `Parameter` | No | No | No |

## Responses Definitions Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `{name}` | `Response` | No | No | No |

## Security Definitions Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `{name}` | `Security Scheme` | No | No | No |

## Security Scheme Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `type` | `string`, sometimes required | `string`, sometimes required | `string`, sometimes required | `string`, sometimes required |
| `description` | `string` | `string` | `string` | `string` |
| `name` | `string`, sometimes required | `string`, sometimes required | `string`, sometimes required | `string`, sometimes required |
| `in` | `string`, sometimes required | `string`, sometimes required | `string`, sometimes required | `string`, sometimes required |
| `flow` | `string`, sometimes required | No | No | No |
| `authorizationUrl` | `string`, sometimes required | No | No | No |
| `tokenUrl` | `string`, sometimes required | No | No | No |
| `scopes` | `Scopes`, sometimes required | No | No | No |
| `scheme` | No | `string`, sometimes required | `string`, sometimes required | `string`, sometimes required |
| `bearerFormat` | No | `string` | `string` | `string` |
| `flows` | No | `OAuth Flows`, sometimes required | `OAuth Flows`, sometimes required | `OAuth Flows`, sometimes required |
| `openIdConnectUrl` | No | `string`, sometimes required | `string`, sometimes required | `string`, sometimes required |
| `oauth2MetadataUrl` | No | No | No | `string` |
| `deprecated` | No | No | No | `boolean` |

## Scopes Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `{name}` | `string` | No | No | No |

## Security Requirement Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `{name}` | `[]string` | `[]string` | `[]string` | `[]string` |

## OpenAPI Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `openapi` | No | `string`, required | `string`, required | `string`, required |
| `info` | No | `Info`, required | `Info`, required | `Info`, required |
| `servers` | No | `[]Server` | `[]Server` | `[]Server` |
| `paths` | No | `Paths`, required | `Paths` | `Paths` |
| `components` | No | `Components` | `Components` | `Components` |
| `security` | No | `[]Security Requirement` | `[]Security Requirement` | `[]Security Requirement` |
| `tags` | No | `[]Tag` | `[]Tag` | `[]Tag` |
| `externalDocs` | No | `External Documentation` | `External Documentation` | `External Documentation` |
| `jsonSchemaDialect` | No | No | `string` | `string` |
| `webhooks` | No | No | `{}Path Item` | `{}Path Item` |
| `$self` | No | No | No | `string` |

## Server Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `url` | No | `string`, required | `string`, required | `string`, required |
| `description` | No | `string` | `string` | `string` |
| `variables` | No | `{}Server Variable` | `{}Server Variable` | `{}Server Variable` |
| `name` | No | No | No | `string` |

## Server Variable Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `enum` | No | `[]string` | `[]string` | `[]string` |
| `default` | No | `string`, required | `string`, required | `string`, required |
| `description` | No | `string` | `string` | `string` |

## Components Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `schemas` | No | `{}Schema&` | `{}Schema` | `{}Schema` |
| `responses` | No | `{}Response&` | `{}Response&` | `{}Response&` |
| `parameters` | No | `{}Parameter&` | `{}Parameter&` | `{}Parameter&` |
| `examples` | No | `{}Example&` | `{}Example&` | `{}Example&` |
| `requestBodies` | No | `{}Request Body&` | `{}Request Body&` | `{}Request Body&` |
| `headers` | No | `{}Header&` | `{}Header&` | `{}Header&` |
| `securitySchemes` | No | `{}Security Scheme&` | `{}Security Scheme&` | `{}Security Scheme&` |
| `links` | No | `{}Link&` | `{}Link&` | `{}Link&` |
| `callbacks` | No | `{}Callback&` | `{}Callback&` | `{}Callback&` |
| `pathItems` | No | No | `{}Path Item` | `{}Path Item` |
| `mediaTypes` | No | No | No | `{}Media Type&` |

## Request Body Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `description` | No | `string` | `string` | `string` |
| `content` | No | `{}Media Type`, required | `{}Media Type`, required | `{}Media Type&`, required |
| `required` | No | `boolean` | `boolean` | `boolean` |

## Media Type Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `schema` | No | `Schema&` | `Schema` | `Schema` |
| `example` | No | `any` | `any` | `any` |
| `examples` | No | `{}Example&` | `{}Example&` | `{}Example&` |
| `encoding` | No | `{}Encoding` | `{}Encoding` | `{}Encoding` |
| `itemSchema` | No | No | No | `Schema` |
| `prefixEncoding` | No | No | No | `[]Encoding` |
| `itemEncoding` | No | No | No | `Encoding` |

## Encoding Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `contentType` | No | `string` | `string` | `string` |
| `headers` | No | `{}Header&` | `{}Header&` | `{}Header&` |
| `style` | No | `string` | `string` | `string` |
| `explode` | No | `boolean` | `boolean` | `boolean` |
| `allowReserved` | No | `boolean` | `boolean` | `boolean` |
| `encoding` | No | No | No | `{}Encoding` |
| `prefixEncoding` | No | No | No | `[]Encoding` |
| `itemEncoding` | No | No | No | `Encoding` |

## Callback Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `{expression}` | No | `Path Item` | `Path Item` | `Path Item` |

## Link Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `operationRef` | No | `string` | `string` | `string` |
| `operationId` | No | `string` | `string` | `string` |
| `parameters` | No | `{}any` | `{}any` | `{}any` |
| `requestBody` | No | `any` | `any` | `any` |
| `description` | No | `string` | `string` | `string` |
| `server` | No | `Server` | `Server` | `Server` |

## Discriminator Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `propertyName` | No | `string`, required | `string`, required | `string`, required |
| `mapping` | No | `{}string` | `{}string` | `{}string` |
| `defaultMapping` | No | No | No | `string` |

## OAuth Flows Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `implicit` | No | `OAuth Flow` | `OAuth Flow` | `OAuth Flow` |
| `password` | No | `OAuth Flow` | `OAuth Flow` | `OAuth Flow` |
| `clientCredentials` | No | `OAuth Flow` | `OAuth Flow` | `OAuth Flow` |
| `authorizationCode` | No | `OAuth Flow` | `OAuth Flow` | `OAuth Flow` |
| `deviceAuthorization` | No | No | No | `OAuth Flow` |

## OAuth Flow Object

| Field | 2.0 | 3.0 | 3.1 | 3.2 |
| --- | --- | --- | --- | --- |
| `authorizationUrl` | No | `string`, sometimes required | `string`, sometimes required | `string`, sometimes required |
| `tokenUrl` | No | `string`, sometimes required | `string`, sometimes required | `string`, sometimes required |
| `refreshUrl` | No | `string` | `string` | `string` |
| `scopes` | No | `{}string`, sometimes required | `{}string`, sometimes required | `{}string`, sometimes required |
| `deviceAuthorizationUrl` | No | No | No | `string`, sometimes required |
