// Wave 8E donation client model tests.
//   node --test src/features/donations/donation-model.test.mjs
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  amountError,
  confirmationCopy,
  formatMoney,
  isTrustedCheckoutUrl,
  minorToDecimal,
  nextPollDelay,
  parseAmountToMinor,
} from "./donation-model.ts";

describe("amount handling (integer minor units)", () => {
  it("parses plain decimal input exactly and rejects everything else", () => {
    assert.equal(parseAmountToMinor("25"), 2500);
    assert.equal(parseAmountToMinor(" 25.5 "), 2550);
    assert.equal(parseAmountToMinor("0.01"), 1);
    for (const bad of ["", "-5", "1e3", "25.555", "1,000", "$25", "abc"])
      assert.equal(parseAmountToMinor(bad), null, bad);
  });

  it("enforces the $1.00-$10,000.00 range with clear messages", () => {
    assert.equal(amountError("1"), null);
    assert.equal(amountError("10000.00"), null);
    assert.match(amountError("0.99"), /minimum/);
    assert.match(amountError("10000.01"), /maximum/);
    assert.match(amountError(""), /Enter an amount/);
    assert.match(amountError("12.345"), /two decimal places/);
  });

  it("formats for the API and for people", () => {
    assert.equal(minorToDecimal(2550), "25.50");
    assert.equal(formatMoney("1234.50", "USD"), "$1,234.50");
    assert.equal(formatMoney("10.00", "GBP"), "10.00 GBP");
  });
});

describe("checkout redirect", () => {
  it("only trusts https Stripe-hosted Checkout", () => {
    assert.equal(isTrustedCheckoutUrl("https://checkout.stripe.com/c/pay/cs_test_1"), true);
    for (const bad of [
      null,
      "",
      "http://checkout.stripe.com/c/pay/x",
      "https://checkout.stripe.com.evil.test/x",
      "https://evil.test/?checkout.stripe.com",
      "javascript:alert(1)",
    ])
      assert.equal(isTrustedCheckoutUrl(bad), false, String(bad));
  });
});

describe("confirmation states (server status decides; the return URL never does)", () => {
  it("maps each server status", () => {
    assert.equal(confirmationCopy("CONFIRMED", false).state, "confirmed");
    assert.equal(confirmationCopy("FAILED", false).state, "failed");
    assert.equal(confirmationCopy("CANCELLED", false).state, "cancelled");
    assert.equal(confirmationCopy(null, false).state, "unavailable");
  });

  it("polls only while pending, and a cancel return never claims success or cancellation", () => {
    assert.equal(confirmationCopy("PENDING", false).poll, true);
    const back = confirmationCopy("PENDING", true);
    assert.equal(back.state, "cancelled-return");
    assert.equal(back.poll, false);
    assert.doesNotMatch(back.title, /thank|confirmed/i);
    // Even after a cancel return, a server CONFIRMED wins.
    assert.equal(confirmationCopy("CONFIRMED", true).state, "confirmed");
  });

  it("backs off and eventually stops polling", () => {
    assert.equal(nextPollDelay(0), 2000);
    assert.ok(nextPollDelay(5) > nextPollDelay(0));
    assert.equal(nextPollDelay(50), null);
  });
});
