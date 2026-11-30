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

export function formatCurrency(amount, currency) {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    throw new TypeError(`Amount must be a finite number, got ${amount}`);
  }
  if (typeof currency !== "string" || currency.trim() === "") {
    throw new TypeError("Currency code must be a non-empty string");
  }
  // toPrecision strips binary noise so 1.005 rounds half-up to 1.01, not down to 1.00
  const cents = Math.round(Number((Math.abs(amount) * 100).toPrecision(15)));
  const sign = amount < 0 && cents !== 0 ? "-" : "";
  return `${currency} ${sign}${(cents / 100).toFixed(2)}`;
}

export function summary(lines, discountPercent, taxPercent, currency = "EUR") {
  if (!Array.isArray(lines)) {
    throw new TypeError("Lines must be an array");
  }
  requirePercentage("Discount percentage", discountPercent);
  requirePercentage("Tax percentage", taxPercent);
  lines.forEach((line, index) => {
    requireLineNumber(`Line ${index} quantity`, line?.quantity);
    requireLineNumber(`Line ${index} unitPrice`, line?.unitPrice);
  });

  const rawSubtotal = lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
  const rawDiscount = (rawSubtotal * discountPercent) / 100;
  const rawTax = ((rawSubtotal - rawDiscount) * taxPercent) / 100;
  const rawTotal = rawSubtotal - rawDiscount + rawTax;

  return {
    subtotal: formatCurrency(rawSubtotal, currency),
    discount: formatCurrency(rawDiscount, currency),
    tax: formatCurrency(rawTax, currency),
    total: formatCurrency(rawTotal, currency),
  };
}

function requirePercentage(label, value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${label} must be a finite number, got ${value}`);
  }
  if (value < 0) {
    throw new RangeError(`${label} must not be negative, got ${value}`);
  }
}

function requireLineNumber(label, value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${label} must be a finite number, got ${value}`);
  }
}
