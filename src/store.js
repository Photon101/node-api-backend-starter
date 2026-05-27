export function createStore(seed = {}) {
  const vendors = new Map();
  const products = new Map();

  for (const vendor of seed.vendors ?? []) {
    vendors.set(vendor.id, { ...vendor });
  }

  for (const product of seed.products ?? []) {
    products.set(product.id, { ...product });
  }

  return {
    listVendors() {
      return [...vendors.values()].sort((a, b) => a.name.localeCompare(b.name));
    },

    hasVendor(id) {
      return vendors.has(id);
    },

    listProducts({ vendorId, limit = 50, offset = 0 } = {}) {
      const rows = [...products.values()]
        .filter((product) => !vendorId || product.vendorId === vendorId)
        .sort((a, b) => a.title.localeCompare(b.title));

      return {
        total: rows.length,
        limit,
        offset,
        items: rows.slice(offset, offset + limit),
      };
    },

    getProduct(id) {
      return products.get(id) ?? null;
    },

    upsertProduct(product) {
      const existing = products.get(product.id);
      const now = new Date().toISOString();
      const row = {
        ...existing,
        ...product,
        updatedAt: now,
        createdAt: existing?.createdAt ?? now,
      };
      products.set(row.id, row);
      return row;
    },

    deleteProduct(id) {
      return products.delete(id);
    },
  };
}

export const sampleData = {
  vendors: [
    { id: "vendor-bakery", name: "Bourke Street Bakery" },
    { id: "vendor-demo", name: "Demo Vendor" },
  ],
  products: [
    {
      id: "sku-001",
      vendorId: "vendor-demo",
      title: "Sample Cotton Shirt",
      sku: "SHIRT-001",
      price: 29.99,
      currency: "USD",
      status: "active",
      inventory: 42,
    },
    {
      id: "sku-002",
      vendorId: "vendor-demo",
      title: "Sample Leather Belt",
      sku: "BELT-002",
      price: 18.5,
      currency: "USD",
      status: "draft",
      inventory: 12,
    },
  ],
};
