import { test } from "node:test";
import assert from "node:assert/strict";
import { addTax, applyDiscount, lineTotal, subtotal } from "../src/totals.js";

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
