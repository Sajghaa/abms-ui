// src/lib/mock-data.js

export const ownerKpis = {
  totalRevenue: 4820000,
  operatingProfit: 1340000,
  boutiqueRevenue: 3150000,
  farmRevenue: 1670000,
  customerReceivables: 420000,
  lowStockCount: 4,
}

export const employeeKpis = {
  todaySalesCount: 18,
  todaySalesTotal: 245000,
  customersWithDebt: 6,
  lowStockCount: 4,
}

export const monthlyRevenueData = [
  { month: "Jul", boutique: 380000, farm: 190000, expenses: 280000 },
  { month: "Aug", boutique: 420000, farm: 210000, expenses: 305000 },
  { month: "Sep", boutique: 395000, farm: 245000, expenses: 298000 },
  { month: "Oct", boutique: 460000, farm: 220000, expenses: 320000 },
  { month: "Nov", boutique: 420000, farm: 180000, expenses: 310000 },
  { month: "Dec", boutique: 510000, farm: 230000, expenses: 345000 },
]

export const eggProductionData = [
  { day: "Mon", produced: 180, transferred: 140, soldDirect: 20, damaged: 5 },
  { day: "Tue", produced: 195, transferred: 150, soldDirect: 25, damaged: 4 },
  { day: "Wed", produced: 170, transferred: 135, soldDirect: 15, damaged: 6 },
  { day: "Thu", produced: 210, transferred: 160, soldDirect: 30, damaged: 3 },
  { day: "Fri", produced: 205, transferred: 155, soldDirect: 22, damaged: 5 },
  { day: "Sat", produced: 190, transferred: 145, soldDirect: 18, damaged: 4 },
  { day: "Sun", produced: 175, transferred: 130, soldDirect: 20, damaged: 2 },
]

export const animalPopulation = {
  henGroups: [
    { id: "hg-1", name: "HG-001", hens: 320, status: "Laying" },
    { id: "hg-2", name: "HG-002", hens: 180, status: "Growing" },
  ],
  pigSummary: {
    total: 64,
    healthy: 52,
    sick: 4,
    pregnant: 5,
    underTreatment: 2,
    farrowingSoon: 2,
  },
}

export const alerts = [
  {
    id: "a1",
    type: "stock",
    severity: "warning",
    title: "Low stock: Maize bran (50kg)",
    detail: "Only 4 bags left — reorder threshold is 10.",
  },
  {
    id: "a2",
    type: "debt",
    severity: "warning",
    title: "Overdue customer credit",
    detail: "3 customers have balances over 30 days (RWF 185,000).",
  },
  {
    id: "a3",
    type: "livestock",
    severity: "info",
    title: "Upcoming farrowing reminder",
    detail: "PIG-014 and PIG-021 expected within 5 days.",
  },
]

export const recentTransactions = [
  {
    id: "t1",
    reference: "SALE-0042",
    type: "Boutique Sale",
    amount: 20000,
    payment: "Mixed (Cash + MoMo + Credit)",
    user: "Alice Uwase",
    date: "2026-12-22T08:40:00Z",
  },
  {
    id: "t2",
    reference: "TRF-0011",
    type: "Egg Transfer (Internal)",
    amount: 0,
    payment: "Internal — not revenue",
    user: "Alice Uwase",
    date: "2026-12-22T07:55:00Z",
  },
  {
    id: "t3",
    reference: "PUR-0020",
    type: "Feed Purchase",
    amount: 145000,
    payment: "Mobile Money",
    user: "Jean Bosco",
    date: "2026-12-21T16:10:00Z",
  },
]

export const employeeRecentSales = [
  {
    reference: "SALE-0042",
    total: 20000,
    cash: 10000,
    mobileMoney: 5000,
    credit: 5000,
    customer: "Mukamana Grace",
    date: "2026-12-22T08:40:00Z",
  },
  {
    reference: "SALE-0041",
    total: 14500,
    cash: 14500,
    mobileMoney: 0,
    credit: 0,
    customer: "Walk-in",
    date: "2026-12-22T08:10:00Z",
  },
]

