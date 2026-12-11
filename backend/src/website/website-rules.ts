import { z } from 'zod';
import { checkFile } from '../uploads/upload-rules.js';

/**
 * Website content (testimonials, partners and the live-project link): the
 * input rules and the shapes the routes answer with. The team screen shows
 * the same wording (frontend/src/lib/team/website-content.ts).
 */

/** Home shows this many testimonials; Case Studies shows one. */
export const HOME_TESTIMONIALS = 3;
export const QUOTE_MAX = 400;

const required = (message: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, message)
    .max(max, `Keep this under ${max} characters`);

/** Empty means "not given": saved as null. */
const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters`)
    .optional()
    .transform((value) => value || null);

export const testimonialSchema = z.object({
  quote: required('Write the quote', QUOTE_MAX),
  name: required("Enter the client's name", 120),
  role: optional(120),
  company: optional(160),
  showOnHome: z.boolean(),
  showOnCaseStudy: z.boolean(),
});
export type TestimonialInput = z.output<typeof testimonialSchema>;

/** A full web address: https:// (or http://) and a domain with a dot. */
export function isWebAddress(text: string): boolean {
  try {
    const url = new URL(text);
    return (
      (url.protocol === 'https:' || url.protocol === 'http:') &&
      url.hostname.includes('.')
    );
  } catch {
    return false;
  }
}

export const linkSchema = z.object({
  liveProjectUrl: z
    .string()
    .trim()
    .max(500, 'Keep this under 500 characters')
    .refine(isWebAddress, 'Enter a full web address starting with https://'),
});

/** A testimonial as the public website shows it. */
export type PublicTestimonial = {
  id: string;
  quote: string;
  name: string;
  role: string | null;
  company: string | null;
};

// ---------------------------------------------------------------- partners

/** A logo is a small public image: PNG, JPEG or WebP, at most 1 MB. */
export const LOGO_MAX_BYTES = 1024 * 1024;
export const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const LOGO_NEEDED = "Add the partner's logo";
const LOGO_WRONG_TYPE = 'The logo must be a PNG, JPG or WebP image';
const LOGO_TOO_BIG = 'The logo must be 1 MB or smaller';

/** Fields from a multipart form arrive as text: "true" or "false". */
const flag = z
  .union([z.boolean(), z.literal('true'), z.literal('false')])
  .transform((value) => value === true || value === 'true');

/** The Add partner and Edit partner forms (multipart, with the logo). */
export const partnerSchema = z.object({
  name: required("Enter the partner's name", 120),
  websiteUrl: z
    .string()
    .trim()
    .max(500, 'Keep this under 500 characters')
    .refine(isWebAddress, 'Enter a full web address starting with https://'),
  tagline: optional(80),
  description: optional(300),
  shown: flag,
});
export type PartnerInput = z.output<typeof partnerSchema>;

export const moveSchema = z.object({ direction: z.enum(['up', 'down']) });

/**
 * Checks an uploaded logo: one of LOGO_TYPES (by name, the browser's type
 * and its first bytes, as for every upload) and at most LOGO_MAX_BYTES.
 * SVG is refused: it can carry scripts.
 */
export function checkLogo(file: {
  name: string;
  browserType: string;
  size: number;
  head: Buffer;
}): { ok: true; contentType: string } | { ok: false; reason: string } {
  if (file.size > LOGO_MAX_BYTES) return { ok: false, reason: LOGO_TOO_BIG };
  const result = checkFile(file);
  if (!result.ok || !LOGO_TYPES.includes(result.contentType)) {
    return { ok: false, reason: LOGO_WRONG_TYPE };
  }
  return { ok: true, contentType: result.contentType };
}

/**
 * The logo's address on the backend. It changes when the partner is saved,
 * so browsers may keep a logo for a year and still get a new one at once.
 */
export function logoPath(partner: { id: string; updatedAt: Date }): string {
  return `/website/partners/${partner.id}/logo?v=${partner.updatedAt.getTime()}`;
}

/** A partner as the public website shows it. */
export type PublicPartner = {
  id: string;
  name: string;
  websiteUrl: string;
  tagline: string | null;
  description: string | null;
  /** On the backend: logoPath(). */
  logoUrl: string;
};

/** GET /website: what the public website shows. */
export type WebsiteContent = {
  liveProjectUrl: string;
  /** The newest ones ticked for Home, at most HOME_TESTIMONIALS. */
  home: PublicTestimonial[];
  /** The newest one ticked for Case Studies. */
  caseStudy: PublicTestimonial | null;
  /** Shown partners in the website's order (Home and About Us). */
  partners: PublicPartner[];
};
