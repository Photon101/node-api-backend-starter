import http from "node:http";
import { URL } from "node:url";
import { createStore, sampleData } from "./store.js";
import { parsePositiveInteger, validateProduct } from "./validate.js";

export function createApp({ store = createStore(sampleData) } = {}) {
  return http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url, "http://localhost");

      if (request.method === "GET" && url.pathname === "/health") {
        return sendJson(response, 200, { ok: true });
      }

      if (request.method === "GET" && url.pathname === "/vendors") {
        return sendJson(response, 200, { items: store.listVendors() });
      }

      if (request.method === "GET" && url.pathname === "/products") {
        const limit = parsePositiveInteger(url.searchParams.get("limit"), 50);
        const offset = parsePositiveInteger(url.searchParams.get("offset"), 0, { max: Number.MAX_SAFE_INTEGER });
        const vendorId = url.searchParams.get("vendorId") || undefined;
        return sendJson(response, 200, store.listProducts({ vendorId, limit, offset }));
      }

      const productMatch = url.pathname.match(/^\/products\/([^/]+)$/);
      if (request.method === "GET" && productMatch) {
        const product = store.getProduct(decodeURIComponent(productMatch[1]));
        return product ? sendJson(response, 200, product) : sendJson(response, 404, { error: "Product not found" });
      }

      if ((request.method === "POST" || request.method === "PUT") && url.pathname === "/products") {
        const body = await readJson(request);
        const product = validateProduct(body, store);
        return sendJson(response, request.method === "POST" ? 201 : 200, store.upsertProduct(product));
      }

      if (request.method === "DELETE" && productMatch) {
        const deleted = store.deleteProduct(decodeURIComponent(productMatch[1]));
        return sendJson(response, deleted ? 204 : 404, deleted ? null : { error: "Product not found" });
      }

      return sendJson(response, 404, { error: "Route not found" });
    } catch (error) {
      return sendJson(response, error.statusCode ?? 500, {
        error: error.message,
        details: error.details,
      });
    }
  });
}

async function readJson(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function sendJson(response, statusCode, payload) {
  response.statusCode = statusCode;
  if (statusCode === 204) return response.end();
  response.setHeader("content-type", "application/json; charset=utf-8");
  response.end(`${JSON.stringify(payload, null, 2)}\n`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT ?? 3000);
  createApp().listen(port, () => {
    console.log(`node-api-backend-starter listening on http://127.0.0.1:${port}`);
  });
}