// ---- Boutique seed data ----

export const seedProducts = [
  { id: "p1", name: "Maize Bran (50kg)", category: "Animal Feed", unit: "Bag", buyPrice: 14500, sellPrice: 18000, stock: 4, reorderLevel: 10, active: true },
  { id: "p2", name: "Layer Mash (50kg)", category: "Animal Feed", unit: "Bag", buyPrice: 16000, sellPrice: 19500, stock: 18, reorderLevel: 8, active: true },
  { id: "p3", name: "Pig Grower Feed (50kg)", category: "Animal Feed", unit: "Bag", buyPrice: 17500, sellPrice: 21000, stock: 12, reorderLevel: 6, active: true },
  { id: "p4", name: "Farm Eggs (Tray of 30)", category: "Eggs", unit: "Tray", buyPrice: 3200, sellPrice: 4500, stock: 140, reorderLevel: 30, active: true },
  { id: "p5", name: "Purchased Eggs (Tray of 30)", category: "Eggs", unit: "Tray", buyPrice: 3500, sellPrice: 4700, stock: 42, reorderLevel: 20, active: true },
  { id: "p6", name: "Sugar (1kg)", category: "Groceries", unit: "Piece", buyPrice: 1200, sellPrice: 1500, stock: 35, reorderLevel: 10, active: true },
  { id: "p7", name: "Cooking Oil (1L)", category: "Groceries", unit: "Piece", buyPrice: 2800, sellPrice: 3400, stock: 22, reorderLevel: 8, active: true },
  { id: "p8", name: "Salt (1kg)", category: "Groceries", unit: "Piece", buyPrice: 500, sellPrice: 700, stock: 3, reorderLevel: 10, active: true },
  { id: "p9", name: "Rice (5kg)", category: "Groceries", unit: "Bag", buyPrice: 6500, sellPrice: 7800, stock: 15, reorderLevel: 5, active: true },
  { id: "p10", name: "Beans (1kg)", category: "Groceries", unit: "Kg", buyPrice: 900, sellPrice: 1200, stock: 48, reorderLevel: 15, active: true },
]

export const seedCustomers = [
  { id: "c1", name: "Mukamana Grace", phone: "+250 788 123 456", outstandingBalance: 5000, totalCreditSales: 5000, createdAt: "2026-11-10T10:00:00Z" },
  { id: "c2", name: "Habimana Eric", phone: "+250 788 555 221", outstandingBalance: 18500, totalCreditSales: 28500, createdAt: "2026-10-22T14:30:00Z" },
  { id: "c3", name: "Uwimana Claudine", phone: "+250 788 778 990", outstandingBalance: 0, totalCreditSales: 12000, createdAt: "2026-09-05T09:15:00Z" },
  { id: "c4", name: "Nkurunziza Patrick", phone: "+250 789 001 122", outstandingBalance: 42000, totalCreditSales: 42000, createdAt: "2026-12-01T08:00:00Z" },
]

