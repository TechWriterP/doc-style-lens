"use strict";
// Test data: one valid API file for each version of the specification. Together they use every object that it defines.
const V2=`swagger: "2.0"
info: {title: Orders, version: "1", description: D, termsOfService: https://example.com/terms, contact: {name: Help, url: https://example.com, email: help@example.com}, license: {name: MIT, url: https://example.com/mit}}
host: api.example.com
basePath: /v1
schemes: [https]
consumes: [application/json]
produces: [application/json]
tags: [{name: Orders, description: D, externalDocs: {url: https://example.com/docs}}]
security: [{key: []}]
paths:
  /orders/{id}:
    parameters: [{name: id, in: path, required: true, type: string}]
    get:
      tags: [Orders]
      summary: Get an order
      operationId: getOrder
      security: [{login: [read]}]
      parameters:
      - {name: fields, in: query, type: array, items: {type: array, items: {type: string}, collectionFormat: csv}, collectionFormat: multi, allowEmptyValue: true, default: [[id]]}
      - {$ref: "#/parameters/Trace"}
      responses:
        "200": {description: Done., schema: {$ref: "#/definitions/Dog"}, headers: {X-Rate: {type: integer, default: 5}}, examples: {application/json: {id: "1", kind: Dog, tags: [a]}}}
        default: {$ref: "#/responses/Error"}
  /orders:
    post:
      parameters: [{name: order, in: body, required: true, schema: {$ref: "#/definitions/Pet"}}]
      responses: {"201": {description: Created.}}
  /files:
    post:
      consumes: [multipart/form-data]
      parameters: [{name: file, in: formData, type: file}]
      responses: {"201": {description: Created.}}
definitions:
  Pet:
    type: object
    discriminator: kind
    required: [kind]
    properties: {id: {type: string, readOnly: true, example: "1"}, kind: {type: string, pattern: "^[A-Z]"}, tags: {type: array, items: {type: string}, xml: {name: tag, wrapped: true, namespace: https://example.com/ns}}}
  Dog: {allOf: [{$ref: "#/definitions/Pet"}, {type: object, properties: {size: {type: string, enum: [s, m], default: s}}}]}
parameters: {Trace: {name: X-Trace, in: header, type: string}}
responses: {Error: {description: Failed.}}
securityDefinitions:
  key: {type: apiKey, name: X-Key, in: header}
  login: {type: oauth2, flow: accessCode, authorizationUrl: https://example.com/a, tokenUrl: https://example.com/t, scopes: {read: Read orders}}
`;
const three=(version,schema,extra='')=>`openapi: ${version}
info: {title: Orders, version: "1", description: D, termsOfService: https://example.com/terms, contact: {name: Help, url: https://example.com, email: help@example.com}, license: {name: MIT, url: https://example.com/mit}}
servers: [{url: "https://{region}.example.com/v1", description: Live, variables: {region: {default: eu, enum: [eu, us], description: D}}}]
tags: [{name: Orders, description: D, externalDocs: {url: https://example.com/docs}}${version>'3.2'?', {name: Returns, summary: Returns, parent: Orders, kind: nav}':''}]
security: [{key: []}, {}]
paths:
  /orders/{id}:
    summary: One order
    parameters: [{name: id, in: path, required: true, style: simple, schema: {type: string}, examples: {one: {$ref: "#/components/examples/Id"}}}]
    get:
      tags: [Orders]
      operationId: getOrder
      security: [{login: [read]}]
      parameters:
      - {name: page, in: query, allowEmptyValue: false, schema: {type: integer, minimum: 1, default: 1}, example: 2}
      - {name: X-Trace, in: header, content: {text/plain: {schema: {type: string}}}}
      - {name: session, in: cookie, schema: {type: string}}
      responses:
        "200":
          description: Done.
          headers: {x-rate: {description: D, schema: {type: integer}, example: 5}, X-Next: {$ref: "#/components/headers/Next"}}
          content: {application/json: {schema: {$ref: "#/components/schemas/Pet"}, examples: {dog: {summary: D, value: {kind: Dog, size: s}}}}}
          links: {again: {operationId: getOrder, parameters: {id: $response.body#/id}, server: {url: /v2}}}
        4XX: {$ref: "#/components/responses/Error"}
        default: {$ref: "#/components/responses/Error"}
  /orders:
    post:
      requestBody: {$ref: "#/components/requestBodies/Order"}
      callbacks: {done: {"{$request.body#/url}": {post: {responses: {"200": {description: Done.}}}}}}
      responses: {"201": {description: Created.}}
    delete: {deprecated: true, requestBody: {content: {}}, responses: {"204": {description: Deleted.}}}
${extra}components:
  schemas:
    Pet: {oneOf: [{$ref: "#/components/schemas/Dog"}], discriminator: {propertyName: kind, mapping: {Dog: "#/components/schemas/Dog"}}}
    Dog:
      type: object
      required: [kind]
      properties:
        id: {type: string, readOnly: true}
        kind: {type: string, pattern: "^[A-Z]"}
        size: {type: string, enum: [s, m]}
        tags: {type: array, items: {type: string}, xml: {name: tag, ${version>'3.2'?'nodeType: element':'wrapped: true'}, namespace: https://example.com/ns}}
        note: ${schema}
      externalDocs: {url: https://example.com/dog}
  examples: {Id: {value: "12"}}
  headers: {Next: {schema: {type: string}}}
  responses: {Error: {description: Failed.}}
  requestBodies:
    Order:
      required: true
      content:
        multipart/form-data: {schema: {type: object, properties: {url: {type: string}, file: {type: string}}}, encoding: {file: {contentType: image/png, headers: {X-Part: {schema: {type: string}}}}}}
  links: {Same: {operationRef: "#/paths/~1orders~1%7Bid%7D/get"}}
  callbacks: {Done: {"{$url}": {}}}
  securitySchemes:
    key: {type: apiKey, name: X-Key, in: header}
    basic: {type: http, scheme: bearer, bearerFormat: JWT}
    oidc: {type: openIdConnect, openIdConnectUrl: https://example.com/oidc}
    login: {type: oauth2, flows: {authorizationCode: {authorizationUrl: https://example.com/a, tokenUrl: https://example.com/t, refreshUrl: https://example.com/r, scopes: {read: Read orders}}${version>'3.2'?', deviceAuthorization: {deviceAuthorizationUrl: https://example.com/d, tokenUrl: https://example.com/t, scopes: {}}':''}}}
`;
const NOTE='{type: [string, "null"], examples: [a, null], default: null}',HOOK='webhooks: {created: {post: {requestBody: {content: {application/json: {schema: true}}}, responses: {"200": {description: Done.}}}}}\njsonSchemaDialect: https://spec.openapis.org/oas/3.1/dialect/base\n';
const plain=s=>s.replace('allowEmptyValue: false, ','').replace('requestBody: {content: {}}, ','');
module.exports={'2.0':V2,'3.0':plain(three('3.0.3','{type: string, nullable: true, writeOnly: true, example: a}')),'3.1':plain(three('3.1.0',NOTE,HOOK)),
 '3.2':plain(three('3.2.0',NOTE,HOOK.replace('3.1/dialect/base','3.2/dialect/2025-09-17')+'$self: https://example.com/api.yaml\n').replace('  /orders:\n',`  /search:
    query: {parameters: [{name: q, in: querystring, content: {application/x-www-form-urlencoded: {schema: {type: object}}}}], responses: {"200": {summary: Done, content: {application/jsonl: {itemSchema: {type: object}}, multipart/mixed: {prefixEncoding: [{contentType: text/plain}], itemEncoding: {contentType: image/png}}}}}}
    additionalOperations: {LINK: {responses: {"200": {description: Done.}}}}
  /orders:
`))};
