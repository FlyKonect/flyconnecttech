import { readFile } from 'node:fs/promises';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuditService } from '../audit/audit.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SettingsService } from '../settings/settings.service.js';
import type { UploadedFile } from '../uploads/file-storage.service.js';
import { HEAD_BYTES } from '../uploads/upload-rules.js';
import {
  checkLogo,
  HOME_TESTIMONIALS,
  LOGO_MAX_BYTES,
  LOGO_NEEDED,
  logoPath,
  type PartnerInput,
  type PublicPartner,
  type PublicTestimonial,
  type TestimonialInput,
  type WebsiteContent,
} from './website-rules.js';

const PUBLIC_FIELDS = {
  id: true,
  quote: true,
  name: true,
  role: true,
  company: true,
} as const;

/** Newest first; the id keeps the order fixed when two share a time. */
const NEWEST = [{ createdAt: 'desc' as const }, { id: 'asc' as const }];

const PARTNER_FIELDS = {
  id: true,
  name: true,
  websiteUrl: true,
  tagline: true,
  description: true,
  updatedAt: true,
} as const;

/** The website's order: by position, then oldest first. */
const IN_ORDER = [
  { position: 'asc' as const },
  { createdAt: 'asc' as const },
  { id: 'asc' as const },
];

/** A partner as the website shows it, with its logo's address. */
const asPublicPartner = ({
  updatedAt,
  ...partner
}: {
  id: string;
  name: string;
  websiteUrl: string;
  tagline: string | null;
  description: string | null;
  updatedAt: Date;
}): PublicPartner => ({
  ...partner,
  logoUrl: logoPath({ id: partner.id, updatedAt }),
});

/**
 * The uploaded logo, checked (checkLogo), or null when none was sent.
 * A file over the limit is refused before it is read.
 */
async function readLogo(
  file: UploadedFile | undefined,
): Promise<{ bytes: Uint8Array<ArrayBuffer>; type: string } | null> {
  if (!file) return null;
  const bytes =
    file.size > LOGO_MAX_BYTES ? Buffer.alloc(0) : await readFile(file.path);
  const result = checkLogo({
    name: file.originalname,
    browserType: file.mimetype,
    size: file.size,
    head: bytes.subarray(0, HEAD_BYTES),
  });
  if (!result.ok) {
    throw new BadRequestException({
      code: 'LOGO_NOT_ACCEPTED',
      message: result.reason,
    });
  }
  return { bytes: new Uint8Array(bytes), type: result.contentType };
}

/**
 * Website content: the testimonials and the live-project link that the
 * public website shows, managed by super admins and admins.
 */