// SALE-0042 matches the SRS mixed-payment example exactly:
// 20,000 RWF = 10,000 cash + 5,000 mobile money + 5,000 credit
export const seedSales = [
  {
    id: "s1",
    reference: "SALE-0042",
    customerId: "c1",
    customerName: "Mukamana Grace",
    items: [
      { productId: "p4", name: "Farm Eggs (Tray of 30)", quantity: 2, unitPrice: 4500, subtotal: 9000 },
      { productId: "p7", name: "Cooking Oil (1L)", quantity: 2, unitPrice: 3400, subtotal: 6800 },
      { productId: "p6", name: "Sugar (1kg)", quantity: 2, unitPrice: 1500, subtotal: 3000 },
      { productId: "p10", name: "Beans (1kg)", quantity: 1, unitPrice: 1200, subtotal: 1200 },
    ],
    total: 20000,
    cash: 10000,
    mobileMoney: 5000,
    credit: 5000,
    recordedBy: "Alice Uwase",
    createdAt: "2026-12-22T08:40:00Z",
  },
  {
    id: "s2",
    reference: "SALE-0041",
    customerId: null,
    customerName: "Walk-in",
    items: [
      { productId: "p4", name: "Farm Eggs (Tray of 30)", quantity: 1, unitPrice: 4500, subtotal: 4500 },
      { productId: "p9", name: "Rice (5kg)", quantity: 1, unitPrice: 7800, subtotal: 7800 },
      { productId: "p6", name: "Sugar (1kg)", quantity: 1, unitPrice: 1500, subtotal: 1500 },
      { productId: "p8", name: "Salt (1kg)", quantity: 1, unitPrice: 700, subtotal: 700 },
    ],
    total: 14500,
    cash: 14500,
    mobileMoney: 0,
    credit: 0,
    recordedBy: "Alice Uwase",
    createdAt: "2026-12-22T08:10:00Z",
  },
  {
    id: "s3",
    reference: "SALE-0040",
    customerId: "c3",
    customerName: "Uwimana Claudine",
    items: [
      { productId: "p9", name: "Rice (5kg)", quantity: 1, unitPrice: 7800, subtotal: 7800 },
      { productId: "p6", name: "Sugar (1kg)", quantity: 2, unitPrice: 1500, subtotal: 3000 },
      { productId: "p10", name: "Beans (1kg)", quantity: 1, unitPrice: 1200, subtotal: 1200 },
    ],
    total: 12000,
    cash: 0,
    mobileMoney: 12000,
    credit: 0,
    recordedBy: "Alice Uwase",
    createdAt: "2026-12-21T17:30:00Z",
  },
  {
    id: "s4",
    reference: "SALE-0039",
    customerId: "c2",
    customerName: "Habimana Eric",
    items: [
      { productId: "p4", name: "Farm Eggs (Tray of 30)", quantity: 2, unitPrice: 4500, subtotal: 9000 },
      { productId: "p9", name: "Rice (5kg)", quantity: 1, unitPrice: 7800, subtotal: 7800 },
      { productId: "p10", name: "Beans (1kg)", quantity: 1, unitPrice: 1200, subtotal: 1200 },
    ],
    total: 18000,
    cash: 10000,
    mobileMoney: 0,
    credit: 8000,
    recordedBy: "Jean Bosco",
    createdAt: "2026-12-21T15:20:00Z",
  },
]

export const seedStockMovements = [
  { id: "m1", productId: "p4", productName: "Farm Eggs (Tray of 30)", type: "sale", quantity: -2, reason: "Sale SALE-0042", reference: "SALE-0042", recordedBy: "Alice Uwase", createdAt: "2026-12-22T08:40:00Z" },
  { id: "m2", productId: "p7", productName: "Cooking Oil (1L)", type: "sale", quantity: -2, reason: "Sale SALE-0042", reference: "SALE-0042", recordedBy: "Alice Uwase", createdAt: "2026-12-22T08:40:00Z" },
  { id: "m3", productId: "p6", productName: "Sugar (1kg)", type: "sale", quantity: -2, reason: "Sale SALE-0042", reference: "SALE-0042", recordedBy: "Alice Uwase", createdAt: "2026-12-22T08:40:00Z" },
  { id: "m4", productId: "p10", productName: "Beans (1kg)", type: "sale", quantity: -1, reason: "Sale SALE-0042", reference: "SALE-0042", recordedBy: "Alice Uwase", createdAt: "2026-12-22T08:40:00Z" },
  { id: "m5", productId: "p4", productName: "Farm Eggs (Tray of 30)", type: "sale", quantity: -2, reason: "Sale SALE-0039", reference: "SALE-0039", recordedBy: "Jean Bosco", createdAt: "2026-12-21T15:20:00Z" },
  { id: "m6", productId: "p2", productName: "Layer Mash (50kg)", type: "purchase", quantity: 10, reason: "Purchase PUR-0020 from supplier", reference: "PUR-0020", recordedBy: "Jean Bosco", createdAt: "2026-12-21T16:10:00Z" },
  { id: "m7", productId: "p8", productName: "Salt (1kg)", type: "adjustment-out", quantity: -3, reason: "Damaged stock", reference: null, recordedBy: "Jean Bosco", createdAt: "2026-12-20T11:20:00Z" },
]

