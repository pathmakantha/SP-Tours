// Placeholder contact number — replace with the real business WhatsApp number
// (or set NEXT_PUBLIC_WHATSAPP_NUMBER) before going live.
export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "94770000000";

// Placeholder contact details — replace with the real ones before going live.
export const CONTACT_PHONE = "+94 77 000 0000";
export const CONTACT_TEL = "+94770000000";
export const CONTACT_EMAIL = "hello@sptours.lk";

// Published "from" prices per trip shape (starter id → display string, e.g.
// "from LKR 190,000"). Smart Match shows these when set; shapes without one
// show the costed-quote promise instead. Only add prices you will honour.
export const SHAPE_PRICES: Partial<Record<string, string>> = {};
