const statuses = new Set(["active", "draft", "archived"]);

export function parsePositiveInteger(value, fallback, { max = 100 } = {}) {
  if (value == null || value === "") return fallback;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0) {
    throw Object.assign(new Error("Expected a non-negative integer"), { statusCode: 400 });
  }
  return Math.min(parsed, max);
}

export function validateProduct(input, store) {
  const errors = [];
  const product = {
    id: cleanString(input.id),
    vendorId: cleanString(input.vendorId),
    title: cleanString(input.title),
    sku: cleanString(input.sku),
    price: Number(input.price),
    currency: cleanString(input.currency ?? "USD").toUpperCase(),
    status: cleanString(input.status ?? "draft"),
    inventory: Number(input.inventory ?? 0),
  };

  if (!product.id) errors.push("id is required");
  if (!product.vendorId) errors.push("vendorId is required");
  if (product.vendorId && !store.hasVendor(product.vendorId)) errors.push("vendorId is unknown");
  if (!product.title) errors.push("title is required");
  if (!product.sku) errors.push("sku is required");
  if (!Number.isFinite(product.price) || product.price < 0) errors.push("price must be a non-negative number");
  if (!/^[A-Z]{3}$/.test(product.currency)) errors.push("currency must be a 3-letter code");
  if (!statuses.has(product.status)) errors.push("status must be active, draft, or archived");
  if (!Number.isInteger(product.inventory) || product.inventory < 0) {
    errors.push("inventory must be a non-negative integer");
  }

  if (errors.length) {
    const error = new Error("Invalid product");
    error.statusCode = 400;
    error.details = errors;
    throw error;
  }

  return product;
}

function cleanString(value) {
  return String(value ?? "").trim();
}
