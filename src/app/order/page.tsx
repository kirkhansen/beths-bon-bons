"use client";

import React, { FormEvent, useState, useRef } from "react";
import Accordion from "react-bootstrap/Accordion";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Alert from "react-bootstrap/Alert";
import InputGroup from "react-bootstrap/InputGroup";
import FloatingLabel from "react-bootstrap/FloatingLabel";
import Spinner from "react-bootstrap/Spinner";
import Modal from "react-bootstrap/Modal";
import ListGroup from "react-bootstrap/ListGroup";
import PhoneInput from "react-phone-number-input/input";
import {
  addOns,
  email,
  defaultFormState,
  BaseFormState,
  CakeBallStyles,
  CakeFlavors,
  ORDER_FORM_URI,
  DanceRecitalBoxFlavors,
  SEASON_RANGES,
} from "../../constants";
import { AccordionEventKey } from "react-bootstrap/esm/AccordionContext";
import { isPossiblePhoneNumber } from "react-phone-number-input";
import {
  OrderSummary,
  SeasonalChristmas,
  SeasonalValentines,
  SeasonalEaster,
  SeasonalTeacherAppreciation,
  SeasonalMothersDay,
} from "./order_types";
import { summaryToText } from "./order-summary-text";

const OrderPage: React.FC = () => {
  const today = new Date().toISOString().split("T")[0]; // Get today's date in YYYY-MM-DD format
  // Current date/time values for seasonal controls
  const now = new Date();
  const currentMonth = now.getMonth(); // 0 = January
  const currentDate = now.getDate(); // 1-31

  // Helper: determine if a season is active given start and end in month/day form
  // start and end are objects like { month: 0, day: 1 } (Jan 1)
  const isSeasonActive = (
    start: { month: number; day: number },
    end: { month: number; day: number },
  ) => {
    const startValue = start.month * 100 + start.day; // e.g., Jan 15 => 0*100+15 = 15
    const endValue = end.month * 100 + end.day;
    const todayValue = currentMonth * 100 + currentDate;

    if (startValue <= endValue) {
      return todayValue >= startValue && todayValue <= endValue;
    }
    // season wraps year boundary (e.g., Nov -> Feb)
    return todayValue >= startValue || todayValue <= endValue;
  };

  // Define seasonal ranges (pulled from constants for central configuration)
  const showDanceRecital = isSeasonActive(
    SEASON_RANGES.danceRecital.start,
    SEASON_RANGES.danceRecital.end,
  );
  const showHalloween = isSeasonActive(
    SEASON_RANGES.halloween.start,
    SEASON_RANGES.halloween.end,
  );
  const showThanksgiving = isSeasonActive(
    SEASON_RANGES.thanksgiving.start,
    SEASON_RANGES.thanksgiving.end,
  );
  const showChristmas = isSeasonActive(
    SEASON_RANGES.christmas.start,
    SEASON_RANGES.christmas.end,
  );
  const showValentines = isSeasonActive(
    SEASON_RANGES.valentines.start,
    SEASON_RANGES.valentines.end,
  );
  const showEaster = isSeasonActive(
    SEASON_RANGES.easter.start,
    SEASON_RANGES.easter.end,
  );
  const showTeacherAppreciation = isSeasonActive(
    SEASON_RANGES.teacherAppreciation.start,
    SEASON_RANGES.teacherAppreciation.end,
  );
  const showMothersDay = isSeasonActive(
    SEASON_RANGES.mothersDay.start,
    SEASON_RANGES.mothersDay.end,
  );
  const [formState, setFormState] = useState<BaseFormState>(defaultFormState);
  const [validated, setValidated] = useState(false);
  const [responseMessage, setResponseMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [referralSourceSelection, setReferralSourceSelection] =
    useState<string>("");
  const [referralSourceOtherValue, setReferralSourceOtherValue] =
    useState<string>("");
  const [loading, setLoading] = useState(false);
  const [activeKey, setActiveKey] = useState<AccordionEventKey | null>(null);
  const inputRefs = useRef<
    Record<string, React.RefObject<HTMLInputElement | null>>
  >({});
  const [boxCounts, setBoxCounts] = useState<{ [key: string]: number }>({});
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pickupDate, setPickupDate] = useState<string>("");
  const [pickupTime, setPickupTime] = useState<string>("");
  const [orderSummary, setOrderSummary] = useState<OrderSummary | null>(null);
  const phoneInputRef = useRef<HTMLDivElement | null>(null);

  // Generate time options in 15-minute increments between 8:15 AM and 6:00 PM
  const generateTimeOptions = () => {
    const times: Array<{ value: string; display: string }> = [];
    for (let hours = 8; hours <= 18; hours++) {
      const startMinutes = hours === 8 ? 15 : 0; // Start at 8:15
      const endMinutes = hours === 18 ? 0 : 60; // End at 18:00
      for (let minutes = startMinutes; minutes < endMinutes; minutes += 15) {
        const value = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;

        // Convert to 12-hour AM/PM format for display
        const hour12 = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
        const ampm = hours >= 12 ? "PM" : "AM";
        const display = `${hour12}:${String(minutes).padStart(2, "0")} ${ampm}`;

        times.push({ value, display });
      }
    }
    return times;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormState({ ...formState, [name]: value });
    setBoxCounts((prev) => ({
      ...prev,
      [name]: parseInt(value || "0", 10),
    }));
  };

  const handleReferralSourceChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setReferralSourceSelection(e.target.value);
    if (e.target.value !== "Other") {
      setReferralSourceOtherValue("");
    }
  };

  // This is dumb, but the react-phone-number-input/input component expects a value to get sent to onChange, not the full form data event, so here we are.
  const handlePhoneChange = (value: string | undefined) => {
    const isValid = value ? isPossiblePhoneNumber(value, "US") : true;

    // Set custom validity on the actual input element
    if (phoneInputRef.current) {
      const inputElement = phoneInputRef.current.querySelector("input");
      if (inputElement) {
        inputElement.setCustomValidity(
          isValid ? "" : "Please enter a valid phone number",
        );
      }
    }
    setFormState({ ...formState, ["phone"]: value || "" });
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormState({ ...formState, [name]: checked });
  };

  const generateOrderSummary = (formData: FormData) => {
    const summary: OrderSummary = {
      customerInfo: {
        fullName: formData.get("fullName") as string | null,
        email: formData.get("email") as string | null,
        phone: formData.get("phone") as string | null,
        eventDate: formData.get("eventDate") as string | null,
        pickupDate: formData.get("pickupDate") as string | null,
        paymentMethod: formData.get("paymentMethod") as string | null,
      },
      customOrder: {
        eventType: null,
        eventThemeDetails: null,
        cakeBallStyle: null,
        flavors: {},
      },
      danceRecital: {
        danceStudio: formData.get("danceStudio") as string | null,
        boxes: {},
      },
      addOns: {},
      totals: {
        totalCakePops: 0,
        totalBoxes: 0,
        totalAddOnPieces: 0,
        totalHalloweenPieces: 0,
        totalChristmasPieces: 0,
        totalThanksgivingPieces: 0,
        totalTeacherAppreciationPieces: 0,
        totalMothersDayPieces: 0,
        grandTotalPieces: 0,
      },
    };

    // Custom order details
    if (activeKey === "0") {
      summary.customOrder = {
        eventType: formData.get("eventType") as string | null,
        eventThemeDetails: formData.get("eventThemeDetails") as string | null,
        cakeBallStyle: formData.get("cakeBallStyle") as string | null,
        flavors: {},
      };

      // Process cake flavors
      Object.entries(CakeFlavors).forEach(([key, value]) => {
        const dozens = parseFloat((formData.get(key) as string) || "0");
        if (dozens > 0) {
          const cakePops = dozens * 12;
          summary.customOrder.flavors[key] = {
            name: value,
            dozens: dozens,
            cakePops: cakePops,
          };
          summary.totals.totalCakePops += cakePops;
        }
      });
    }

    // Dance recital boxes
    Object.entries(DanceRecitalBoxFlavors).forEach(([key, value]) => {
      const boxes = parseInt((formData.get(key) as string) || "0");
      if (boxes > 0) {
        const pieces = boxes * 4; // each box = 3 cake pops + chocolate covered pretzels
        summary.danceRecital.boxes[key] = {
          name: value,
          boxes: boxes,
          pieces: pieces,
        };
        summary.totals.totalBoxes += boxes;
        summary.totals.totalDanceRecitalPieces =
          (summary.totals.totalDanceRecitalPieces || 0) + pieces;
      }
    });

    // Halloween sets (8 piece sets)
    const sets = parseInt((formData.get("halloweenSets") as string) || "0");
    if (sets > 0) {
      const pieces = sets * 8; // each Halloween set => 8 pieces
      summary.halloween = {
        sets: sets,
        pieces: pieces,
      };
      summary.totals.totalHalloweenPieces =
        (summary.totals.totalHalloweenPieces || 0) + pieces;
    }

    // Thanksgiving sampler dozens
    const dozens = parseInt(
      (formData.get("thanksgivingSamplers") as string) || "0",
    );
    if (dozens > 0) {
      const pieces = dozens * 12;
      summary.thanksgiving = {
        dozens: dozens,
        pieces: pieces,
      };
      summary.totals.totalThanksgivingPieces =
        (summary.totals.totalThanksgivingPieces || 0) + pieces;
    }

    // Christmas items
    const partyBoxes = parseInt(
      (formData.get("christmasPartyBox") as string) || "0",
    );
    const cakeSets = parseInt(
      (formData.get("christmasCakePopsSet") as string) || "0",
    );
    const nutBoxes = parseInt((formData.get("nutcrackerBox") as string) || "0");

    // Only create christmas object if at least one item is selected
    if (partyBoxes > 0 || cakeSets > 0 || nutBoxes > 0) {
      summary.christmas = {
        partyBoxes: partyBoxes,
        cakePopsSets: cakeSets,
        nutcrackerBoxes: nutBoxes,
        pieces: 0,
      } as SeasonalChristmas;

      const partyBoxesPieces = partyBoxes * 36;
      const cakeSetsPieces = cakeSets * 12;
      const nutBoxesPieces = nutBoxes * 3;

      summary.christmas.pieces =
        partyBoxesPieces + cakeSetsPieces + nutBoxesPieces;
      summary.totals.totalChristmasPieces = summary.christmas.pieces;
    }

    // Valentine's items
    const valentinesBouquets = parseInt(
      (formData.get("valentinesChocolateBouquet") as string) || "0",
    );
    const valentinesCakeSets = parseInt(
      (formData.get("valentinesCakePopsSet") as string) || "0",
    );

    // Only create valentines object if at least one item is selected
    if (valentinesBouquets > 0 || valentinesCakeSets > 0) {
      summary.valentines = {
        chocolateBouquets: valentinesBouquets,
        cakePopsSets: valentinesCakeSets,
        pieces: 0,
      } as SeasonalValentines;

      const bouquetPieces = valentinesBouquets * 6; // 3 cake pops + 3 marshmallows
      const cakeSetsPieces = valentinesCakeSets * 6; // 6 cake pops

      summary.valentines.pieces = bouquetPieces + cakeSetsPieces;
      summary.totals.totalValentinesPieces = summary.valentines.pieces;
    }

    // Easter items
    const easterSamplers = parseInt(
      (formData.get("easterSampler") as string) || "0",
    );

    // Only create easter object if at least one item is selected
    if (easterSamplers > 0) {
      summary.easter = {
        samplers: easterSamplers,
        pieces: 0,
      } as SeasonalEaster;

      const samplerPieces = easterSamplers * 12; // 3 of each flavor (lemon, red velvet, strawberry, very vanilla) = 12 pieces

      summary.easter.pieces = samplerPieces;
      summary.totals.totalEasterPieces = samplerPieces;
    }

    // Teacher Appreciation items
    const teacherAppreciationChocolates = parseInt(
      (formData.get("teacherAppreciation") as string) || "0",
    );
    const teacherAppreciationCakeBallBoxes = parseInt(
      (formData.get("teacherAppreciationCakeBallBox") as string) || "0",
    );

    // Only create teacherAppreciation object if at least one item is selected
    if (
      teacherAppreciationChocolates > 0 ||
      teacherAppreciationCakeBallBoxes > 0
    ) {
      summary.teacherAppreciation = {
        chocolates: teacherAppreciationChocolates,
        cakeBallBoxes: teacherAppreciationCakeBallBoxes,
        pieces: 0,
      } as SeasonalTeacherAppreciation;

      const chocolatesPieces = teacherAppreciationChocolates * 1; // 1 chocolate box
      const cakeBallBoxesPieces = teacherAppreciationCakeBallBoxes * 4; // 4 cake balls per box

      summary.teacherAppreciation.pieces =
        chocolatesPieces + cakeBallBoxesPieces;
      summary.totals.totalTeacherAppreciationPieces =
        summary.teacherAppreciation.pieces;
    }

    // Mother's Day items
    const mothersDayCoffeeChocolates = parseInt(
      (formData.get("mothersDayCoffeeChocolates") as string) || "0",
    );
    const mothersDayCakeBallBoxes = parseInt(
      (formData.get("mothersDayCakeBallBoxes") as string) || "0",
    );

    // Only create mothersDay object if at least one item is selected
    if (mothersDayCoffeeChocolates > 0 || mothersDayCakeBallBoxes > 0) {
      summary.mothersDay = {
        coffeeChocolates: mothersDayCoffeeChocolates,
        cakeBallBoxes: mothersDayCakeBallBoxes,
        pieces: 0,
      } as SeasonalMothersDay;

      const coffeeChocolatesPieces = mothersDayCoffeeChocolates * 1; // 1 4 oz treat
      console.log(coffeeChocolatesPieces);
      const cakeBallBoxesPieces = mothersDayCakeBallBoxes * 4; // 4 cake balls per box

      summary.mothersDay.pieces = coffeeChocolatesPieces + cakeBallBoxesPieces;
      summary.totals.totalMothersDayPieces = summary.mothersDay.pieces;
    }

    // Add-ons (including Christmas section duplicates)
    const christmasFieldMapping: Record<string, string> = {
      christmasBonBons: "Bon Bons",
      christmasCoffeeBites: "Coffee Bites",
      christmasCoffeeFlight: "Coffee Flight",
      christmasCustomChocolateBars: "Custom Chocolate Bars",
      christmasSmoresBars: "S'mores Bars",
    };

    addOns.forEach((item) => {
      let quantity = parseInt((formData.get(item.name) as string) || "0");

      // Also check the Christmas-specific field name if it exists
      const christmasFieldName = Object.keys(christmasFieldMapping).find(
        (key) => christmasFieldMapping[key] === item.name,
      );
      if (christmasFieldName) {
        const christmasQuantity = parseInt(
          (formData.get(christmasFieldName) as string) || "0",
        );
        quantity += christmasQuantity;
      }

      if (quantity > 0) {
        let pieces = quantity;
        // Calculate pieces based on unit type
        const unitLower = item.unit.toLowerCase();
        if (unitLower.includes("dozen")) {
          pieces = quantity * 12;
        } else if (unitLower.includes("3 bar")) {
          // '3 Bars' means each quantity represents 3 pieces
          pieces = quantity * 3;
        }

        summary.addOns[item.name] = {
          name: item.displayName ?? item.name,
          quantity: quantity,
          unit: item.unit,
          pieces: pieces,
        };
        summary.totals.totalAddOnPieces += pieces;
      }
    });

    // Calculate grand total pieces
    const addOnPieces = summary.totals.totalAddOnPieces || 0;
    const danceRecitalPieces = summary.totals.totalDanceRecitalPieces || 0;
    const halloweenPieces = summary.totals.totalHalloweenPieces || 0;
    const thanksgivingPieces = summary.totals.totalThanksgivingPieces || 0;
    const christmasPieces = summary.totals.totalChristmasPieces || 0;
    const valentinesPieces = summary.totals.totalValentinesPieces || 0;
    const easterPieces = summary.totals.totalEasterPieces || 0;
    const teacherAppreciationPieces =
      summary.totals.totalTeacherAppreciationPieces || 0;
    const mothersDayPieces = summary.totals.totalMothersDayPieces || 0;
    summary.totals.grandTotalPieces =
      summary.totals.totalCakePops +
      addOnPieces +
      danceRecitalPieces +
      halloweenPieces +
      thanksgivingPieces +
      christmasPieces +
      valentinesPieces +
      easterPieces +
      teacherAppreciationPieces +
      mothersDayPieces;

    return summary;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    if (form.checkValidity() === false) {
      event.stopPropagation();
      setErrorMessage("Please fill out all required fields correctly.");
      setValidated(true);
      return;
    }

    // Validate pickup date/time is selected
    if (!pickupDate || !pickupTime) {
      setErrorMessage("Please select a pickup date and time.");
      setValidated(true);
      return;
    }

    // Add custom fields not bound to the form controls
    if (referralSourceSelection === "Other") {
      formData.set("referralSource", referralSourceOtherValue);
    } else {
      formData.set("referralSource", referralSourceSelection);
    }

    // Combine pickup date and time
    formData.set("pickupDate", `${pickupDate}T${pickupTime}`);

    //set errors to none again, if we made it this far
    setErrorMessage("");
    // Generate order summary and show confirmation modal
    const summary = generateOrderSummary(formData);

    // Validate that at least one item was ordered
    if (summary.totals.grandTotalPieces <= 0) {
      setErrorMessage("Please order at least one item before submitting.");
      setValidated(true);
      return;
    }

    setOrderSummary(summary);
    setShowConfirmModal(true);
  };

  const confirmOrder = async () => {
    if (!orderSummary) {
      setErrorMessage("Unable to submit because the order summary is missing.");
      return;
    }

    setShowConfirmModal(false);
    setLoading(true);

    const form = document.getElementById("form") as HTMLFormElement;
    const formData = new FormData(form);

    // Add custom fields not bound to the form controls
    if (referralSourceSelection === "Other") {
      formData.set("referralSource", referralSourceOtherValue);
    } else {
      formData.set("referralSource", referralSourceSelection);
    }

    // Map Christmas add-on fields to their regular equivalents
    const christmasFieldMapping: Record<string, string> = {
      christmasBonBons: "Bon Bons",
      christmasCoffeeBites: "Coffee Bites",
      christmasCoffeeFlight: "Coffee Flight",
      christmasCustomChocolateBars: "Custom Chocolate Bars",
      christmasSmoresBars: "S'mores Bars",
    };
    // Transfer Christmas values to regular field names
    Object.entries(christmasFieldMapping).forEach(
      ([christmasField, regularField]) => {
        const christmasValue = formData.get(christmasField);
        const regularValue = formData.get(regularField);
        // If Christmas field has a value, use it (or add it to regular field if regular also has a value)
        if (christmasValue && parseInt(christmasValue as string) > 0) {
          const regularQuantity = regularValue
            ? parseInt(regularValue as string)
            : 0;
          const christmasQuantity = parseInt(christmasValue as string);
          formData.set(
            regularField,
            String(regularQuantity + christmasQuantity),
          );
        }
        // Remove the Christmas-specific field from the form data
        formData.delete(christmasField);
      },
    );

    // Combine pickup date and time
    formData.set("pickupDate", `${pickupDate}T${pickupTime}`);
    formData.set("orderSummary", summaryToText(orderSummary, CakeBallStyles));

    try {
      const response = await fetch(ORDER_FORM_URI, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      if (data.result === "error") {
        throw new Error(`Error: ${data.msg}`);
      }

      setResponseMessage(
        `Thanks for your order! An email was sent to ${formState.email} with your responses. If you don't receive an email in the next few minutes, please reach out on Facebook or email.`,
      );
      setErrorMessage("");
      setValidated(false);
      form.reset();
    } catch (error) {
      console.log(error instanceof Error ? error.message : "Unknown error");
      setErrorMessage(
        "Something went wrong while submitting your order. Please try again or contact us for assistance.",
      );
    } finally {
      setLoading(false);
    }
  };

  const cancelOrder = () => {
    setShowConfirmModal(false);
  };

  return (
    <div className="row">
      <div className="col-lg-6 mx-auto">
        <Form
          noValidate
          validated={validated}
          onSubmit={handleSubmit}
          id="form"
          method="post"
        >
          <Form.Group className="mb-3">
            <FloatingLabel label="Full Name">
              <Form.Control
                required
                name="fullName"
                placeholder="John Doe"
                onChange={handleChange}
              />
            </FloatingLabel>
          </Form.Group>
          <Form.Group className="mb-3">
            <FloatingLabel label="Email Address">
              <Form.Control
                required
                name="email"
                placeholder="Email"
                onChange={handleChange}
                type="email"
              />
            </FloatingLabel>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Check
              type="checkbox"
              name="doNotMailingList"
              id="doNotMailingList"
              label={
                "Check this box if you do not want to be added to my subscriber list to get news about upcoming treats and deals"
              }
              onChange={handleCheckboxChange}
              checked={formState.doNotMailingList ?? false}
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <div ref={phoneInputRef}>
              <FloatingLabel label="Cell Phone">
                <PhoneInput
                  required
                  country="US"
                  international={false}
                  onChange={handlePhoneChange}
                  className="form-control"
                  name="phone"
                  placeholder="15555555555"
                />
              </FloatingLabel>
            </div>
          </Form.Group>
          <Form.Group className="mb-3">
            <FloatingLabel label="Date of Event">
              <Form.Control
                required
                name="eventDate"
                placeholder="Date of Event"
                onChange={handleChange}
                type="date"
                min={today}
              />
            </FloatingLabel>
          </Form.Group>
          <div className="row mb-2 g-2">
            <div className="col-12 mb-2">
              <Form.Text>
                Please select your ideal 15 minute window of time to pickup.
                This will be confirmed by Beth and can be adjusted when the
                pickup date gets closer.
              </Form.Text>
            </div>
            <div className="col-6">
              <Form.Group>
                <FloatingLabel label="Date of Pickup">
                  <Form.Control
                    required
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    type="date"
                    min={today}
                  />
                </FloatingLabel>
              </Form.Group>
            </div>
            <div className="col-6">
              <Form.Group>
                <FloatingLabel label="Time of Pickup">
                  <Form.Select
                    required
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                  >
                    <option value="">Select a time</option>
                    {generateTimeOptions().map((time) => (
                      <option key={time.value} value={time.value}>
                        {time.display}
                      </option>
                    ))}
                  </Form.Select>
                </FloatingLabel>
              </Form.Group>
            </div>
          </div>
          <Form.Text>
            Treats are good for 3-5 days at room temperature, and they are good
            up to two weeks in the refrigerator
          </Form.Text>
          <Form.Group className="mb-3">
            <Form.Label>How did you hear about me?</Form.Label>
            <Form.Check
              required
              type="radio"
              name="referralSource"
              label="Friend or Family"
              value="Friend or Family"
              onChange={handleReferralSourceChange}
              checked={referralSourceSelection === "Friend or Family"}
            ></Form.Check>
            <Form.Check
              required
              type="radio"
              name="referralSource"
              label="Facebook"
              value="Facebook"
              onChange={handleReferralSourceChange}
              checked={referralSourceSelection === "Facebook"}
            ></Form.Check>
            {/* Puts the Other option inline with the control input */}
            <div className="d-flex align-items-center mt-2">
              <Form.Check
                required
                type="radio"
                name="referralSource"
                label="Other:"
                value="Other"
                onChange={handleReferralSourceChange}
                checked={referralSourceSelection === "Other"}
              ></Form.Check>
              <Form.Control
                type="text"
                value={referralSourceOtherValue}
                name="referralSource"
                onChange={(e) => setReferralSourceOtherValue(e.target.value)}
                placeholder="Please specify"
                disabled={referralSourceSelection !== "Other"}
                hidden={referralSourceSelection !== "Other"}
                required={referralSourceSelection === "Other"}
                className="ms-4"
              ></Form.Control>
            </div>
          </Form.Group>
          <Form.Group className="mb-3">
            <FloatingLabel label="Payment Preference">
              <Form.Select name="paymentMethod">
                <option value="venmo">Venmo</option>
                <option value="cash">Cash</option>
              </Form.Select>
            </FloatingLabel>
            <Form.Text className="text-muted">
              <strong>No payment</strong> is due right now. I&apos;ll contact
              you to discuss pricing and payment options.
            </Form.Text>
          </Form.Group>
          <Accordion
            flush
            activeKey={activeKey}
            onSelect={(eventKey) => setActiveKey(eventKey)}
            className="order-accordion"
          >
            {/* Custom orders */}
            <Accordion.Item eventKey="0" className="custom-accordion-item">
              <Accordion.Header>Custom Cake Pops...</Accordion.Header>
              <Accordion.Body>
                <Form.Group className="mb-3">
                  <FloatingLabel label="Event Type">
                    <Form.Control
                      required={activeKey === "0"}
                      name="eventType"
                      placeholder="event type"
                      onChange={handleChange}
                    />
                    <Form.Text>e.g., birthday, baptism, anniversary</Form.Text>
                  </FloatingLabel>
                </Form.Group>
                <Form.Group className="mb-3">
                  <FloatingLabel label="Event Theme Details">
                    <Form.Control
                      required={activeKey === "0"}
                      name="eventThemeDetails"
                      placeholder="details"
                      onChange={handleChange}
                    />
                    <Form.Text>
                      Describe the decorations or theme you want.{" "}
                      <strong>Please include as much detail possible</strong>,
                      e.g., color, shape, characters, etc. You can send any
                      inspirational photos to my{" "}
                      <a href={`mailto:${email}`}>email</a> to more closely
                      match your event!
                    </Form.Text>
                  </FloatingLabel>
                </Form.Group>
                <Form.Group className="mb-3">
                  <FloatingLabel label="Select your style">
                    <Form.Select
                      required={activeKey === "0"}
                      name="cakeBallStyle"
                    >
                      {Object.entries(CakeBallStyles).map(([key, value]) => (
                        <option key={key} value={key}>
                          {value}
                        </option>
                      ))}
                      <option>N/A</option>
                    </Form.Select>
                  </FloatingLabel>
                </Form.Group>
                <fieldset className="border p-3 rounded">
                  <legend className="text-center">Flavors</legend>
                  {/* Build up inputs for each flavor we have */}
                  {Object.entries(CakeFlavors).map(([key, value]) => {
                    if (!inputRefs.current[key]) {
                      inputRefs.current[key] = React.createRef();
                    }
                    return (
                      <Form.Group key={key + "-form-group"} className="mb-3">
                        <InputGroup key={key + "-input-group"}>
                          <FloatingLabel key={key + "-label"} label={value}>
                            <Form.Control
                              key={key}
                              ref={inputRefs.current[key]}
                              name={key}
                              placeholder={key}
                              onChange={handleChange}
                              type="number"
                              min="0"
                              step="0.5"
                            />
                          </FloatingLabel>
                          <InputGroup.Text
                            key={key + "input-group-text"}
                            style={{ cursor: "pointer" }}
                            onClick={() =>
                              inputRefs.current[key]?.current?.focus()
                            }
                          >
                            Dozen
                          </InputGroup.Text>
                        </InputGroup>
                      </Form.Group>
                    );
                  })}
                </fieldset>
              </Accordion.Body>
            </Accordion.Item>
            {/* End custom orders */}
            {/* Dance Recital Boxes */}
            {showDanceRecital && (
              <Accordion.Item eventKey="1">
                <Accordion.Header>
                  🩰 Dancer Boxes for Recitals - $16...
                </Accordion.Header>
                <Accordion.Body>
                  <p className="mb-3">
                    Each box contains 3 cake pops and chocolate covered
                    pretzels.
                  </p>
                  <Form.Group className="mb-3">
                    <FloatingLabel label="Dance Studio">
                      <Form.Control
                        required={activeKey === "1"}
                        name="danceStudio"
                        placeholder="My cool dance studio"
                        onChange={handleChange}
                      />
                    </FloatingLabel>
                  </Form.Group>

                  {Object.entries(DanceRecitalBoxFlavors).map(
                    ([key, value]) => {
                      if (!inputRefs.current[key]) {
                        inputRefs.current[key] = React.createRef();
                      }
                      return (
                        <Form.Group key={key + "-form-group"} className="mb-3">
                          <InputGroup key={key + "-input-group"}>
                            <FloatingLabel key={key + "-label"} label={value}>
                              <Form.Control
                                key={key}
                                ref={inputRefs.current[key]}
                                name={key}
                                placeholder={key}
                                onChange={handleChange}
                                type="number"
                                min="0"
                                step="1"
                              />
                            </FloatingLabel>
                            <InputGroup.Text
                              key={key + "input-group-text"}
                              style={{
                                cursor: "pointer",
                                width: "70px",
                                justifyContent: "center",
                              }}
                              onClick={() =>
                                inputRefs.current[key]?.current?.focus()
                              }
                            >
                              {(boxCounts[key] ?? 0) === 1 ? "Box" : "Boxes"}
                            </InputGroup.Text>
                          </InputGroup>
                        </Form.Group>
                      );
                    },
                  )}
                </Accordion.Body>
              </Accordion.Item>
            )}
            {/* End Dance Recital Boxes*/}
            {/* Halloween Sets */}
            {showHalloween && (
              <Accordion.Item eventKey="2">
                <Accordion.Header>🦇 Halloween Sets...</Accordion.Header>
                <Accordion.Body>
                  <Form.Group className="mb-3">
                    <InputGroup>
                      <FloatingLabel label="Halloween Sets (8 pieces per set)">
                        <Form.Control
                          name="halloweenSets"
                          placeholder="Number of sets"
                          onChange={handleChange}
                          type="number"
                          min="0"
                          step="1"
                        />
                      </FloatingLabel>
                      <InputGroup.Text
                        style={{ width: "70px", justifyContent: "center" }}
                      >
                        Sets
                      </InputGroup.Text>
                    </InputGroup>
                  </Form.Group>
                </Accordion.Body>
              </Accordion.Item>
            )}
            {/* Thanksgiving Sampler */}
            {showThanksgiving && (
              <Accordion.Item eventKey="3">
                <Accordion.Header>🦃 Thanksgiving Sampler...</Accordion.Header>
                <Accordion.Body>
                  <Form.Group className="mb-3">
                    <InputGroup>
                      <FloatingLabel label="Enter the number of dozens">
                        <Form.Control
                          name="thanksgivingSamplers"
                          placeholder="Dozens"
                          onChange={handleChange}
                          type="number"
                          min="0"
                          step="1"
                        />
                      </FloatingLabel>
                      <InputGroup.Text
                        style={{ width: "70px", justifyContent: "center" }}
                      >
                        Dozen
                      </InputGroup.Text>
                    </InputGroup>
                  </Form.Group>
                </Accordion.Body>
              </Accordion.Item>
            )}
            {/* Christmas Offerings */}
            {showChristmas && (
              <Accordion.Item eventKey="4">
                <Accordion.Header>🎄 Christmas Offerings...</Accordion.Header>
                <Accordion.Body>
                  <Form.Group className="mb-3">
                    <InputGroup>
                      <FloatingLabel label="Christmas Party Box (~36 treats)">
                        <Form.Control
                          name="christmasPartyBox"
                          placeholder="Boxes"
                          onChange={handleChange}
                          type="number"
                          min="0"
                          step="1"
                        />
                      </FloatingLabel>
                      <InputGroup.Text
                        style={{ width: "70px", justifyContent: "center" }}
                      >
                        $55
                      </InputGroup.Text>
                    </InputGroup>
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <InputGroup>
                      <FloatingLabel label="Christmas Cake Pops Set (12 treats)">
                        <Form.Control
                          name="christmasCakePopsSet"
                          placeholder="Sets"
                          onChange={handleChange}
                          type="number"
                          min="0"
                          step="1"
                        />
                      </FloatingLabel>
                      <InputGroup.Text
                        style={{ width: "70px", justifyContent: "center" }}
                      >
                        $36
                      </InputGroup.Text>
                    </InputGroup>
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <InputGroup>
                      <FloatingLabel label="Peanut Butter Bon Bons (12 treats)">
                        <Form.Control
                          type="number"
                          placeholder="Dozens"
                          onChange={handleChange}
                          name={`christmasBonBons`}
                          min="0"
                          step="1"
                        />
                      </FloatingLabel>
                      <InputGroup.Text>$15</InputGroup.Text>
                    </InputGroup>
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <InputGroup>
                      <FloatingLabel label="Holiday Coffee Bites (4 ounces)">
                        <Form.Control
                          name="christmasCoffeeBites"
                          placeholder="Quantity"
                          onChange={handleChange}
                          type="number"
                          min="0"
                          step="1"
                        />
                      </FloatingLabel>
                      <InputGroup.Text
                        style={{ width: "70px", justifyContent: "center" }}
                      >
                        $10
                      </InputGroup.Text>
                    </InputGroup>
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <InputGroup>
                      <FloatingLabel label="Custom Chocolate Bar">
                        <Form.Control
                          name={`christmasCustomChocolateBars`}
                          placeholder="Quantity"
                          onChange={handleChange}
                          type="number"
                          min="0"
                          step="1"
                        />
                      </FloatingLabel>
                      <InputGroup.Text
                        style={{ width: "70px", justifyContent: "center" }}
                      >
                        $8
                      </InputGroup.Text>
                    </InputGroup>
                  </Form.Group>
                </Accordion.Body>
              </Accordion.Item>
            )}
            {/* Valentine's Offerings */}
            {showValentines && (
              <Accordion.Item eventKey="5">
                <Accordion.Header>
                  💕 Valentine&apos;s Offerings...
                </Accordion.Header>
                <Accordion.Body>
                  <Form.Group className="mb-3">
                    <InputGroup>
                      <FloatingLabel label="Choc Bouquet (3 pops, 3 marsh)">
                        <Form.Control
                          name="valentinesChocolateBouquet"
                          placeholder="Quantity"
                          onChange={handleChange}
                          type="number"
                          min="0"
                          step="1"
                        />
                      </FloatingLabel>
                      <InputGroup.Text
                        style={{ width: "70px", justifyContent: "center" }}
                      >
                        $15
                      </InputGroup.Text>
                    </InputGroup>
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <InputGroup>
                      <FloatingLabel label="Cake Pop Set (6 pops w/ hearts)">
                        <Form.Control
                          name="valentinesCakePopsSet"
                          placeholder="Quantity"
                          onChange={handleChange}
                          type="number"
                          min="0"
                          step="1"
                        />
                      </FloatingLabel>
                      <InputGroup.Text
                        style={{ width: "70px", justifyContent: "center" }}
                      >
                        $20
                      </InputGroup.Text>
                    </InputGroup>
                  </Form.Group>
                </Accordion.Body>
              </Accordion.Item>
            )}
            {/* Easter Offerings */}
            {showEaster && (
              <Accordion.Item eventKey="6">
                <Accordion.Header>🐰 Easter Cake Pops...</Accordion.Header>
                <Accordion.Body>
                  <p>
                    Includes 3 of each flavor: lemon, red velvet, strawberry,
                    very vanilla. No substitutions.
                  </p>
                  <Form.Group className="mb-3">
                    <InputGroup>
                      <FloatingLabel label="Easter Cake Pops">
                        <Form.Control
                          name="easterSampler"
                          placeholder="Quantity"
                          onChange={handleChange}
                          type="number"
                          min="0"
                          step="1"
                        />
                      </FloatingLabel>
                      <InputGroup.Text
                        style={{ width: "70px", justifyContent: "center" }}
                      >
                        Dozen
                      </InputGroup.Text>
                    </InputGroup>
                  </Form.Group>
                </Accordion.Body>
              </Accordion.Item>
            )}
            {/* Teacher Appreciation Offerings */}
            {showTeacherAppreciation && (
              <Accordion.Item eventKey="7">
                <Accordion.Header>
                  🍎 Teacher Appreciation Treats...
                </Accordion.Header>
                <Accordion.Body>
                  <Form.Group className="mb-3">
                    <p>
                      Espresso Milk Chocolate (approximately 4 oz) in fun,
                      teacher themed shapes!
                    </p>
                    <InputGroup>
                      <FloatingLabel label="Teacher Appreciation Chocolates">
                        <Form.Control
                          name="teacherAppreciation"
                          placeholder="Quantity"
                          onChange={handleChange}
                          type="number"
                          min="0"
                          step="1"
                        />
                      </FloatingLabel>
                      <InputGroup.Text
                        style={{ width: "70px", justifyContent: "center" }}
                      >
                        $6
                      </InputGroup.Text>
                    </InputGroup>
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <p>
                      Cake Ball Box (2 chocolate, 2 vanilla) with fun teacher
                      themed chocolate decoration!
                    </p>
                    <InputGroup>
                      <FloatingLabel label="Cake Ball Boxes">
                        <Form.Control
                          name="teacherAppreciationCakeBallBox"
                          placeholder="Quantity"
                          onChange={handleChange}
                          type="number"
                          min="0"
                          step="1"
                        />
                      </FloatingLabel>
                      <InputGroup.Text
                        style={{ width: "70px", justifyContent: "center" }}
                      >
                        $14
                      </InputGroup.Text>
                    </InputGroup>
                  </Form.Group>
                </Accordion.Body>
              </Accordion.Item>
            )}
            {/* Mother's Day Offerings */}
            {showMothersDay && (
              <Accordion.Item eventKey="8">
                <Accordion.Header>
                  💐 Mother&apos;s Day Treats...
                </Accordion.Header>
                <Accordion.Body>
                  <Form.Group className="mb-3">
                    <InputGroup>
                      <FloatingLabel label="Coffee Chocolates (4 oz)">
                        <Form.Control
                          name="mothersDayCoffeeChocolates"
                          placeholder="Quantity"
                          onChange={handleChange}
                          type="number"
                          min="0"
                          step="1"
                        />
                      </FloatingLabel>
                      <InputGroup.Text
                        style={{ width: "100px", justifyContent: "center" }}
                      >
                        $6
                      </InputGroup.Text>
                    </InputGroup>
                    <small className="text-muted">
                      Approximately 4 oz of Espresso Milk Chocolate in fun,
                      floral and Mom-themed shapes.
                    </small>
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <InputGroup>
                      <FloatingLabel label="Cake Ball Box">
                        <Form.Control
                          name="mothersDayCakeBallBoxes"
                          placeholder="Quantity"
                          onChange={handleChange}
                          type="number"
                          min="0"
                          step="1"
                        />
                      </FloatingLabel>
                      <InputGroup.Text
                        style={{ width: "100px", justifyContent: "center" }}
                      >
                        $14
                      </InputGroup.Text>
                    </InputGroup>
                    <small className="text-muted">
                      4 cake balls (2 chocolate and 2 vanilla) decorated with
                      beautiful florals and Mom-themed shapes.
                    </small>
                  </Form.Group>
                </Accordion.Body>
              </Accordion.Item>
            )}
            <Accordion.Item eventKey="9" className="custom-accordion-item">
              <Accordion.Header>Add-Ons...</Accordion.Header>
              <Accordion.Body>
                {addOns.map((item) => {
                  if (!inputRefs.current[item.name]) {
                    inputRefs.current[item.name] = React.createRef();
                  }
                  return (
                    <Form.Group key={item.name} className="mb-2">
                      <InputGroup>
                        <FloatingLabel label={item.displayName ?? item.name}>
                          <Form.Control
                            ref={inputRefs.current[item.name]}
                            name={item.name}
                            placeholder={item.displayName ?? item.name}
                            onChange={handleChange}
                            type="number"
                            min="0"
                          />
                        </FloatingLabel>
                        <InputGroup.Text
                          style={{ width: "100px" }}
                          className="text-center"
                          onClick={() =>
                            inputRefs.current[item.name]?.current?.focus()
                          }
                        >
                          {item.unit}
                        </InputGroup.Text>
                      </InputGroup>
                      {item.description && (
                        <Form.Text>{item.description}</Form.Text>
                      )}
                    </Form.Group>
                  );
                })}
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>
          <div className="d-grid gap-2 mt-4">
            <Button variant="dark" type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    role="status"
                    aria-hidden="true"
                    className="me-2"
                  />
                  Submitting...
                </>
              ) : (
                "Review Order"
              )}
            </Button>
          </div>
        </Form>
        {errorMessage && <Alert variant="danger">{errorMessage}</Alert>}
        {responseMessage && <Alert variant="success">{responseMessage}</Alert>}

        {/* Order Confirmation Modal */}
        {orderSummary && (
          <Modal show={showConfirmModal} onHide={cancelOrder} size="lg">
            <Modal.Header closeButton>
              <Modal.Title>Order Confirmation</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Alert variant="info" className="mb-3">
                <strong>No payment</strong> is due right now. I&apos;ll contact
                you to discuss pricing and payment options.
              </Alert>
              <h5>Customer Information</h5>
              <ListGroup className="mb-3">
                <ListGroup.Item>
                  <strong>Name:</strong> {orderSummary.customerInfo?.fullName}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Email:</strong> {orderSummary.customerInfo?.email}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Cell Phone:</strong>{" "}
                  {orderSummary.customerInfo?.phone}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Event Date:</strong>{" "}
                  {orderSummary.customerInfo?.eventDate}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Pickup Date:</strong>{" "}
                  {orderSummary.customerInfo?.pickupDate}
                </ListGroup.Item>
                <ListGroup.Item>
                  <strong>Payment Method:</strong>{" "}
                  {orderSummary.customerInfo?.paymentMethod}
                </ListGroup.Item>
              </ListGroup>

              {/* Custom Order Details */}
              {Object.keys(orderSummary.customOrder?.flavors || {}).length >
                0 && (
                <>
                  <h5>Custom Order Details</h5>
                  <ListGroup className="mb-3">
                    <ListGroup.Item>
                      <strong>Event Type:</strong>{" "}
                      {orderSummary.customOrder?.eventType}
                    </ListGroup.Item>
                    <ListGroup.Item>
                      <strong>Theme Details:</strong>{" "}
                      {orderSummary.customOrder?.eventThemeDetails}
                    </ListGroup.Item>
                    <ListGroup.Item>
                      <strong>Style:</strong>{" "}
                      {orderSummary.customOrder?.cakeBallStyle}
                    </ListGroup.Item>
                  </ListGroup>

                  <h5>Cake Pops</h5>
                  <ListGroup className="mb-3">
                    {Object.entries(
                      orderSummary.customOrder?.flavors || {},
                    ).map(([key, flavor]) => (
                      <ListGroup.Item
                        key={key}
                        className="d-flex justify-content-between align-items-center"
                      >
                        <span>
                          <strong>{flavor.name}:</strong> {flavor.dozens} dozen
                        </span>
                        <span className="badge bg-primary rounded-pill">
                          = {flavor.cakePops} cake pops
                        </span>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                </>
              )}

              {/* Dance Recital Boxes */}
              {Object.keys(orderSummary.danceRecital?.boxes || {}).length >
                0 && (
                <>
                  <h5>Dancer Boxes for Recitals</h5>
                  <ListGroup className="mb-3">
                    <ListGroup.Item>
                      <strong>Dance Studio:</strong>{" "}
                      {orderSummary.danceRecital.danceStudio}
                    </ListGroup.Item>
                    {Object.entries(orderSummary.danceRecital.boxes || {}).map(
                      ([key, box]) => (
                        <ListGroup.Item key={key}>
                          <strong>{box.name}:</strong> {box.boxes}{" "}
                          {box.boxes === 1 ? "box" : "boxes"}
                          <span className="badge bg-primary rounded-pill ms-2">
                            = {box.pieces} pieces
                          </span>
                        </ListGroup.Item>
                      ),
                    )}
                  </ListGroup>
                </>
              )}

              {/* Halloween Sets (separate) */}
              {orderSummary.halloween && orderSummary.halloween.sets > 0 && (
                <>
                  <h5>Halloween Sets</h5>
                  <ListGroup className="mb-3">
                    <ListGroup.Item>
                      <strong>Halloween Sets (8 pcs each):</strong>{" "}
                      {orderSummary.halloween.sets}{" "}
                      {orderSummary.halloween.sets === 1 ? "set" : "sets"}
                      <span className="badge bg-primary rounded-pill ms-2">
                        = {orderSummary.halloween.pieces} pieces
                      </span>
                    </ListGroup.Item>
                  </ListGroup>
                </>
              )}

              {/* Thanksgiving Sampler (separate) */}
              {orderSummary.thanksgiving &&
                orderSummary.thanksgiving.dozens > 0 && (
                  <>
                    <h5>Thanksgiving Sampler</h5>
                    <ListGroup className="mb-3">
                      <ListGroup.Item>
                        <strong>Dozens:</strong>{" "}
                        {orderSummary.thanksgiving.dozens}
                        <span className="badge bg-primary rounded-pill ms-2">
                          = {orderSummary.thanksgiving.pieces} pieces
                        </span>
                      </ListGroup.Item>
                    </ListGroup>
                  </>
                )}

              {/* Christmas Offerings (separate) */}
              {orderSummary.christmas && (
                <>
                  <h5>Christmas Offerings</h5>
                  <ListGroup className="mb-3">
                    {(orderSummary.christmas.partyBoxes ?? 0) > 0 && (
                      <ListGroup.Item>
                        <strong>Party Boxes:</strong>{" "}
                        {orderSummary.christmas.partyBoxes}
                        <span className="badge bg-primary rounded-pill ms-2">
                          = {(orderSummary.christmas.partyBoxes ?? 0) * 36}{" "}
                          pieces
                        </span>
                      </ListGroup.Item>
                    )}
                    {(orderSummary.christmas.cakePopsSets ?? 0) > 0 && (
                      <ListGroup.Item>
                        <strong>Cake Pops Sets (12 pcs each):</strong>{" "}
                        {orderSummary.christmas.cakePopsSets}
                        <span className="badge bg-primary rounded-pill ms-2">
                          = {(orderSummary.christmas.cakePopsSets ?? 0) * 12}{" "}
                          pieces
                        </span>
                      </ListGroup.Item>
                    )}
                    {(orderSummary.christmas.nutcrackerBoxes ?? 0) > 0 && (
                      <ListGroup.Item>
                        <strong>
                          Nutcracker Boxes (3 pops plus peppermint):
                        </strong>{" "}
                        {orderSummary.christmas.nutcrackerBoxes}
                        <span className="badge bg-primary rounded-pill ms-2">
                          = {(orderSummary.christmas.nutcrackerBoxes ?? 0) * 3}{" "}
                          pieces
                        </span>
                      </ListGroup.Item>
                    )}
                  </ListGroup>
                </>
              )}

              {/* Valentines Offerings */}
              {orderSummary.valentines && (
                <>
                  <h5>Valentine&apos;s Offerings</h5>
                  <ListGroup className="mb-3">
                    {(orderSummary.valentines.chocolateBouquets ?? 0) > 0 && (
                      <ListGroup.Item>
                        <strong>
                          Chocolate Bouquets (3 pops + 3 marshmallows):
                        </strong>{" "}
                        {orderSummary.valentines.chocolateBouquets}
                        <span className="badge bg-primary rounded-pill ms-2">
                          ={" "}
                          {(orderSummary.valentines.chocolateBouquets ?? 0) * 6}{" "}
                          pieces
                        </span>
                      </ListGroup.Item>
                    )}
                    {(orderSummary.valentines.cakePopsSets ?? 0) > 0 && (
                      <ListGroup.Item>
                        <strong>Cake Pops Sets (6 pcs each):</strong>{" "}
                        {orderSummary.valentines.cakePopsSets}
                        <span className="badge bg-primary rounded-pill ms-2">
                          = {(orderSummary.valentines.cakePopsSets ?? 0) * 6}{" "}
                          pieces
                        </span>
                      </ListGroup.Item>
                    )}
                  </ListGroup>
                </>
              )}

              {/* Easter Offerings */}
              {orderSummary.easter && (
                <>
                  <h5>Easter Cake Pops</h5>
                  <ListGroup className="mb-3">
                    {(orderSummary.easter.samplers ?? 0) > 0 && (
                      <ListGroup.Item>
                        <strong>Easter Cake Pops:</strong>{" "}
                        {orderSummary.easter.samplers}
                        <span className="badge bg-primary rounded-pill ms-2">
                          = {orderSummary.easter.pieces} pieces
                        </span>
                      </ListGroup.Item>
                    )}
                  </ListGroup>
                </>
              )}

              {/* Teacher Appreciation Offerings */}
              {orderSummary.teacherAppreciation && (
                <>
                  <h5>Teacher Appreciation Treats</h5>
                  <ListGroup className="mb-3">
                    {(orderSummary.teacherAppreciation.chocolates ?? 0) > 0 && (
                      <ListGroup.Item>
                        <strong>Chocolates (4 oz each):</strong>{" "}
                        {orderSummary.teacherAppreciation.chocolates}
                        <span className="badge bg-primary rounded-pill ms-2">
                          = {orderSummary.teacherAppreciation.chocolates} pieces
                        </span>
                      </ListGroup.Item>
                    )}
                    {(orderSummary.teacherAppreciation.cakeBallBoxes ?? 0) >
                      0 && (
                      <ListGroup.Item>
                        <strong>
                          Cake Ball Boxes (2 chocolate, 2 vanilla):
                        </strong>{" "}
                        {orderSummary.teacherAppreciation.cakeBallBoxes}
                        <span className="badge bg-primary rounded-pill ms-2">
                          ={" "}
                          {(orderSummary.teacherAppreciation.cakeBallBoxes ??
                            0) * 4}{" "}
                          pieces
                        </span>
                      </ListGroup.Item>
                    )}
                  </ListGroup>
                </>
              )}

              {/* Mother's Day Offerings */}
              {orderSummary.mothersDay && (
                <>
                  <h5>Mother&apos;s Day Treats</h5>
                  <ListGroup className="mb-3">
                    {(orderSummary.mothersDay.coffeeChocolates ?? 0) > 0 && (
                      <ListGroup.Item>
                        <strong>Coffee Chocolates (4 oz each):</strong>{" "}
                        {orderSummary.mothersDay.coffeeChocolates}
                        <span className="badge bg-primary rounded-pill ms-2">
                          ={" "}
                          {(orderSummary.mothersDay.coffeeChocolates ?? 0) * 1}{" "}
                          pieces
                        </span>
                      </ListGroup.Item>
                    )}
                    {(orderSummary.mothersDay.cakeBallBoxes ?? 0) > 0 && (
                      <ListGroup.Item>
                        <strong>Cake Ball Boxes (4 balls each):</strong>{" "}
                        {orderSummary.mothersDay.cakeBallBoxes}
                        <span className="badge bg-primary rounded-pill ms-2">
                          = {(orderSummary.mothersDay.cakeBallBoxes ?? 0) * 4}{" "}
                          pieces
                        </span>
                      </ListGroup.Item>
                    )}
                  </ListGroup>
                </>
              )}

              {/* Add-ons */}
              {Object.keys(orderSummary.addOns || {}).length > 0 && (
                <>
                  <h5>Add-Ons</h5>
                  <ListGroup className="mb-3">
                    {Object.entries(orderSummary.addOns || {}).map(
                      ([key, addon]) => {
                        let displayText = `${addon.quantity} ${addon.unit.toLowerCase()}`;

                        if (addon.unit.toLowerCase() === "single") {
                          displayText = `${addon.quantity} ${addon.quantity === 1 ? "piece" : "pieces"}`;
                        } else if (
                          addon.unit.toLowerCase().includes("3 bar")
                        ) {
                          displayText = `${addon.quantity} ${addon.quantity === 1 ? "flight" : "flights"} (3 bars each)`;
                        } else if (addon.unit.toLowerCase().includes("ounce")) {
                          if (addon.quantity === 1) {
                            displayText = `1 ${addon.name.toLowerCase().includes("bar") ? "bar" : "piece"} @ ${addon.unit}`;
                          } else {
                            displayText = `${addon.quantity} ${addon.name.toLowerCase().includes("bar") ? "bars" : "items"} @ ${addon.unit} each`;
                          }
                        }

                        return (
                          <ListGroup.Item
                            key={key}
                            className="d-flex justify-content-between align-items-center"
                          >
                            <span>
                              <strong>{addon.name}:</strong> {displayText}
                            </span>
                            <span className="badge bg-primary rounded-pill">
                              = {addon.pieces}{" "}
                              {addon.pieces === 1 ? "piece" : "pieces"}
                            </span>
                          </ListGroup.Item>
                        );
                      },
                    )}
                  </ListGroup>
                </>
              )}

              {/* Order Totals */}
              <div className="alert alert-warning">
                <h5 className="mb-2">Order Summary</h5>
                {orderSummary.totals?.totalCakePops > 0 && (
                  <p className="mb-1">
                    <strong>
                      Custom Cake Pops: {orderSummary.totals.totalCakePops}{" "}
                      pieces
                    </strong>
                  </p>
                )}
                {orderSummary.totals?.totalBoxes > 0 && (
                  <p className="mb-1">
                    <strong>
                      Dance Recital Boxes: {orderSummary.totals.totalBoxes}{" "}
                      {orderSummary.totals.totalBoxes === 1 ? "box" : "boxes"}
                    </strong>
                  </p>
                )}
                {orderSummary.totals?.totalAddOnPieces > 0 && (
                  <p className="mb-1">
                    <strong>
                      Add-On Items: {orderSummary.totals.totalAddOnPieces}{" "}
                      pieces
                    </strong>
                  </p>
                )}
                {(orderSummary.totals?.totalTeacherAppreciationPieces ?? 0) >
                  0 && (
                  <p className="mb-1">
                    <strong>
                      Teacher Appreciation:{" "}
                      {orderSummary.totals.totalTeacherAppreciationPieces}{" "}
                      pieces
                    </strong>
                  </p>
                )}
                {(orderSummary.totals?.totalMothersDayPieces ?? 0) > 0 && (
                  <p className="mb-1">
                    <strong>
                      Mother&apos;s Day:{" "}
                      {orderSummary.totals.totalMothersDayPieces} pieces
                    </strong>
                  </p>
                )}
                {orderSummary.totals?.grandTotalPieces > 0 && (
                  <p className="mb-1">
                    <strong>
                      Grand Total Pieces: {orderSummary.totals.grandTotalPieces}
                    </strong>
                  </p>
                )}
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={cancelOrder}>
                Cancel
              </Button>
              <Button variant="dark" onClick={confirmOrder} disabled={loading}>
                {loading ? (
                  <>
                    <Spinner
                      as="span"
                      animation="border"
                      size="sm"
                      role="status"
                      aria-hidden="true"
                      className="me-2"
                    />
                    Submitting Order...
                  </>
                ) : (
                  "Confirm & Submit Order"
                )}
              </Button>
            </Modal.Footer>
          </Modal>
        )}
      </div>
    </div>
  );
};

export default OrderPage;