// ---- Farm seed data ----

export const seedHenGroups = [
  {
    id: "hg-1",
    reference: "HG-001",
    name: "Main Laying Flock",
    initialQuantity: 340,
    currentQuantity: 320,
    status: "Laying",
    additions: [
      { id: "ha-1", date: "2026-10-12", quantity: 40, note: "New pullets acquired" },
    ],
    deaths: [
      { id: "hd-1", date: "2026-12-15", quantity: 2, cause: "Heat stress" },
    ],
    createdAt: "2026-08-01T08:00:00Z",
  },
  {
    id: "hg-2",
    reference: "HG-002",
    name: "Growing Pullets",
    initialQuantity: 180,
    currentQuantity: 180,
    status: "Growing",
    additions: [],
    deaths: [],
    createdAt: "2026-11-05T09:30:00Z",
  },
]

export const seedPigGroups = [
  {
    id: "pg-1",
    reference: "PG-001",
    name: "Breeding Sows",
    description: "Active sows and gilts",
    createdAt: "2026-06-10T08:00:00Z",
  },
  {
    id: "pg-2",
    reference: "PG-002",
    name: "Growers Pen A",
    description: "Weaners and growers for market",
    createdAt: "2026-09-18T08:00:00Z",
  },
]

export const seedPigs = [
  {
    id: "pig-1",
    tag: "PIG-014",
    name: "Bella",
    groupId: "pg-1",
    breed: "Large White",
    sex: "FEMALE",
    dob: "2025-09-10",
    source: "Bred on farm",
    purchaseCost: 0,
    status: "Pregnant",
    statusHistory: [
      { id: "ps-1", from: "Healthy", to: "Pregnant", date: "2026-11-28", note: "Confirmed by vet" },
    ],
    weightLogs: [{ date: "2026-11-01", weightKg: 165 }],
    createdAt: "2025-09-10T08:00:00Z",
  },
  {
    id: "pig-2",
    tag: "PIG-021",
    name: "Mama Gold",
    groupId: "pg-1",
    breed: "Landrace",
    sex: "FEMALE",
    dob: "2025-06-15",
    source: "Purchased",
    purchaseCost: 85000,
    status: "Pregnant",
    statusHistory: [],
    weightLogs: [{ date: "2026-11-10", weightKg: 180 }],
    createdAt: "2025-07-01T08:00:00Z",
  },
  {
    id: "pig-3",
    tag: "PIG-033",
    name: "Bruno",
    groupId: "pg-1",
    breed: "Duroc",
    sex: "MALE",
    dob: "2025-08-01",
    source: "Purchased",
    purchaseCost: 95000,
    status: "Healthy",
    statusHistory: [],
    weightLogs: [{ date: "2026-11-15", weightKg: 210 }],
    createdAt: "2025-08-10T08:00:00Z",
  },
  {
    id: "pig-4",
    tag: "PIG-045",
    name: "",
    groupId: "pg-2",
    breed: "Crossbreed",
    sex: "MALE",
    dob: "2026-09-20",
    source: "Born on farm",
    purchaseCost: 0,
    status: "Sick",
    statusHistory: [
      { id: "ps-2", from: "Healthy", to: "Sick", date: "2026-12-19", note: "Reduced appetite" },
    ],
    weightLogs: [],
    createdAt: "2026-09-20T08:00:00Z",
  },
]

