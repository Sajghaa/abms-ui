// src/lib/data-adapter.js
let sales = [
  {
    id: "s1",
    reference: "SALE-0001",
    total: 20000,
    cash: 10000,
    mobileMoney: 5000,
    credit: 5000,
    customerId: "c1",
    recordedBy: "employee-1",
    createdAt: "2026-12-20T09:00:00Z",
  },
]

export const dataAdapter = {
  getSales: async () => sales,
  createSale: async (payload) => {
    const sale = {
      ...payload,
      id: crypto.randomUUID(),
      reference: `SALE-${String(sales.length + 1).padStart(4, "0")}`,
      createdAt: new Date().toISOString(),
    }
    sales = [sale, ...sales]
    return sale
  },
}