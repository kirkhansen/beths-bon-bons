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
    christmas: { partyBoxes: 1, cakePopsSets: 2, nutcrackerBoxes: 1 },
    valentines: { chocolateBouquets: 1, cakePopsSets: 2 },
    easter: { samplers: 1, pieces: 12 },
    teacherAppreciation: { chocolates: 2, cakeBallBoxes: 1 },
    mothersDay: { coffeeChocolates: 1, cakeBallBoxes: 2 },
    addOns: {
      "Custom Chocolate Bars": {
        name: "Custom Chocolate Bars",
        quantity: 2,
        unit: "Single",
        pieces: 2,
      },
      "Coffee Flight": {
        name: "Coffee Flight",
        quantity: 2,
        unit: "3 Bars",
        pieces: 6,
      },
    },
    totals: {
      ...emptySummary.totals,
      grandTotalPieces: 160,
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
      "  - Party Boxes: 1 (= 36 pieces)",
      "  - Cake Pops Sets (12 pcs each): 2 (= 24 pieces)",
      "  - Nutcracker Boxes (3 pops plus peppermint): 1 (= 3 pieces)",
      "",
      "Valentine's Offerings",
      "  - Chocolate Bouquets (3 pops + 3 marshmallows): 1 (= 6 pieces)",
      "  - Cake Pops Sets (6 pcs each): 2 (= 12 pieces)",
      "",
      "Easter Cake Pops",
      "  - Easter Cake Pops: 1 (= 12 pieces)",
      "",
      "Teacher Appreciation Treats",
      "  - Chocolates (4 oz each): 2 (= 2 pieces)",
      "  - Cake Ball Boxes (2 chocolate, 2 vanilla): 1 (= 4 pieces)",
      "",
      "Mother's Day Treats",
      "  - Coffee Chocolates (4 oz each): 1 (= 1 piece)",
      "  - Cake Ball Boxes (4 balls each): 2 (= 8 pieces)",
      "",
      "Add-Ons",
      "  - Custom Chocolate Bars: 2 pieces (= 2 pieces)",
      "  - Coffee Flight: 2 flights (3 bars each) (= 6 pieces)",
      "",
      "Grand Total Pieces: 160",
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
