export const PERMISSIONS = {
  OWNER: ["*"],
  BOUTIQUE_EMPLOYEE: [
    "dashboard",
    "boutique.overview",
    "boutique.products.view",
    "boutique.inventory.view",
    "boutique.sales",
    "boutique.purchases",
    "boutique.customers",
    "boutique.suppliers",
    "boutique.payments",
    "boutique.expenses.record",
    "farm.eggs.view",
    "farm.transfers.workflow",
  ],
}

export function can(role, permission) {
  const set = PERMISSIONS[role] ?? []
  return set.includes("*") || set.includes(permission)
}