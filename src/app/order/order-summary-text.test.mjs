import assert from "node:assert/strict";
import test from "node:test";
import { formatWallClock, summaryToText } from "./order-summary-text.ts";

const styleLabels = { pop: "Cake Pop" };

const emptySummary = {
  customerInfo: {
    fullName: "Alex Baker",
    email: "alex@example.com",
    phone: "555-555-0100",
    eventDate: null,
    pickupDate: null,
    paymentMethod: null,
  },
  customOrder: {
    eventType: null,
    eventThemeDetails: null,
    cakeBallStyle: null,
    flavors: {},
  },
  danceRecital: { danceStudio: null, boxes: {} },
  addOns: {},
  totals: {
    totalCakePops: 0,
    totalBoxes: 0,
    totalAddOnPieces: 0,
    grandTotalPieces: 0,
  },
};

test("formats populated order sections using customer-facing labels", () => {
  const summary = {
    ...emptySummary,
    customerInfo: {
      ...emptySummary.customerInfo,
      pickupDate: "2026-12-20T10:30",
    },
    customOrder: {
      eventType: "Birthday",
      eventThemeDetails: "Blue and gold",
      cakeBallStyle: "pop",
      flavors: {
        vanilla: { name: "Very Vanilla", dozens: 2, cakePops: 24 },
      },
    },
    danceRecital: {
      danceStudio: "Beth's Dance Studio",
      boxes: {
        chocolate: {
          name: "Death By Chocolate",
          boxes: 1,
          pieces: 4,
        },
      },
    },
    halloween: { sets: 2, pieces: 16 },
    christmas: { partyBoxes: 1, cakePopsSets: 0, nutcrackerBoxes: 0 },
    addOns: {
      "Custom Chocolate Bars": {
        name: "Custom Chocolate Bars",
        quantity: 2,
        unit: "Single",
        pieces: 2,
      },
    },
    totals: {
      ...emptySummary.totals,
      grandTotalPieces: 46,
    },
  };

  assert.equal(
    summaryToText(summary, styleLabels),
    [
      "Pickup",
      "  - Pickup Date: Sun, Dec 20, 10:30 AM",
      "",
      "Custom Order Details",
      "  - Event Type: Birthday",
      "  - Event Theme Details: Blue and gold",
      "  - Style: Cake Pop",
      "",
      "Cake Pops",
      "  - Very Vanilla: 2 dozen (= 24 cake pops)",
      "",
      "Dancer Boxes for Recitals",
      "  - Dance Studio: Beth's Dance Studio",
      "  - Death By Chocolate: 1 box (= 4 pieces)",
      "",
      "Halloween Sets",
      "  - 2 sets (= 16 pieces)",
      "",
      "Christmas Offerings",
      "  - Party Boxes: 1",
      "",
      "Add-Ons",
      "  - Custom Chocolate Bars: 2 pieces (= 2 pieces)",
      "",
      "Grand Total Pieces: 46",
    ].join("\n"),
  );
});

test("formats Chicago wall-clock time without using the runtime timezone", () => {
  assert.equal(formatWallClock("2026-12-20T10:30"), "Sun, Dec 20, 10:30 AM");
  assert.equal(formatWallClock("2026-07-15T10:30"), "Wed, Jul 15, 10:30 AM");
});

test("preserves an invalid pickup value rather than silently dropping it", () => {
  assert.equal(formatWallClock("not-a-date"), "not-a-date");
});

test("omits empty sections but includes the total", () => {
  assert.equal(
    summaryToText(emptySummary, styleLabels),
    "Grand Total Pieces: 0",
  );
});
