/**
 * The Website content screen's rules and words, the same as the backend's
 * (backend/src/website/website-rules.ts).
 */

export const QUOTE_MAX = 400;
export const HOME_TESTIMONIALS = 3;

export type TestimonialForm = {
  quote: string;
  name: string;
  role: string;
  company: string;
  showOnHome: boolean;
  showOnCaseStudy: boolean;
};

export const emptyTestimonial: TestimonialForm = {
  quote: "",
  name: "",
  role: "",
  company: "",
  showOnHome: true,
  showOnCaseStudy: false,
};

export type TestimonialErrors = Partial<Record<keyof TestimonialForm, string>>;

const tooLong = (max: number) => `Keep this under ${max} characters`;

/** What is wrong with the form, field by field. Empty when it can be saved. */
export function testimonialErrors(form: TestimonialForm): TestimonialErrors {
  const errors: TestimonialErrors = {};
  const quote = form.quote.trim();
  if (!quote) errors.quote = "Write the quote";
  else if (quote.length > QUOTE_MAX) errors.quote = tooLong(QUOTE_MAX);
  const name = form.name.trim();
  if (!name) errors.name = "Enter the client's name";
  else if (name.length > 120) errors.name = tooLong(120);
  if (form.role.trim().length > 120) errors.role = tooLong(120);
  if (form.company.trim().length > 160) errors.company = tooLong(160);
  return errors;
}

/** A full web address: https:// (or http://) and a domain with a dot. */
export function isWebAddress(text: string): boolean {
  try {
    const url = new URL(text.trim());
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      url.hostname.includes(".")
    );
  } catch {
    return false;
  }
}

export const LINK_ERROR = "Enter a full web address starting with https://";

/** "Shows on Home and Case Studies", or "Not shown on the website". */
export function placesOf(testimonial: {
  showOnHome: boolean;
  showOnCaseStudy: boolean;
}): ("HOME" | "CASE_STUDY")[] {
  return [
    ...(testimonial.showOnHome ? (["HOME"] as const) : []),
    ...(testimonial.showOnCaseStudy ? (["CASE_STUDY"] as const) : []),
  ];
}

// ---------------------------------------------------------------- partners

/** A logo: PNG, JPEG or WebP, at most 1 MB. */
export const LOGO_MAX_BYTES = 1024 * 1024;
export const LOGO_ACCEPT = "image/png,image/jpeg,image/webp";
const LOGO_TYPES = LOGO_ACCEPT.split(",");
export const TAGLINE_MAX = 80;
export const DESCRIPTION_MAX = 300;

export type PartnerForm = {
  name: string;
  websiteUrl: string;
  tagline: string;
  description: string;
  shown: boolean;
};

export const emptyPartner: PartnerForm = {
  name: "",
  websiteUrl: "https://",
  tagline: "",
  description: "",
  shown: true,
};

export type PartnerErrors = Partial<Record<keyof PartnerForm | "logo", string>>;

/**
 * What is wrong with the form, field by field. `logo` is the picked file;
 * `hasLogo` says whether the partner already has one (when editing).
 */
export function partnerErrors(
  form: PartnerForm,
  logo: File | null,
  hasLogo: boolean,
): PartnerErrors {
  const errors: PartnerErrors = {};
  const name = form.name.trim();
  if (!name) errors.name = "Enter the partner's name";
  else if (name.length > 120) errors.name = tooLong(120);
  if (!isWebAddress(form.websiteUrl)) errors.websiteUrl = LINK_ERROR;
  else if (form.websiteUrl.trim().length > 500)
    errors.websiteUrl = tooLong(500);
  if (form.tagline.trim().length > TAGLINE_MAX) {
    errors.tagline = tooLong(TAGLINE_MAX);
  }
  if (form.description.trim().length > DESCRIPTION_MAX) {
    errors.description = tooLong(DESCRIPTION_MAX);
  }
  if (logo) {
    if (!LOGO_TYPES.includes(logo.type)) {
      errors.logo = "The logo must be a PNG, JPG or WebP image";
    } else if (logo.size > LOGO_MAX_BYTES) {
      errors.logo = "The logo must be 1 MB or smaller";
    }
  } else if (!hasLogo) {
    errors.logo = "Add the partner's logo";
  }
  return errors;
}

/** The form as the backend takes it: text fields and the logo, if picked. */
export function partnerFormData(
  form: PartnerForm,
  logo: File | null,
): FormData {
  const data = new FormData();
  data.set("name", form.name.trim());
  data.set("websiteUrl", form.websiteUrl.trim());
  data.set("tagline", form.tagline.trim());
  data.set("description", form.description.trim());
  data.set("shown", String(form.shown));
  if (logo) data.set("logo", logo);
  return data;
}