export const seedHealthRecords = [
  {
    id: "hr-1",
    pigId: "pig-4",
    pigTag: "PIG-045",
    date: "2026-12-19",
    symptoms: "Reduced appetite, mild fever, lethargy",
    notes: "Isolated from group for observation.",
    treatment: "Antibiotic injection (Oxytetracycline)",
    medication: "Oxytetracycline 10ml",
    treatmentDate: "2026-12-19",
    recoveryStatus: "Under treatment",
    vetVisitCost: 15000,
    recordedBy: "Jean Bosco",
    createdAt: "2026-12-19T10:00:00Z",
  },
  {
    id: "hr-2",
    pigId: "pig-1",
    pigTag: "PIG-014",
    date: "2026-12-05",
    symptoms: "Routine checkup",
    notes: "Healthy, pregnancy progressing well.",
    treatment: "Deworming",
    medication: "Ivermectin",
    treatmentDate: "2026-12-05",
    recoveryStatus: "Recovered",
    vetVisitCost: 5000,
    recordedBy: "Jean Bosco",
    createdAt: "2026-12-05T09:00:00Z",
  },
]

export const seedPregnancies = [
  {
    id: "pr-1",
    pigId: "pig-1",
    pigTag: "PIG-014",
    breedingDate: "2026-11-02",
    confirmationDate: "2026-11-28",
    expectedFarrowingDate: "2026-12-27",
    status: "Pregnant",
    notes: "Second parity",
  },
  {
    id: "pr-2",
    pigId: "pig-2",
    pigTag: "PIG-021",
    breedingDate: "2026-11-10",
    confirmationDate: "2026-12-05",
    expectedFarrowingDate: "2027-01-04",
    status: "Pregnant",
    notes: "Observed nesting behavior",
  },
]

export const seedFarrowings = [
  {
    id: "fr-1",
    pigId: "pig-1",
    pigTag: "PIG-014",
    farrowingDate: "2026-07-14",
    born: 11,
    surviving: 10,
    stillborn: 1,
    notes: "Healthy litter, all suckling well",
    createdAt: "2026-07-14T06:30:00Z",
  },
]


export const seedEggBatches = [
  {
    id: "egg-1",
    reference: "EGG-2026-1222-HG001",
    source: "FARM",
    henGroupId: "hg-1",
    henGroupReference: "HG-001",
    date: "2026-12-22",
    quantity: 10,
    unit: "Tray",
    costPerTray: 3200,
    recordedBy: "Jean Bosco",
    createdAt: "2026-12-22T07:30:00Z",
    distributions: [
      { id: "d1", type: "transfer", quantity: 7, date: "2026-12-22", reference: "TRF-0011", recordedBy: "Alice Uwase" },
      { id: "d2", type: "farm_sale", quantity: 1, date: "2026-12-22", reference: "FSALE-0003", amount: 4500, recordedBy: "Jean Bosco" },
      { id: "d3", type: "damaged", quantity: 0.5, date: "2026-12-22", note: "Broken during handling", recordedBy: "Jean Bosco" },
    ],
  },
  {
    id: "egg-2",
    reference: "EGG-2026-1221-HG001",
    source: "FARM",
    henGroupId: "hg-1",
    henGroupReference: "HG-001",
    date: "2026-12-21",
    quantity: 9,
    unit: "Tray",
    costPerTray: 3200,
    recordedBy: "Jean Bosco",
    createdAt: "2026-12-21T07:30:00Z",
    distributions: [
      { id: "d4", type: "transfer", quantity: 9, date: "2026-12-21", reference: "TRF-0010", recordedBy: "Alice Uwase" },
    ],
  },
  {
    id: "egg-3",
    reference: "EGG-PUR-20261220-001",
    source: "PURCHASED",
    supplierName: "Kigali Poultry Supply",
    date: "2026-12-20",
    quantity: 40,
    unit: "Tray",
    costPerTray: 3500,
    totalCost: 140000,
    recordedBy: "Jean Bosco",
    createdAt: "2026-12-20T10:00:00Z",
    distributions: [],
  },
]

