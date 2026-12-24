export const SKINTILLATINGG_WHATSAPP = "918669813636";

/**
 * Validates a 10-digit Indian mobile number (with optional +91 prefix).
 */
export function validateIndianPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-()]/g, "");
  return /^(\+91)?[6-9]\d{9}$/.test(cleaned);
}

export interface WhatsAppInquiryParams {
  name: string;
  phone: string;
  location?: string;
  email?: string;
  inquiryType: string;
  treatments?: string[];
  message?: string;
  preferredDate?: string;
  preferredTime?: string;
  age?: string;
  gender?: string;
}

/**
 * Formats a standardized WhatsApp inquiry message matching the primary
 * WhatsApp chat widget format.
 */
export function buildWhatsAppInquiryMessage({
  name,
  phone,
  location,
  email,
  inquiryType,
  treatments = [],
  message = "",
  preferredDate,
  preferredTime,
  age,
  gender,
}: WhatsAppInquiryParams): string {
  const treatmentBlock =
    treatments.length > 0
      ? treatments.map((t) => `• ${t}`).join("\n")
      : "Not Specified";
  const messageLine = message.trim() || "Not Provided";

  const customerLines = [
    `Name: ${name.trim()}`,
    `Mobile Number: ${phone.trim()}`,
    ...(email?.trim() ? [`Email: ${email.trim()}`] : []),
    ...(location?.trim() ? [`Location: ${location.trim()}`] : []),
    ...(age?.trim() ? [`Age: ${age.trim()}`] : []),
    ...(gender?.trim() ? [`Gender: ${gender.trim()}`] : []),
  ].join("\n");

  const scheduleLines = [
    ...(preferredDate?.trim() ? [`Preferred Date: ${preferredDate.trim()}`] : []),
    ...(preferredTime?.trim() ? [`Preferred Time: ${preferredTime.trim()}`] : []),
  ];

  const scheduleBlock =
    scheduleLines.length > 0 ? `\n${scheduleLines.join("\n")}` : "";

  return `SKINTILLATINGG — WEBSITE INQUIRY

Inquiry Platform: Website

Customer Details
${customerLines}

Inquiry Type: ${inquiryType}${scheduleBlock}
Interested Treatments:
${treatmentBlock}

Additional Message:
${messageLine}

Please assist this customer with their inquiry.`;
}

export function getWhatsAppUrl(message: string): string {
  return `https://wa.me/${SKINTILLATINGG_WHATSAPP}?text=${encodeURIComponent(message)}`;
}
