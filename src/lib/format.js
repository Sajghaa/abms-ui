export function formatRWF(value) {
  const num = Number(value) || 0
  return `RWF ${num.toLocaleString("en-RW")}`
}

export function formatCompactRWF(value) {
  const num = Number(value) || 0
  if (num >= 1_000_000) return `RWF ${(num / 1_000_000).toFixed(2)}M`
  if (num >= 1_000) return `RWF ${(num / 1_000).toFixed(1)}K`
  return `RWF ${num.toLocaleString("en-RW")}`
}

export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-RW", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}