export const seedTransfers = [
  {
    id: "trf-1",
    reference: "TRF-0011",
    direction: "farm_to_boutique",
    productType: "eggs",
    productName: "Farm Eggs (Tray of 30)",
    eggBatchId: "egg-1",
    eggBatchReference: "EGG-2026-1222-HG001",
    quantity: 7,
    unit: "Tray",
    sourceLocation: "Farm",
    destinationLocation: "Boutique",
    date: "2026-12-22",
    isInternal: true,
    affectsRevenue: false,
    notes: "Daily egg transfer",
    recordedBy: "Alice Uwase",
    createdAt: "2026-12-22T08:00:00Z",
  },
  {
    id: "trf-2",
    reference: "TRF-0010",
    direction: "farm_to_boutique",
    productType: "eggs",
    productName: "Farm Eggs (Tray of 30)",
    eggBatchId: "egg-2",
    eggBatchReference: "EGG-2026-1221-HG001",
    quantity: 9,
    unit: "Tray",
    sourceLocation: "Farm",
    destinationLocation: "Boutique",
    date: "2026-12-21",
    isInternal: true,
    affectsRevenue: false,
    notes: "Daily egg transfer",
    recordedBy: "Alice Uwase",
    createdAt: "2026-12-21T08:00:00Z",
  },
]

export const seedFarmFeed = [
  { id: "ff-1", name: "Layer Mash", unit: "Bag", quantity: 12, avgCostPerUnit: 16000, reorderLevel: 5 },
  { id: "ff-2", name: "Pig Grower Feed", unit: "Bag", quantity: 8, avgCostPerUnit: 17500, reorderLevel: 4 },
  { id: "ff-3", name: "Maize Bran", unit: "Bag", quantity: 6, avgCostPerUnit: 14500, reorderLevel: 3 },
]

export const seedFeedConsumption = [
  {
    id: "fc-1",
    feedId: "ff-1",
    feedName: "Layer Mash",
    date: "2026-12-22",
    quantity: 2,
    unit: "Bag",
    targetType: "hen_group",
    targetId: "hg-1",
    targetName: "HG-001 · Main Laying Flock",
    costPerUnit: 16000,
    totalCost: 32000,
    recordedBy: "Jean Bosco",
    createdAt: "2026-12-22T07:00:00Z",
  },
  {
    id: "fc-2",
    feedId: "ff-2",
    feedName: "Pig Grower Feed",
    date: "2026-12-22",
    quantity: 1,
    unit: "Bag",
    targetType: "pig_group",
    targetId: "pg-1",
    targetName: "PG-001 · Breeding Sows",
    costPerUnit: 17500,
    totalCost: 17500,
    recordedBy: "Jean Bosco",
    createdAt: "2026-12-22T07:15:00Z",
  },
]

export const seedFarmSales = [
  {
    id: "fs-1",
    reference: "FSALE-0003",
    eggBatchId: "egg-1",
    eggBatchReference: "EGG-2026-1222-HG001",
    productName: "Farm Eggs (Tray of 30)",
    quantity: 1,
    unitPrice: 4500,
    total: 4500,
    customerName: "Walk-in",
    paymentMethod: "cash",
    date: "2026-12-22",
    recordedBy: "Jean Bosco",
    createdAt: "2026-12-22T11:00:00Z",
  },
]


export const seedUsers = [
  {
    id: "owner-1",
    name: "Jean Bosco",
    email: "owner@abms.rw",
    role: "OWNER",
    active: true,
    createdAt: "2026-08-01T08:00:00Z",
  },
  {
    id: "employee-1",
    name: "Alice Uwase",
    email: "employee@abms.rw",
    role: "BOUTIQUE_EMPLOYEE",
    active: true,
    createdAt: "2026-09-10T08:30:00Z",
  },
]

