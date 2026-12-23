export function withinRange(dateStr, from, to) {
  if (!dateStr) return true
  const d = String(dateStr).slice(0, 10)
  if (from && d < from) return false
  if (to && d > to) return false
  return true
}

export function computeFinancials({
  sales = [],
  products = [],
  farmSales = [],
  eggBatches = [],
  expenses = [],
  customers = [],
  supplierPayables = [],
  supplierPayments = [],
  customerPayments = [],
  from,
  to,
}) {
  const fSales = sales.filter((s) => withinRange(s.createdAt, from, to))
  const fFarmSales = farmSales.filter((s) => withinRange(s.date, from, to))
  const fExpenses = expenses.filter((e) => withinRange(e.date, from, to))

  // SRS §7.1 Total Revenue = Boutique Revenue + Farm Revenue. Transfers excluded.
  const boutiqueRevenue = fSales.reduce((s, x) => s + Number(x.total || 0), 0)
  const farmRevenue = fFarmSales.reduce((s, x) => s + Number(x.total || 0), 0)
  const totalRevenue = boutiqueRevenue + farmRevenue

  // SRS §7.2 COGS
  const productMap = new Map(products.map((p) => [p.id, p]))
  let boutiqueCOGS = 0
  for (const sale of fSales) {
    for (const item of sale.items || []) {
      const prod = productMap.get(item.productId)
      const cost = prod ? Number(prod.buyPrice || 0) : 0
      boutiqueCOGS += cost * Number(item.quantity || 0)
    }
  }

  const batchMap = new Map(eggBatches.map((b) => [b.id, b]))
  let farmCOGS = 0
  for (const s of fFarmSales) {
    const batch = batchMap.get(s.eggBatchId)
    const cost = batch ? Number(batch.costPerTray || 0) : 0
    farmCOGS += cost * Number(s.quantity || 0)
  }

  const totalCOGS = boutiqueCOGS + farmCOGS
  const grossProfit = totalRevenue - totalCOGS

  // SRS §7.3 Operating profit
  const boutiqueExpenses = fExpenses
    .filter((e) => e.location === "BOUTIQUE")
    .reduce((s, e) => s + Number(e.amount || 0), 0)
  const farmExpenses = fExpenses
    .filter((e) => e.location === "FARM")
    .reduce((s, e) => s + Number(e.amount || 0), 0)
  const operatingExpenses = boutiqueExpenses + farmExpenses
  const operatingProfit = grossProfit - operatingExpenses

  // Cash flow — cash receipts vs cash payments
  const fCustomerPayments = (customerPayments || []).filter((p) =>
    withinRange(p.createdAt, from, to)
  )
  const fSupplierPayments = (supplierPayments || []).filter((p) =>
    withinRange(p.createdAt, from, to)
  )

  const boutiqueCash = fSales.reduce(
    (s, x) => s + Number(x.cash || 0) + Number(x.mobileMoney || 0),
    0
  )
  const farmCash = fFarmSales.reduce((s, x) => s + Number(x.total || 0), 0)
  const customerCash = fCustomerPayments.reduce((s, p) => s + Number(p.amount || 0), 0)
  const cashIn = boutiqueCash + farmCash + customerCash

  const expensesPaid = operatingExpenses
  const supplierCash = fSupplierPayments.reduce((s, p) => s + Number(p.amount || 0), 0)
  const cashOut = expensesPaid + supplierCash
  const netCashFlow = cashIn - cashOut

  // Balances (snapshot — not date-filtered)
  const receivables = (customers || []).reduce(
    (s, c) => s + Number(c.outstandingBalance || 0),
    0
  )
  const payables = (supplierPayables || []).reduce(
    (s, p) => s + Math.max(Number(p.amount || 0) - Number(p.paidAmount || 0), 0),
    0
  )

  return {
    fSales,
    fFarmSales,
    fExpenses,
    fCustomerPayments,
    fSupplierPayments,
    boutiqueRevenue,
    farmRevenue,
    totalRevenue,
    boutiqueCOGS,
    farmCOGS,
    totalCOGS,
    grossProfit,
    boutiqueExpenses,
    farmExpenses,
    operatingExpenses,
    operatingProfit,
    cashIn,
    cashOut,
    netCashFlow,
    receivables,
    payables,
    cashBreakdown: {
      boutiqueCash,
      farmCash,
      customerCash,
      expensesPaid,
      supplierCash,
    },
  }
}

export function buildMonthlySeries(sales, farmSales) {
  const map = new Map()
  const add = (dateStr, key, amount) => {
    if (!dateStr) return
    const monthKey = String(dateStr).slice(0, 7)
    if (!map.has(monthKey)) map.set(monthKey, { monthKey, boutique: 0, farm: 0 })
    map.get(monthKey)[key] += Number(amount || 0)
  }
  sales.forEach((s) => add(s.createdAt, "boutique", s.total))
  farmSales.forEach((s) => add(s.date, "farm", s.total))

  return Array.from(map.values())
    .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
    .map((x) => ({
      month: new Date(`${x.monthKey}-01`).toLocaleDateString("en-RW", {
        month: "short",
        year: "2-digit",
      }),
      boutique: x.boutique,
      farm: x.farm,
    }))
}