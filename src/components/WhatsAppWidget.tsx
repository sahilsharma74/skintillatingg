"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import Image from "next/image";
import { TREATMENTS_DATA } from "@/data/treatments";
import { searchLocations, formatLocation, IndiaLocation } from "@/data/indiaLocations";

// ─── Constants ───────────────────────────────────────────────────────────────
const SKINTILLATINGG_WHATSAPP = "918669813636";

type InquiryType =
  | "Book a Consultation"
  | "Skin Treatments"
  | "Hair Treatments"
  | "Bridal Skin Preparation"
  | "General Inquiry";

const INQUIRY_OPTIONS: InquiryType[] = [
  "Book a Consultation",
  "Skin Treatments",
  "Hair Treatments",
  "Bridal Skin Preparation",
  "General Inquiry",
];

// ─── Derive actual treatments from existing project data ─────────────────────
const SKIN_TREATMENTS = TREATMENTS_DATA.filter(
  (t) =>
    t.category === "Treatments" &&
    !t.subcategories.includes("HAIRCARE") &&
    (t.subcategories.includes("SKIN") ||
      t.subcategories.includes("ANTI-AGEING") ||
      t.subcategories.includes("ACNE & SCARS") ||
      t.subcategories.includes("LASER") ||
      t.subcategories.includes("INJECTABLES") ||
      t.subcategories.includes("AESTHETICS") ||
      t.subcategories.includes("BODY"))
).map((t) => t.title);

const HAIR_TREATMENTS = TREATMENTS_DATA.filter(
  (t) => t.category === "Treatments" && t.subcategories.includes("HAIRCARE")
).map((t) => t.title);

const ALL_TREATMENTS = [
  ...new Set([...SKIN_TREATMENTS, ...HAIR_TREATMENTS]),
];

// ─── Types ───────────────────────────────────────────────────────────────────
interface ChatMessage {
  from: "bot" | "user";
  text: string;
}

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7;

// ─── Helpers ─────────────────────────────────────────────────────────────────
function validatePhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-()]/g, "");
  return /^(\+91)?[6-9]\d{9}$/.test(cleaned);
}

function normalizePhone(phone: string): string {
  return phone.replace(/[\s\-()]/g, "");
}

function getInquiryLabel(type: InquiryType): string {
  const map: Record<InquiryType, string> = {
    "Book a Consultation": "Consultation Request from Website",
    "Skin Treatments": "Skin Treatment Inquiry from Website",
    "Hair Treatments": "Hair Treatment Inquiry from Website",
    "Bridal Skin Preparation": "Bridal Skin Preparation Inquiry from Website",
    "General Inquiry": "General Inquiry from Website",
  };
  return map[type];
}

function buildWhatsAppMessage(
  name: string,
  phone: string,
  location: string,
  inquiry: InquiryType,
  treatments: string[],
  message: string
): string {
  const treatmentBlock =
    treatments.length > 0
      ? treatments.map((t) => `• ${t}`).join("\n")
      : "Not Specified";
  const messageLine = message.trim() || "Not Provided";

  return `SKINTILLATINGG — WEBSITE INQUIRY

Inquiry Platform: Website

Customer Details
Name: ${name}
Mobile Number: ${phone}
Location: ${location}

Inquiry Type: ${inquiry}
Interested Treatments:
${treatmentBlock}

Additional Message:
${messageLine}

Please assist this customer with their inquiry.`;
}

// ─── WhatsApp SVG Icon ───────────────────────────────────────────────────────
function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

// ─── Close Icon ──────────────────────────────────────────────────────────────
function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

// ─── Check Icon ──────────────────────────────────────────────────────────────
function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

// ─── Edit Icon ───────────────────────────────────────────────────────────────
function EditIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

// ─── Location Pin Icon ───────────────────────────────────────────────────────
function LocationPinIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

// ─── Send Icon ───────────────────────────────────────────────────────────────
function SendIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
    </svg>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ─── Main Component ──────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════
