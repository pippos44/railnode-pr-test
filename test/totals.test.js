import { test } from "node:test";
import assert from "node:assert/strict";
import { addTax, applyDiscount, formatCurrency, lineTotal, subtotal, summary } from "../src/totals.js";

test("line total multiplies quantity by unit price", () => {
  assert.equal(lineTotal({ quantity: 3, unitPrice: 2.5 }), 7.5);
});

test("negative quantities are rejected", () => {
  assert.throws(() => lineTotal({ quantity: -1, unitPrice: 2 }), RangeError);
});

test("subtotal sums all lines", () => {
  assert.equal(subtotal([{ quantity: 2, unitPrice: 10 }, { quantity: 1, unitPrice: 0.99 }]), 20.99);
});

test("discount and tax round to cents", () => {
  assert.equal(addTax(applyDiscount(100, 10), 20), 108);
});

test("formatCurrency prefixes the currency code and shows 2 decimals", () => {
  assert.equal(formatCurrency(12.5, "EUR"), "EUR 12.50");
});

test("formatCurrency pads whole numbers and zero to 2 decimals", () => {
  assert.equal(formatCurrency(3, "EUR"), "EUR 3.00");
  assert.equal(formatCurrency(0, "EUR"), "EUR 0.00");
});

test("formatCurrency rounds half-up despite floating point representation", () => {
  assert.equal(formatCurrency(1.005, "EUR"), "EUR 1.01");
  assert.equal(formatCurrency(2.675, "EUR"), "EUR 2.68");
  assert.equal(formatCurrency(1.004, "EUR"), "EUR 1.00");
});

test("formatCurrency keeps the sign on negative amounts", () => {
  assert.equal(formatCurrency(-5, "EUR"), "EUR -5.00");
});

test("formatCurrency does not show a negative zero", () => {
  assert.equal(formatCurrency(-0.001, "EUR"), "EUR 0.00");
});

test("formatCurrency rejects non-finite amounts", () => {
  for (const amount of [NaN, Infinity, -Infinity, "12", undefined]) {
    assert.throws(() => formatCurrency(amount, "EUR"), { name: "TypeError", message: /finite number/ });
  }
});

test("formatCurrency rejects a missing or empty currency code", () => {
  for (const currency of [undefined, null, "", "   "]) {
    assert.throws(() => formatCurrency(1, currency), { name: "TypeError", message: /Currency code/ });
  }
});

const SAMPLE_LINES = [
  { quantity: 2, unitPrice: 10 },
  { quantity: 1, unitPrice: 5 },
];

test("summary formats subtotal, discount, tax and total", () => {
  assert.deepEqual(summary(SAMPLE_LINES, 10, 20), {
    subtotal: "EUR 25.00",
    discount: "EUR 2.50",
    tax: "EUR 4.50",
    total: "EUR 27.00",
  });
});

test("summary applies tax to the discounted amount", () => {
  const result = summary([{ quantity: 1, unitPrice: 100 }], 50, 10);
  assert.equal(result.tax, "EUR 5.00");
  assert.equal(result.total, "EUR 55.00");
});

test("summary uses the given currency code", () => {
  assert.equal(summary(SAMPLE_LINES, 0, 0, "USD").total, "USD 25.00");
});

test("summary of no lines is all zero", () => {
  assert.deepEqual(summary([], 10, 20), {
    subtotal: "EUR 0.00",
    discount: "EUR 0.00",
    tax: "EUR 0.00",
    total: "EUR 0.00",
  });
});

test("summary handles 0% discount and 0% tax", () => {
  assert.deepEqual(summary(SAMPLE_LINES, 0, 0), {
    subtotal: "EUR 25.00",
    discount: "EUR 0.00",
    tax: "EUR 0.00",
    total: "EUR 25.00",
  });
});

test("summary rejects negative percentages", () => {
  assert.throws(() => summary(SAMPLE_LINES, -1, 20), { name: "RangeError", message: /Discount percentage/ });
  assert.throws(() => summary(SAMPLE_LINES, 10, -1), { name: "RangeError", message: /Tax percentage/ });
});

test("summary rejects non-numeric percentages", () => {
  for (const percent of ["10", NaN, undefined, null]) {
    assert.throws(() => summary(SAMPLE_LINES, percent, 20), { name: "TypeError", message: /Discount percentage/ });
    assert.throws(() => summary(SAMPLE_LINES, 10, percent), { name: "TypeError", message: /Tax percentage/ });
  }
});

test("summary rejects lines with a non-numeric quantity or unitPrice", () => {
  assert.throws(() => summary([{ quantity: "2", unitPrice: 10 }], 0, 0), {
    name: "TypeError",
    message: /Line 0 quantity/,
  });
  assert.throws(() => summary([{ quantity: 2, unitPrice: NaN }], 0, 0), {
    name: "TypeError",
    message: /Line 0 unitPrice/,
  });
  assert.throws(() => summary([{ quantity: 2 }], 0, 0), { name: "TypeError", message: /unitPrice/ });
});