@Injectable()
export class WebsiteService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: SettingsService,
    private readonly audit: AuditService,
  ) {}

  /** What the public website shows (GET /website). */
  async publicContent(): Promise<WebsiteContent> {
    const [website, home, caseStudy, partners] = await Promise.all([
      this.settings.getWebsite(),
      this.prisma.testimonial.findMany({
        where: { showOnHome: true },
        orderBy: NEWEST,
        take: HOME_TESTIMONIALS,
        select: PUBLIC_FIELDS,
      }),
      this.prisma.testimonial.findFirst({
        where: { showOnCaseStudy: true },
        orderBy: NEWEST,
        select: PUBLIC_FIELDS,
      }),
      this.prisma.partner.findMany({
        where: { shown: true },
        orderBy: IN_ORDER,
        select: PARTNER_FIELDS,
      }),
    ]);
    return {
      liveProjectUrl: website.liveProjectUrl,
      home: home satisfies PublicTestimonial[],
      caseStudy,
      partners: partners.map(asPublicPartner),
    };
  }

  /** The Website content screen: the link, testimonials and partners. */
  async teamView() {
    const [website, testimonials, partners] = await Promise.all([
      this.settings.getWebsite(),
      this.prisma.testimonial.findMany({
        orderBy: NEWEST,
        select: {
          ...PUBLIC_FIELDS,
          showOnHome: true,
          showOnCaseStudy: true,
          createdAt: true,
          createdBy: { select: { name: true } },
        },
      }),
      this.prisma.partner.findMany({
        orderBy: IN_ORDER,
        select: {
          ...PARTNER_FIELDS,
          shown: true,
          createdBy: { select: { name: true } },
        },
      }),
    ]);
    return {
      liveProjectUrl: website.liveProjectUrl,
      testimonials: testimonials.map(({ createdBy, ...testimonial }) => ({
        ...testimonial,
        addedBy: createdBy?.name ?? null,
      })),
      partners: partners.map(({ createdBy, shown, ...partner }) => ({
        ...asPublicPartner(partner),
        shown,
        addedBy: createdBy?.name ?? null,
      })),
    };
  }

  async saveLink(actorId: string, liveProjectUrl: string) {
    return this.settings.saveWebsite(actorId, { liveProjectUrl });
  }

  async add(actorId: string, input: TestimonialInput) {
    return this.prisma.$transaction(async (tx) => {
      const created = await tx.testimonial.create({
        data: { ...input, createdById: actorId },
        select: { id: true },
      });
      await this.audit.record(
        {
          actorId,
          action: 'testimonial.added',
          entityType: 'testimonial',
          entityId: created.id,
          data: input,
        },
        tx,
      );
      return created;
    });
  }

  async update(actorId: string, id: string, input: TestimonialInput) {
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.testimonial.findUnique({
        where: { id },
        select: {
          quote: true,
          name: true,
          role: true,
          company: true,
          showOnHome: true,
          showOnCaseStudy: true,
        },
      });
      if (!before) throw new NotFoundException();
      await tx.testimonial.update({ where: { id }, data: input });
      await this.audit.record(
        {
          actorId,
          action: 'testimonial.changed',
          entityType: 'testimonial',
          entityId: id,
          data: { from: before, to: input },
        },
        tx,
      );
      return { id };
    });
  }

  async remove(actorId: string, id: string) {
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.testimonial.findUnique({
        where: { id },
        select: { quote: true, name: true, company: true },
      });
      if (!before) throw new NotFoundException();
      await tx.testimonial.delete({ where: { id } });
      await this.audit.record(
        {
          actorId,
          action: 'testimonial.removed',
          entityType: 'testimonial',
          entityId: id,
          data: before,
        },
        tx,
      );
      return { ok: true };
    });
  }

  // -------------------------------------------------------------- partners

  /** A new partner goes last. The logo is needed. */
  async addPartner(
    actorId: string,
    input: PartnerInput,
    file: UploadedFile | undefined,
  ) {
    const logo = await readLogo(file);
    if (!logo) {
      throw new BadRequestException({
        code: 'LOGO_NEEDED',
        message: LOGO_NEEDED,
      });
    }
    return this.prisma.$transaction(async (tx) => {
      const last = await tx.partner.aggregate({ _max: { position: true } });
      const created = await tx.partner.create({
        data: {
          ...input,
          logo: logo.bytes,
          logoType: logo.type,
          position: (last._max.position ?? -1) + 1,
          createdById: actorId,
        },
        select: { id: true },
      });
      await this.audit.record(
        {
          actorId,
          action: 'partner.added',
          entityType: 'partner',
          entityId: created.id,
          data: input,
        },
        tx,
      );
      return created;
    });
  }

  /** Saves the details, and the logo when a new one is sent. */
  async updatePartner(
    actorId: string,
    id: string,
    input: PartnerInput,
    file: UploadedFile | undefined,
  ) {
    const logo = await readLogo(file);
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.partner.findUnique({
        where: { id },
        select: {
          name: true,
          websiteUrl: true,
          tagline: true,
          description: true,
          shown: true,
        },
      });
      if (!before) throw new NotFoundException();
      await tx.partner.update({
        where: { id },
        data: {
          ...input,
          ...(logo ? { logo: logo.bytes, logoType: logo.type } : {}),
        },
      });
      await this.audit.record(
        {
          actorId,
          action: 'partner.changed',
          entityType: 'partner',
          entityId: id,
          data: { from: before, to: { ...input, newLogo: Boolean(logo) } },
        },
        tx,
      );
      return { id };
    });
  }

  /** One place earlier or later on the website. At either end: no change. */
  async movePartner(actorId: string, id: string, direction: 'up' | 'down') {
    return this.prisma.$transaction(async (tx) => {
      const partners = await tx.partner.findMany({
        orderBy: IN_ORDER,
        select: { id: true, name: true },
      });
      const from = partners.findIndex((partner) => partner.id === id);
      if (from === -1) throw new NotFoundException();
      const to = direction === 'up' ? from - 1 : from + 1;
      if (to < 0 || to >= partners.length) return { ok: true };
      [partners[from], partners[to]] = [partners[to], partners[from]];
      for (const [position, partner] of partners.entries()) {
        await tx.partner.update({
          where: { id: partner.id },
          data: { position },
        });
      }
      await this.audit.record(
        {
          actorId,
          action: 'partner.moved',
          entityType: 'partner',
          entityId: id,
          data: { name: partners[to].name, direction },
        },
        tx,
      );
      return { ok: true };
    });
  }

  async removePartner(actorId: string, id: string) {
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.partner.findUnique({
        where: { id },
        select: { name: true, websiteUrl: true },
      });
      if (!before) throw new NotFoundException();
      await tx.partner.delete({ where: { id } });
      await this.audit.record(
        {
          actorId,
          action: 'partner.removed',
          entityType: 'partner',
          entityId: id,
          data: before,
        },
        tx,
      );
      return { ok: true };
    });
  }

  /** A partner's logo, for the website and the team screen. */
  async partnerLogo(id: string) {
    const partner = await this.prisma.partner.findUnique({
      where: { id },
      select: { logo: true, logoType: true },
    });
    if (!partner) throw new NotFoundException();
    return partner;
  }
}
