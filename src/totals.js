export function lineTotal(line) {
  if (line.quantity < 0 || line.unitPrice < 0) {
    throw new RangeError("Quantity and unit price must not be negative");
  }
  return round(line.quantity * line.unitPrice);
}

export function subtotal(lines) {
  return round(lines.reduce((sum, line) => sum + lineTotal(line), 0));
}

export function applyDiscount(amount, percent) {
  if (percent < 0 || percent > 100) {
    throw new RangeError("Discount must be between 0 and 100");
  }
  return round(amount * (1 - percent / 100));
}

export function addTax(amount, ratePercent) {
  return round(amount * (1 + ratePercent / 100));
}

function round(value) {
  return Math.round(value * 100) / 100;
}
