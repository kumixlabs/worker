/**
 * Minimal OpenAPI 3.1 document generator for routes tagged with `describeRoute`.
 *
 * Replaces `hono-openapi`, which does not support hono 5 (its peer range is
 * `^4.11.2` and it imports `checkOptionalParameter` from `hono/utils/url`,
 * removed in hono 5). Only the metadata subset used by this worker is supported:
 * tags, summary, description, responses. Path parameters are derived from the
 * route pattern and operation IDs follow hono-openapi's scheme so Scalar
 * bookmarks stay stable (`getApiStreamsById`).
 */

import type { Context, MiddlewareHandler } from "hono";

export interface RouteSpec {
  tags?: string[];
  summary?: string;
  description?: string;
  responses?: Record<string, { description: string }>;
}

type DocumentedHandler = MiddlewareHandler & { [spec]?: RouteSpec };

const spec = Symbol("openapi");

export function describeRoute(routeSpec: RouteSpec): MiddlewareHandler {
  const middleware: MiddlewareHandler = async (_c, next) => {
    await next();
  };
  return Object.assign(middleware, { [spec]: routeSpec });
}

const toOpenAPIPathSegment = (segment: string) =>
  segment.startsWith(":") ? `{${segment.slice(1).replace(/[{}?].*$/, "")}}` : segment;

const toOpenAPIPath = (path: string) => path.split("/").map(toOpenAPIPathSegment).join("/");

const pascalCase = (text: string) =>
  text
    .split(/[\W_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");

const generateOperationId = (method: string, path: string) => {
  let operationId = method.toLowerCase();
  if (path === "/") return `${operationId}Index`;
  for (const segment of path.split("/")) {
    const openApiSegment = toOpenAPIPathSegment(segment);
    operationId +=
      openApiSegment.charCodeAt(0) === 123
        ? `By${pascalCase(openApiSegment.slice(1, -1))}`
        : pascalCase(openApiSegment);
  }
  return operationId;
};

const pathParameters = (path: string) =>
  path
    .split("/")
    .filter((segment) => segment.startsWith(":"))
    .map((segment) => ({
      name: segment.slice(1).replace(/[{}?].*$/, ""),
      in: "path",
      required: true,
      schema: { type: "string" },
    }));

export function openAPIRouteHandler(
  app: { routes: readonly { method: string; path: string; handler: unknown }[] },
  options: { documentation: Record<string, unknown> },
) {
  return (c: Context) => {
    const paths: Record<string, Record<string, unknown>> = {};
    for (const { method, path, handler } of app.routes) {
      const routeSpec = (handler as DocumentedHandler)[spec];
      if (!routeSpec) continue;
      const openApiPath = toOpenAPIPath(path);
      const parameters = pathParameters(path);
      paths[openApiPath] ??= {};
      paths[openApiPath][method.toLowerCase()] = {
        operationId: generateOperationId(method, path),
        tags: routeSpec.tags,
        summary: routeSpec.summary,
        description: routeSpec.description,
        responses: routeSpec.responses,
        parameters: parameters.length ? parameters : undefined,
      };
    }
    return c.json({ openapi: "3.1.0", ...options.documentation, paths });
  };
}