export const seedAuditLogs = [
  {
    id: "aud-1",
    timestamp: "2026-12-22T08:40:00Z",
    user: "Alice Uwase",
    role: "BOUTIQUE_EMPLOYEE",
    action: "SALE_CREATED",
    entity: "Sale SALE-0042",
    detail: "Mixed payment: 10,000 cash + 5,000 MoMo + 5,000 credit",
  },
  {
    id: "aud-2",
    timestamp: "2026-12-22T08:00:00Z",
    user: "Alice Uwase",
    role: "BOUTIQUE_EMPLOYEE",
    action: "TRANSFER_CREATED",
    entity: "Transfer TRF-0011",
    detail: "7 trays farm eggs transferred to boutique (internal, not revenue)",
  },
  {
    id: "aud-3",
    timestamp: "2026-12-19T10:00:00Z",
    user: "Jean Bosco",
    role: "OWNER",
    action: "HEALTH_RECORD_ADDED",
    entity: "PIG-045",
    detail: "Symptoms: reduced appetite, mild fever",
  },
  {
    id: "aud-4",
    timestamp: "2026-12-20T11:20:00Z",
    user: "Jean Bosco",
    role: "OWNER",
    action: "STOCK_ADJUSTED",
    entity: "Salt (1kg)",
    detail: "-3 units: Damaged stock",
  },
  {
    id: "aud-5",
    timestamp: "2026-12-18T14:00:00Z",
    user: "Alice Uwase",
    role: "BOUTIQUE_EMPLOYEE",
    action: "EXPENSE_RECORDED",
    entity: "Boutique Expenses",
    detail: "Packaging — RWF 8,500",
  },
]

export const seedSuppliers = [
  {
    id: "sup-1",
    name: "Kigali Poultry Supply",
    contactPerson: "Emmanuel N.",
    phone: "+250 788 111 222",
    email: "sales@kigalipoultry.rw",
    category: "Eggs & Poultry",
    address: "Nyabugogo, Kigali",
    createdAt: "2026-08-15T09:00:00Z",
  },
  {
    id: "sup-2",
    name: "Rwanda Feed Mills",
    contactPerson: "Claire M.",
    phone: "+250 788 333 444",
    email: "orders@rwandafeed.rw",
    category: "Animal Feed",
    address: "Masaka, Kigali",
    createdAt: "2026-07-20T09:00:00Z",
  },
  {
    id: "sup-3",
    name: "AgroVet Distributors",
    contactPerson: "Dr. Eric K.",
    phone: "+250 788 555 666",
    email: "vet@agrovet.rw",
    category: "Veterinary Supplies",
    address: "Kimironko, Kigali",
    createdAt: "2026-10-01T09:00:00Z",
  },
]

export const seedPurchases = [
  {
    id: "pur-1",
    reference: "PUR-0020",
    supplierId: "sup-2",
    supplierName: "Rwanda Feed Mills",
    date: "2026-12-21",
    items: [
      {
        productId: "p2",
        name: "Layer Mash (50kg)",
        quantity: 10,
        unitPrice: 16000,
        subtotal: 160000,
      },
    ],
    total: 160000,
    paidAmount: 60000,
    balance: 100000,
    paymentMethod: "mobile_money",
    status: "Partially Paid",
    notes: "December feed restock",
    recordedBy: "Jean Bosco",
    createdAt: "2026-12-21T16:10:00Z",
  },
  {
    id: "pur-2",
    reference: "PUR-0019",
    supplierId: "sup-1",
    supplierName: "Kigali Poultry Supply",
    date: "2026-12-20",
    items: [
      {
        productId: "p5",
        name: "Purchased Eggs (Tray of 30)",
        quantity: 40,
        unitPrice: 3500,
        subtotal: 140000,
      },
    ],
    total: 140000,
    paidAmount: 0,
    balance: 140000,
    paymentMethod: "credit",
    status: "Unpaid",
    notes: "Egg batch EGG-PUR-20261220-001",
    recordedBy: "Jean Bosco",
    createdAt: "2026-12-20T10:05:00Z",
  },
  {
    id: "pur-3",
    reference: "PUR-0018",
    supplierId: "sup-2",
    supplierName: "Rwanda Feed Mills",
    date: "2026-12-12",
    items: [
      {
        productId: "p2",
        name: "Layer Mash (50kg)",
        quantity: 8,
        unitPrice: 16000,
        subtotal: 128000,
      },
    ],
    total: 128000,
    paidAmount: 128000,
    balance: 0,
    paymentMethod: "cash",
    status: "Paid",
    notes: "",
    recordedBy: "Jean Bosco",
    createdAt: "2026-12-12T14:00:00Z",
  },
]