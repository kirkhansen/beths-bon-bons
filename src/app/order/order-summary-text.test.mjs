import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import {
  buildOrderSummaryContent,
  formatWallClock,
} from "./order-summary-text.ts";

const styleLabels = { pop: "Cake Pop" };
const scriptContext = {};
const appScript = readFileSync(
  new URL("../../../beths-bon-bons-google-app-script.js", import.meta.url),
  "utf8",
);
runInNewContext(
  `${appScript}
this.testRenderOrderSummaryHtml = renderOrderSummaryHtml;
this.testRenderOrderSummaryText = renderOrderSummaryText;`,
  scriptContext,
);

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
      totalCakePops: 24,
      totalBoxes: 1,
      totalAddOnPieces: 8,
      totalTeacherAppreciationPieces: 6,
      totalMothersDayPieces: 9,
      grandTotalPieces: 160,
    },
  };

  assert.equal(
    scriptContext.testRenderOrderSummaryText(
      JSON.stringify(buildOrderSummaryContent(summary, styleLabels)),
    ),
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
      "  - Halloween Sets (8 pcs each): 2 sets (= 16 pieces)",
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
      "Order Totals",
      "  - Custom Cake Pops: 24 pieces",
      "  - Dance Recital Boxes: 1 box",
      "  - Add-On Items: 8 pieces",
      "  - Teacher Appreciation: 6 pieces",
      "  - Mother's Day: 9 pieces",
      "",
      "Grand Total Pieces: 160",
    ].join("\n"),
  );
});

test("formats Chicago wall-clock time without using the runtime timezone", () => {
  assert.equal(formatWallClock("2026-12-20T10:30"), "Sun, Dec 20, 10:30 AM");
  assert.equal(formatWallClock("2026-07-15T10:30"), "Wed, Jul 15, 10:30 AM");
});

test("renders shared summary content as escaped, styled email HTML", () => {
  const summary = {
    ...emptySummary,
    addOns: {
      "<script>alert(1)</script>": {
        name: "<script>alert(1)</script>",
        quantity: 1,
        unit: "Single",
        pieces: 1,
      },
    },
    totals: {
      ...emptySummary.totals,
      totalCakePops: 2,
      grandTotalPieces: 3,
    },
  };
  const summaryContent = buildOrderSummaryContent(summary, styleLabels);
  const html = scriptContext.testRenderOrderSummaryHtml(
    JSON.stringify(summaryContent),
  );

  assert.match(html, /<h2[^>]*>Order Summary<\/h2>/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /Custom Cake Pops:<\/strong> 2 pieces/);
  assert.match(html, /Grand Total Pieces: 3/);
});

test("generates the plain-text email alternative from the shared summary JSON", () => {
  const content = buildOrderSummaryContent(
    {
      ...emptySummary,
      addOns: {
        "Coffee Flight": {
          name: "Coffee Flight",
          quantity: 2,
          unit: "3 Bars",
          pieces: 6,
        },
      },
      totals: { ...emptySummary.totals, grandTotalPieces: 6 },
    },
    styleLabels,
  );
  const text = scriptContext.testRenderOrderSummaryText(JSON.stringify(content));

  assert.equal(
    text,
    [
      "Add-Ons",
      "  - Coffee Flight: 2 flights (3 bars each) (= 6 pieces)",
      "",
      "Grand Total Pieces: 6",
    ].join("\n"),
  );
});

test("preserves an invalid pickup value rather than silently dropping it", () => {
  assert.equal(formatWallClock("not-a-date"), "not-a-date");
});

test("omits empty sections but includes the total", () => {
  assert.equal(
    scriptContext.testRenderOrderSummaryText(
      JSON.stringify(buildOrderSummaryContent(emptySummary, styleLabels)),
    ),
    "Grand Total Pieces: 0",
  );
});