export default function WhatsAppWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<Step>(1);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      from: "bot",
      text: "Hello! 👋 Welcome to Skintillatingg. May I know your name?",
    },
  ]);

  // Form state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [inquiryType, setInquiryType] = useState<InquiryType | "">("");
  // Multi-select: confirmed treatments (committed to conversation)
  const [treatments, setTreatments] = useState<string[]>([]);
  // Staging: selections in-progress on step 5 before clicking Continue
  const [selectedTreatments, setSelectedTreatments] = useState<string[]>([]);
  const [additionalMessage, setAdditionalMessage] = useState("");
  const [inputVal, setInputVal] = useState("");

  // Error state
  const [error, setError] = useState("");
  const [popupBlocked, setPopupBlocked] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState("");

  // Refs
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, step]);

  // Focus input on step change
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        if (step === 6) {
          textareaRef.current?.focus();
        } else if (step <= 3) {
          inputRef.current?.focus();
        }
      }, 300);
    }
  }, [step, isOpen]);

  const addMessages = useCallback(
    (newMsgs: ChatMessage[]) => {
      setMessages((prev) => [...prev, ...newMsgs]);
    },
    []
  );

  const toggleOpen = () => {
    setIsOpen((prev) => !prev);
    setPopupBlocked(false);
  };

  // ── Get treatments for the selected inquiry type ──────────────────────────
  const getTreatmentOptions = (): string[] => {
    if (inquiryType === "Skin Treatments" || inquiryType === "Bridal Skin Preparation") {
      return SKIN_TREATMENTS;
    }
    if (inquiryType === "Hair Treatments") {
      return HAIR_TREATMENTS;
    }
    if (inquiryType === "Book a Consultation") {
      return ALL_TREATMENTS;
    }
    return [];
  };

  // ── Should we show treatment selection? ───────────────────────────────────
  const needsTreatmentStep = (type: InquiryType): boolean => {
    return type !== "General Inquiry";
  };

  // ── Toggle a treatment in staging state ───────────────────────────────────
  const toggleTreatment = (t: string) => {
    setSelectedTreatments((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  // ── Step navigation ───────────────────────────────────────────────────────
  const handleNameSubmit = () => {
    const trimmed = inputVal.trim();
    if (!trimmed) {
      setError("Please enter your name.");
      return;
    }
    setError("");
    setName(trimmed);
    setInputVal("");
    addMessages([
      { from: "user", text: trimmed },
      {
        from: "bot",
        text: `Nice to meet you, ${trimmed}! Could you share your mobile number so our team can assist you?`,
      },
    ]);
    setStep(2);
  };

  const handlePhoneSubmit = () => {
    const trimmed = inputVal.trim();
    if (!trimmed) {
      setError("Please enter your mobile number.");
      return;
    }
    if (!validatePhone(trimmed)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    setError("");
    setPhone(normalizePhone(trimmed));
    setInputVal("");
    addMessages([
      { from: "user", text: trimmed },
      { from: "bot", text: `Thank you, ${name}! 📍 Which city or area are you located in?` },
    ]);
    setStep(3);
  };

  // ── Filtered locations for Step 3 ─────────────────────────────────────────
  const locationResults = useMemo(() => {
    if (step !== 3) return [];
    return searchLocations(inputVal, 10);
  }, [step, inputVal]);

  const handleSelectLocation = (loc: IndiaLocation) => {
    const formatted = formatLocation(loc);
    setError("");
    setLocation(formatted);
    setInputVal("");
    addMessages([
      { from: "user", text: formatted },
      { from: "bot", text: "What can we help you with today?" },
    ]);
    setStep(4);
  };

  const handleLocationSubmit = () => {
    const trimmed = inputVal.trim();
    if (!trimmed) {
      setError("Please select or enter your city.");
      return;
    }
    setError("");
    setLocation(trimmed);
    setInputVal("");
    addMessages([
      { from: "user", text: trimmed },
      { from: "bot", text: "What can we help you with today?" },
    ]);
    setStep(4);
  };

  const handleInquirySelect = (option: InquiryType) => {
    setError("");
    setInquiryType(option);
    addMessages([{ from: "user", text: option }]);

    if (needsTreatmentStep(option)) {
      addMessages([
        { from: "bot", text: "Which treatments are you interested in? (Select all that apply)" },
      ]);
      // Reset staging selections when entering step 5
      setSelectedTreatments([]);
      setStep(5);
    } else {
      addMessages([
        {
          from: "bot",
          text: "Would you like to share any additional details before we connect you with our team?",
        },
      ]);
      setStep(6);
    }
  };

  // ── Confirm multi-select treatments and advance ───────────────────────────
  const handleTreatmentsConfirm = (skipSelection = false) => {
    setError("");
    const confirmed = skipSelection ? [] : selectedTreatments;
    setTreatments(confirmed);

    const userBubble =
      confirmed.length > 0
        ? confirmed.join(", ")
        : "I'm not sure yet";

    addMessages([
      { from: "user", text: userBubble },
      {
        from: "bot",
        text: "Would you like to share any additional details before we connect you with our team?",
      },
    ]);
    setStep(6);
  };

  const handleAdditionalSubmit = () => {
    setError("");
    const msg = inputVal.trim();
    setAdditionalMessage(msg);
    setInputVal("");
    addMessages([
      { from: "user", text: msg || "(No additional details)" },
      { from: "bot", text: "Here is a summary of your inquiry. Please review before continuing:" },
    ]);
    setStep(7);
  };

  // ── Edit handlers ─────────────────────────────────────────────────────────
  const handleEditFromSummary = (targetStep: Step) => {
    setError("");
    setPopupBlocked(false);

    const introMessages: ChatMessage[] = [];

    if (targetStep === 1) {
      introMessages.push({
        from: "bot",
        text: "Hello! 👋 Welcome to Skintillatingg. May I know your name?",
      });
      setInputVal(name);
    } else if (targetStep === 2) {
      introMessages.push(
        { from: "bot", text: "Hello! 👋 Welcome to Skintillatingg. May I know your name?" },
        { from: "user", text: name },
        { from: "bot", text: `Nice to meet you, ${name}! Could you share your mobile number so our team can assist you?` }
      );
      setInputVal(phone);
    } else if (targetStep === 3) {
      // Editing location
      introMessages.push(
        { from: "bot", text: "Hello! 👋 Welcome to Skintillatingg. May I know your name?" },
        { from: "user", text: name },
        { from: "bot", text: `Nice to meet you, ${name}! Could you share your mobile number so our team can assist you?` },
        { from: "user", text: phone },
        { from: "bot", text: `Thank you, ${name}! 📍 Which city or area are you located in?` }
      );
      setInputVal(location);
    } else if (targetStep === 4) {
      // Editing inquiry type
      introMessages.push(
        { from: "bot", text: "Hello! 👋 Welcome to Skintillatingg. May I know your name?" },
        { from: "user", text: name },
        { from: "bot", text: `Nice to meet you, ${name}! Could you share your mobile number so our team can assist you?` },
        { from: "user", text: phone },
        { from: "bot", text: `Thank you, ${name}! 📍 Which city or area are you located in?` },
        { from: "user", text: location },
        { from: "bot", text: "What can we help you with today?" }
      );
      setInquiryType("");
      setTreatments([]);
      setSelectedTreatments([]);
    } else if (targetStep === 5) {
      // Editing treatments
      introMessages.push(
        { from: "bot", text: "Hello! 👋 Welcome to Skintillatingg. May I know your name?" },
        { from: "user", text: name },
        { from: "bot", text: `Nice to meet you, ${name}! Could you share your mobile number so our team can assist you?` },
        { from: "user", text: phone },
        { from: "bot", text: `Thank you, ${name}! 📍 Which city or area are you located in?` },
        { from: "user", text: location },
        { from: "bot", text: "What can we help you with today?" },
        { from: "user", text: inquiryType as string },
        { from: "bot", text: "Which treatments are you interested in? (Select all that apply)" }
      );
      // Restore previous selections into staging so user can adjust them
      setSelectedTreatments([...treatments]);
      setTreatments([]);
    } else if (targetStep === 6) {
      // Editing additional message
      introMessages.push(
        { from: "bot", text: "Hello! 👋 Welcome to Skintillatingg. May I know your name?" },
        { from: "user", text: name },
        { from: "bot", text: `Nice to meet you, ${name}! Could you share your mobile number so our team can assist you?` },
        { from: "user", text: phone },
        { from: "bot", text: `Thank you, ${name}! 📍 Which city or area are you located in?` },
        { from: "user", text: location },
        { from: "bot", text: "What can we help you with today?" },
        { from: "user", text: inquiryType as string }
      );
      if (treatments.length > 0) {
        introMessages.push(
          { from: "bot", text: "Which treatments are you interested in? (Select all that apply)" },
          { from: "user", text: treatments.join(", ") }
        );
      }
      introMessages.push({
        from: "bot",
        text: "Would you like to share any additional details before we connect you with our team?",
      });
      setInputVal(additionalMessage);
    }

    setMessages(introMessages);
    setStep(targetStep);
  };

  // ── WhatsApp Redirect ─────────────────────────────────────────────────────
  const handleSubmitToWhatsApp = () => {
    if (!name.trim()) {
      setError("Name is missing. Please go back and enter your name.");
      return;
    }
    if (!validatePhone(phone)) {
      setError("Invalid phone number. Please go back and correct it.");
      return;
    }
    if (!location.trim()) {
      setError("Location is missing. Please go back and enter your city or area.");
      return;
    }
    if (!inquiryType) {
      setError("Inquiry type is missing. Please go back and select one.");
      return;
    }

    setError("");
    const message = buildWhatsAppMessage(
      name,
      phone,
      location,
      inquiryType as InquiryType,
      treatments,
      additionalMessage
    );
    const encoded = encodeURIComponent(message);
    const url = `https://wa.me/${SKINTILLATINGG_WHATSAPP}?text=${encoded}`;
    setWhatsappUrl(url);

    const newWindow = window.open(url, "_blank", "noopener,noreferrer");
    if (!newWindow || newWindow.closed || typeof newWindow.closed === "undefined") {
      setPopupBlocked(true);
    }
  };

  // ── Reset ─────────────────────────────────────────────────────────────────
  const handleRestart = () => {
    setStep(1);
    setName("");
    setPhone("");
    setLocation("");
    setInquiryType("");
    setTreatments([]);
    setSelectedTreatments([]);
    setAdditionalMessage("");
    setInputVal("");
    setError("");
    setPopupBlocked(false);
    setWhatsappUrl("");
    setMessages([
      {
        from: "bot",
        text: "Hello! 👋 Welcome to Skintillatingg. May I know your name?",
      },
    ]);
  };

  // ── Key handler for text inputs ───────────────────────────────────────────
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (step === 1) handleNameSubmit();
      else if (step === 2) handlePhoneSubmit();
      else if (step === 3) handleLocationSubmit();
      else if (step === 6) handleAdditionalSubmit();
    }
  };

  // ── Derived: is consultation (skip optional) ──────────────────────────────
  const isConsultation = inquiryType === "Book a Consultation";
  const canContinueWithoutSelection = isConsultation;

  // ═════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═════════════════════════════════════════════════════════════════════════
  return (
    <>
      {/* ── Floating Button ─────────────────────────────────────────────── */}
      <button
        id="whatsapp-widget-button"
        onClick={toggleOpen}
        className="wa-widget-button"
        aria-label="Chat with Skintillatingg on WhatsApp"
        title="Chat with Skintillatingg on WhatsApp"
      >
        {isOpen ? (
          <CloseIcon className="w-6 h-6" />
        ) : (
          <WhatsAppIcon className="w-7 h-7" />
        )}
      </button>

      {/* ── Chat Window ─────────────────────────────────────────────────── */}
      {isOpen && (
        <div
          id="whatsapp-widget-window"
          className="wa-widget-window"
          role="dialog"
          aria-label="WhatsApp Chat with Skintillatingg"
          aria-modal="true"
        >
          {/* Header */}
          <div className="wa-widget-header">
            <div className="flex items-center gap-3 min-w-0">
              <div className="wa-widget-avatar">
                <Image
                  src="/logo-icon-cropped.png"
                  alt="Skintillatingg Logo"
                  width={40}
                  height={40}
                  className="w-[80%] h-auto object-contain"
                />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-[15px] text-white font-medium leading-tight truncate">
                  Skintillatingg
                </h3>
                <p className="text-[11px] text-white/70 font-sans leading-tight">
                  Typically replies within minutes
                </p>
              </div>
            </div>
            <button
              onClick={toggleOpen}
              className="wa-widget-close-btn"
              aria-label="Close chat"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Chat Body */}
          <div className="wa-widget-body">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`wa-bubble ${
                  msg.from === "bot" ? "wa-bubble-in" : "wa-bubble-out"
                }`}
              >
                <p className="text-[13px] leading-relaxed whitespace-pre-wrap">
                  {msg.text}
                </p>
              </div>
            ))}

            {/* ── Step 3: City & State Location Selection ───────────────── */}
            {step === 3 && (
              <div className="wa-location-picker">
                <div className="wa-location-header">
                  <span className="wa-location-header-label">
                    {inputVal.trim() ? "Matching Cities" : "Popular Cities"}
                  </span>
                  <span className="wa-location-count">
                    {locationResults.length} found
                  </span>
                </div>

                {locationResults.length > 0 ? (
                  <div className="wa-location-list">
                    {locationResults.map((loc) => (
                      <button
                        key={`${loc.city}-${loc.state}`}
                        type="button"
                        onClick={() => handleSelectLocation(loc)}
                        className="wa-location-item"
                      >
                        <div className="wa-location-main">
                          <LocationPinIcon className="w-3.5 h-3.5 text-[#C9A227] flex-shrink-0" />
                          <span className="wa-location-city">{loc.city}</span>
                        </div>
                        <span className="wa-location-state">{loc.state}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="wa-location-empty">
                    <p>
                      No exact city match found for &ldquo;{inputVal}&rdquo;. You can still press send to continue with this location.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* ── Step 4: Inquiry Options ───────────────────────────────── */}
            {step === 4 && (
              <div className="wa-options-grid">
                {INQUIRY_OPTIONS.map((option) => (
                  <button
                    key={option}
                    onClick={() => handleInquirySelect(option)}
                    className="wa-option-btn"
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}

            {/* ── Step 5: Multi-select Treatment Options ────────────────── */}
            {step === 5 && (
              <div className="wa-treatment-select">
                <div className="wa-options-grid">
                  {getTreatmentOptions().map((t) => {
                    const isSelected = selectedTreatments.includes(t);
                    return (
                      <button
                        key={t}
                        onClick={() => toggleTreatment(t)}
                        className={`wa-option-btn wa-option-check ${
                          isSelected ? "wa-option-check--selected" : ""
                        }`}
                        aria-pressed={isSelected}
                      >
                        <span className="wa-check-indicator">
                          {isSelected && <CheckIcon className="w-3 h-3" />}
                        </span>
                        <span className="wa-check-label">{t}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Continue button */}
                <div className="wa-treatment-footer">
                  <button
                    onClick={() => handleTreatmentsConfirm(false)}
                    disabled={!canContinueWithoutSelection && selectedTreatments.length === 0}
                    className="wa-continue-btn"
                    id="wa-treatment-continue"
                  >
                    {selectedTreatments.length > 0
                      ? `Continue (${selectedTreatments.length} selected)`
                      : "Continue"}
                  </button>
                  {canContinueWithoutSelection && (
                    <button
                      onClick={() => handleTreatmentsConfirm(true)}
                      className="wa-restart-btn"
                    >
                      I&apos;m not sure yet — skip
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* ── Step 7: Summary ───────────────────────────────────────── */}
            {step === 7 && (
              <div className="wa-summary">
                <div className="wa-summary-card">
                  <div className="wa-summary-row">
                    <span className="wa-summary-label">Name</span>
                    <div className="wa-summary-value-row">
                      <span>{name}</span>
                      <button
                        onClick={() => handleEditFromSummary(1)}
                        className="wa-edit-btn"
                        aria-label="Edit name"
                      >
                        <EditIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="wa-summary-row">
                    <span className="wa-summary-label">Mobile</span>
                    <div className="wa-summary-value-row">
                      <span>{phone}</span>
                      <button
                        onClick={() => handleEditFromSummary(2)}
                        className="wa-edit-btn"
                        aria-label="Edit mobile number"
                      >
                        <EditIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="wa-summary-row">
                    <span className="wa-summary-label">Location</span>
                    <div className="wa-summary-value-row">
                      <span>{location}</span>
                      <button
                        onClick={() => handleEditFromSummary(3)}
                        className="wa-edit-btn"
                        aria-label="Edit location"
                      >
                        <EditIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="wa-summary-row">
                    <span className="wa-summary-label">Inquiry</span>
                    <div className="wa-summary-value-row">
                      <span>{inquiryType}</span>
                      <button
                        onClick={() => handleEditFromSummary(4)}
                        className="wa-edit-btn"
                        aria-label="Edit inquiry type"
                      >
                        <EditIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  {treatments.length > 0 && (
                    <div className="wa-summary-row">
                      <span className="wa-summary-label">
                        Treatment{treatments.length > 1 ? "s" : ""}
                      </span>
                      <div className="wa-summary-value-row">
                        <span className="wa-summary-msg">
                          {treatments.join(", ")}
                        </span>
                        <button
                          onClick={() => handleEditFromSummary(5)}
                          className="wa-edit-btn"
                          aria-label="Edit treatments"
                        >
                          <EditIcon className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                  {additionalMessage && (
                    <div className="wa-summary-row">
                      <span className="wa-summary-label">Message</span>
                      <div className="wa-summary-value-row">
                        <span className="wa-summary-msg">{additionalMessage}</span>
                        <button
                          onClick={() => handleEditFromSummary(6)}
                          className="wa-edit-btn"
                          aria-label="Edit message"
                        >
                          <EditIcon className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {error && (
                  <p className="wa-error" role="alert">
                    {error}
                  </p>
                )}

                <button
                  onClick={handleSubmitToWhatsApp}
                  className="wa-submit-btn"
                  id="whatsapp-widget-submit"
                >
                  <WhatsAppIcon className="w-5 h-5" />
                  Continue to WhatsApp
                </button>

                {popupBlocked && whatsappUrl && (
                  <div className="wa-fallback">
                    <p className="text-[12px] text-amber-300 mb-2">
                      Your browser blocked the new tab. Use the link below:
                    </p>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="wa-fallback-link"
                    >
                      Open WhatsApp →
                    </a>
                  </div>
                )}

                <button
                  onClick={handleRestart}
                  className="wa-restart-btn"
                >
                  Start a new inquiry
                </button>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* ── Input Area (steps 1, 2, 3, 6) ───────────────────────────── */}
          {(step === 1 || step === 2 || step === 3 || step === 6) && (
            <div className="wa-widget-input-area">
              {error && (
                <p className="wa-error wa-error-inline" role="alert">
                  {error}
                </p>
              )}
              <div className="wa-input-row">
                {step === 6 ? (
                  <textarea
                    ref={textareaRef}
                    value={inputVal}
                    onChange={(e) => {
                      setInputVal(e.target.value);
                      setError("");
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="Type your message (optional)..."
                    className="wa-textarea"
                    rows={2}
                    aria-label="Additional message"
                  />
                ) : (
                  <input
                    ref={inputRef}
                    type={step === 2 ? "tel" : "text"}
                    value={inputVal}
                    onChange={(e) => {
                      setInputVal(e.target.value);
                      setError("");
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder={
                      step === 1
                        ? "Enter your name..."
                        : step === 2
                        ? "Enter mobile number..."
                        : "Search city or type your area..."
                    }
                    className="wa-input"
                    aria-label={
                      step === 1
                        ? "Your name"
                        : step === 2
                        ? "Your mobile number"
                        : "Your city or area"
                    }
                    autoComplete={step === 2 ? "tel" : step === 1 ? "name" : "address-level2"}
                  />
                )}
                <button
                  onClick={() => {
                    if (step === 1) handleNameSubmit();
                    else if (step === 2) handlePhoneSubmit();
                    else if (step === 3) handleLocationSubmit();
                    else if (step === 6) handleAdditionalSubmit();
                  }}
                  className="wa-send-btn"
                  aria-label="Send"
                >
                  <SendIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
