import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { InvitationsService } from '../../src/accounts/invitations.service.js';
import { AppModule } from '../../src/app.module.js';
import { configureApp } from '../../src/app.setup.js';
import {
  EmailService,
  type OutgoingEmail,
} from '../../src/email/email.service.js';
import type { Role } from '../../src/generated/prisma/client.js';
import { PrismaService } from '../../src/prisma/prisma.service.js';
import { secretFromUri, totp } from '../totp.js';

// Website content on a real database: the testimonials, the partners and
// the live-project link that super admins and admins manage, and what the
// public website gets from GET /website.

const DOMAIN = '@website.test';
const PASSWORD = 'Skyline-2027';
const ORIGIN = 'http://localhost:3001';
const DEFAULT_LINK = 'https://dev.flyconnect.co.uk';
const sent: OutgoingEmail[] = [];

let app: NestExpressApplication;
let prisma: PrismaService;
let invitations: InvitationsService;

const http = () => request(app.getHttpServer());
let counter = 0;
const uniqueEmail = (label: string) =>
  `${label}-${Date.now()}-${counter++}${DOMAIN}`;

function cookieFrom(response: request.Response): string {
  const raw = response.headers['set-cookie'] as unknown as string[] | undefined;
  if (!raw?.length) throw new Error('No cookie was set.');
  return raw.map((cookie) => cookie.split(';')[0]).join('; ');
}

type Person = { id: string; email: string; cookie: string };

async function person(
  role: Role,
  name: string,
  company?: string,
): Promise<Person> {
  const email = uniqueEmail(role.toLowerCase());
  const { userId } = await invitations.inviteUser(
    { name, email, role, company, jobTitle: 'Tester' },
    null,
  );
  const invitation = [...sent].reverse().find((item) => item.to === email);
  const token = JSON.stringify(invitation?.template.props).match(
    /\/invite\/([A-Za-z0-9_-]{43})/,
  )![1];
  await http()
    .post(`/accounts/invitations/${token}/accept`)
    .send({ name, password: PASSWORD })
    .expect(200);
  const signedIn = await http()
    .post('/api/auth/sign-in/email')
    .set('Origin', ORIGIN)
    .send({ email, password: PASSWORD })
    .expect(200);
  let cookie = cookieFrom(signedIn);
  if (role !== 'CUSTOMER') {
    const enabled = await http()
      .post('/api/auth/two-factor/enable')
      .set('Origin', ORIGIN)
      .set('Cookie', cookie)
      .send({ password: PASSWORD })
      .expect(200);
    const verified = await http()
      .post('/api/auth/two-factor/verify-totp')
      .set('Origin', ORIGIN)
      .set('Cookie', cookie)
      .send({ code: totp(secretFromUri(enabled.body.totpURI)) })
      .expect(200);
    if (verified.headers['set-cookie']) cookie = cookieFrom(verified);
  }
  return { id: userId, email, cookie };
}

const as = (who: Person) => ({
  get: (path: string) => http().get(path).set('Cookie', who.cookie),
  post: (path: string, body: object = {}) =>
    http().post(path).set('Cookie', who.cookie).send(body),
  /** A multipart form, as the Add partner and Edit partner dialogs send it. */
  form: (
    path: string,
    fields: Record<string, string>,
    logo?: { bytes: Buffer; name: string; type: string },
  ) => {
    const call = http().post(path).set('Cookie', who.cookie);
    for (const [key, value] of Object.entries(fields)) call.field(key, value);
    if (logo) {
      call.attach('logo', logo.bytes, {
        filename: logo.name,
        contentType: logo.type,
      });
    }
    return call;
  },
});

const PNG = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.alloc(200, 7),
]);
const OTHER_PNG = Buffer.concat([PNG, Buffer.alloc(50, 9)]);
const pngLogo = (bytes = PNG) => ({
  bytes,
  name: 'logo.png',
  type: 'image/png',
});

const partner = (name: string, extra: Record<string, string> = {}) => ({
  name,
  websiteUrl: 'https://climateconsult.ca',
  tagline: 'A Canadian consulting firm',
  description: 'Supporting technical and government projects.',
  shown: 'true',
  ...extra,
});

type SitePartner = {
  id: string;
  name: string;
  tagline: string | null;
  logoUrl: string;
};

const testimonial = (quote: string, extra: object = {}) => ({
  quote,
  name: 'Sarah Mitchell',
  role: 'Managing director',
  company: 'Bluewave Holidays',
  showOnHome: true,
  showOnCaseStudy: false,
  ...extra,
});

let superAdmin: Person;
let admin: Person;
let manager: Person;
let developer: Person;
let customer: Person;

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(EmailService)
    .useValue({
      send: async (email: OutgoingEmail) => {
        sent.push(email);
      },
    })
    .compile();
  app = moduleRef.createNestApplication<NestExpressApplication>({
    bodyParser: false,
  });
  configureApp(app);
  await app.init();
  prisma = app.get(PrismaService);
  invitations = app.get(InvitationsService);

  // The public answer counts every testimonial and partner: start from none
  // (the migration added two partners).
  await prisma.testimonial.deleteMany({});
  await prisma.partner.deleteMany({});
  await prisma.setting.deleteMany({ where: { key: 'website' } });

  superAdmin = await person('SUPER_ADMIN', 'Hamza Siddiqui');
  admin = await person('ADMIN', 'Emma Clarke');
  manager = await person('MANAGER', 'Sofia Martins');
  developer = await person('DEVELOPER', 'Daniyal Ahmed');
  customer = await person('CUSTOMER', 'Sarah Mitchell', 'Bluewave Holidays');
});

afterAll(async () => {
  // Back to the defaults for the other test files.
  await prisma?.testimonial.deleteMany({});
  await prisma?.partner.deleteMany({});
  await prisma?.setting.deleteMany({ where: { key: 'website' } });
  await app?.close();
});

describe('who may manage website content', () => {
  it('super admins and admins; not managers, developers or customers', async () => {
    await as(superAdmin).get('/team/website').expect(200);
    await as(admin).get('/team/website').expect(200);
    for (const who of [manager, developer, customer]) {
      await as(who).get('/team/website').expect(403);
      await as(who)
        .post('/team/website/testimonials', testimonial('Not allowed.'))
        .expect(403);
      await as(who)
        .post('/team/website/link', { liveProjectUrl: 'https://a.example' })
        .expect(403);
    }
    await http().get('/team/website').expect(401);
    expect(await prisma.testimonial.count()).toBe(0);
  });
});

describe('testimonials', () => {
  it('the website gets the 3 newest for Home and the newest for Case Studies', async () => {
    // Five, a minute apart, oldest first.
    const ids: string[] = [];
    for (const [index, extra] of [
      { showOnCaseStudy: true },
      {},
      { showOnHome: false },
      { showOnCaseStudy: true },
      { showOnHome: false, showOnCaseStudy: false },
    ].entries()) {
      const { body } = await as(admin)
        .post(
          '/team/website/testimonials',
          testimonial(`Quote ${index + 1}`, extra),
        )
        .expect(201);
      await prisma.testimonial.update({
        where: { id: body.id },
        data: { createdAt: new Date(Date.UTC(2026, 10, 1, 9, index)) },
      });
      ids.push(body.id);
    }

    // No sign-in needed.
    const { body } = await http().get('/website').expect(200);
    expect(body.liveProjectUrl).toBe(DEFAULT_LINK);
    expect(body.home.map((t: { quote: string }) => t.quote)).toEqual([
      'Quote 4',
      'Quote 2',
      'Quote 1',
    ]);
    expect(body.caseStudy).toEqual({
      id: ids[3],
      quote: 'Quote 4',
      name: 'Sarah Mitchell',
      role: 'Managing director',
      company: 'Bluewave Holidays',
    });

    // The team sees all five, newest first, with who added them.
    const team = await as(superAdmin).get('/team/website').expect(200);
    expect(team.body.testimonials).toHaveLength(5);
    expect(team.body.testimonials[0]).toMatchObject({
      quote: 'Quote 5',
      showOnHome: false,
      showOnCaseStudy: false,
      addedBy: 'Emma Clarke',
    });
  });

  it('edits and removes, each with an audit entry', async () => {
    const { body } = await as(superAdmin)
      .post(
        '/team/website/testimonials',
        testimonial('  Fast and clear.  ', { role: '', company: '' }),
      )
      .expect(201);
    const saved = await prisma.testimonial.findUniqueOrThrow({
      where: { id: body.id },
    });
    expect(saved).toMatchObject({
      quote: 'Fast and clear.',
      role: null,
      company: null,
      createdById: superAdmin.id,
    });

    await as(admin)
      .post(
        `/team/website/testimonials/${body.id}`,
        testimonial('Fast, clear and friendly.', { showOnCaseStudy: true }),
      )
      .expect(200);
    expect(
      await prisma.testimonial.findUniqueOrThrow({ where: { id: body.id } }),
    ).toMatchObject({
      quote: 'Fast, clear and friendly.',
      showOnCaseStudy: true,
    });

    await as(admin)
      .post(`/team/website/testimonials/${body.id}/remove`)
      .expect(200);
    expect(
      await prisma.testimonial.findUnique({ where: { id: body.id } }),
    ).toBeNull();

    const audit = await prisma.auditLog.findMany({
      where: { entityType: 'testimonial', entityId: body.id },
      orderBy: { createdAt: 'asc' },
    });
    expect(audit.map((entry) => [entry.action, entry.actorId])).toEqual([
      ['testimonial.added', superAdmin.id],
      ['testimonial.changed', admin.id],
      ['testimonial.removed', admin.id],
    ]);

    // Gone: editing or removing it again is "not found".
    await as(admin)
      .post(`/team/website/testimonials/${body.id}`, testimonial('Again.'))
      .expect(404);
    await as(admin)
      .post(`/team/website/testimonials/${body.id}/remove`)
      .expect(404);
  });

  it('needs a quote and a name', async () => {
    const { body } = await as(admin)
      .post('/team/website/testimonials', testimonial(' ', { name: '' }))
      .expect(400);
    expect(JSON.stringify(body)).toContain('Write the quote');
    expect(JSON.stringify(body)).toContain("Enter the client's name");
  });
});

describe('the live-project link', () => {
  it('refuses a bad address, saves a good one with an audit entry', async () => {
    const bad = await as(admin)
      .post('/team/website/link', { liveProjectUrl: 'flyconnect.co.uk' })
      .expect(400);
    expect(JSON.stringify(bad.body)).toContain(
      'Enter a full web address starting with https://',
    );
    expect((await http().get('/website').expect(200)).body.liveProjectUrl).toBe(
      DEFAULT_LINK,
    );

    await as(admin)
      .post('/team/website/link', {
        liveProjectUrl: ' https://flyconnect.co.uk ',
      })
      .expect(200);
    expect((await http().get('/website').expect(200)).body.liveProjectUrl).toBe(
      'https://flyconnect.co.uk',
    );
    expect(
      (await as(superAdmin).get('/team/website').expect(200)).body
        .liveProjectUrl,
    ).toBe('https://flyconnect.co.uk');

    const audit = await prisma.auditLog.findFirstOrThrow({
      where: { action: 'settings.changed', entityId: 'website' },
      orderBy: { createdAt: 'desc' },
    });
    expect(audit).toMatchObject({
      actorId: admin.id,
      data: {
        from: { liveProjectUrl: DEFAULT_LINK },
        to: { liveProjectUrl: 'https://flyconnect.co.uk' },
      },
    });
  });
});

describe('partners', () => {
  const names = (list: SitePartner[]) => list.map((p) => p.name);
  const website = async () =>
    (await http().get('/website').expect(200)).body.partners as SitePartner[];

  it('only super admins and admins may change them', async () => {
    for (const who of [manager, developer, customer]) {
      await as(who)
        .form('/team/website/partners', partner('Not allowed'), pngLogo())
        .expect(403);
    }
    await http()
      .post('/team/website/partners')
      .field('name', 'Nobody')
      .expect(401);
    expect(await prisma.partner.count()).toBe(0);
  });

  it('adds them in order; the website gets the shown ones and their logos', async () => {
    const first = await as(admin)
      .form('/team/website/partners', partner('Buraq'), pngLogo())
      .expect(201);
    await as(superAdmin)
      .form(
        '/team/website/partners',
        partner('Climate Consult', { tagline: '' }),
        pngLogo(),
      )
      .expect(201);
    await as(admin)
      .form(
        '/team/website/partners',
        partner('Hidden one', { shown: 'false' }),
        pngLogo(),
      )
      .expect(201);

    const shown = await website();
    expect(names(shown)).toEqual(['Buraq', 'Climate Consult']);
    expect(shown[0]).toEqual({
      id: first.body.id,
      name: 'Buraq',
      websiteUrl: 'https://climateconsult.ca',
      tagline: 'A Canadian consulting firm',
      description: 'Supporting technical and government projects.',
      logoUrl: expect.stringMatching(
        new RegExp(`^/website/partners/${first.body.id}/logo\\?v=\\d+$`),
      ),
    });
    expect(shown[1].tagline).toBeNull();

    // The logo: no sign-in, our type, kept by browsers.
    const logo = await http().get(shown[0].logoUrl).expect(200);
    expect(logo.headers['content-type']).toBe('image/png');
    expect(logo.headers['cache-control']).toContain('max-age=31536000');
    expect(Buffer.compare(logo.body as Buffer, PNG)).toBe(0);

    // The team sees all three, hidden too, with who added them.
    const team = await as(superAdmin).get('/team/website').expect(200);
    expect(
      team.body.partners.map((p: { name: string; shown: boolean }) => [
        p.name,
        p.shown,
      ]),
    ).toEqual([
      ['Buraq', true],
      ['Climate Consult', true],
      ['Hidden one', false],
    ]);
    expect(team.body.partners[0].addedBy).toBe('Emma Clarke');
  });

  it('moves one up or down; at either end nothing changes', async () => {
    const team = await as(admin).get('/team/website').expect(200);
    const [buraq, climate] = team.body.partners as SitePartner[];

    await as(admin)
      .post(`/team/website/partners/${climate.id}/move`, { direction: 'up' })
      .expect(200);
    expect(names(await website())).toEqual(['Climate Consult', 'Buraq']);

    await as(admin)
      .post(`/team/website/partners/${climate.id}/move`, { direction: 'up' })
      .expect(200);
    expect(names(await website())).toEqual(['Climate Consult', 'Buraq']);

    await as(admin)
      .post(`/team/website/partners/${climate.id}/move`, {
        direction: 'down',
      })
      .expect(200);
    expect(names(await website())).toEqual(['Buraq', 'Climate Consult']);
    expect(buraq.name).toBe('Buraq');
  });

  it('edits, keeps or replaces the logo, hides, and removes, each audited', async () => {
    const { body } = await as(admin)
      .form('/team/website/partners', partner('Edit me'), pngLogo())
      .expect(201);
    const id = body.id as string;

    // New words, no new logo: the old logo stays.
    await as(admin)
      .form(`/team/website/partners/${id}`, partner('Edited', { tagline: '' }))
      .expect(200);
    let saved = await prisma.partner.findUniqueOrThrow({ where: { id } });
    expect(saved).toMatchObject({ name: 'Edited', tagline: null, shown: true });
    expect(Buffer.compare(Buffer.from(saved.logo), PNG)).toBe(0);

    // A new logo, and hidden from the website.
    await as(superAdmin)
      .form(
        `/team/website/partners/${id}`,
        partner('Edited', { shown: 'false' }),
        pngLogo(OTHER_PNG),
      )
      .expect(200);
    saved = await prisma.partner.findUniqueOrThrow({ where: { id } });
    expect(Buffer.compare(Buffer.from(saved.logo), OTHER_PNG)).toBe(0);
    expect(names(await website())).not.toContain('Edited');

    await as(admin).post(`/team/website/partners/${id}/remove`).expect(200);
    expect(await prisma.partner.findUnique({ where: { id } })).toBeNull();
    await http().get(`/website/partners/${id}/logo`).expect(404);
    await as(admin).post(`/team/website/partners/${id}/remove`).expect(404);

    const audit = await prisma.auditLog.findMany({
      where: { entityType: 'partner', entityId: id },
      orderBy: { createdAt: 'asc' },
    });
    expect(audit.map((entry) => [entry.action, entry.actorId])).toEqual([
      ['partner.added', admin.id],
      ['partner.changed', admin.id],
      ['partner.changed', superAdmin.id],
      ['partner.removed', admin.id],
    ]);
  });

  it('needs a name, a full address and an image logo', async () => {
    const before = await prisma.partner.count();
    const fields = await as(admin)
      .form(
        '/team/website/partners',
        partner(' ', { websiteUrl: 'buraq.com' }),
        pngLogo(),
      )
      .expect(400);
    expect(JSON.stringify(fields.body)).toContain("Enter the partner's name");
    expect(JSON.stringify(fields.body)).toContain(
      'Enter a full web address starting with https://',
    );

    const noLogo = await as(admin)
      .form('/team/website/partners', partner('No logo'))
      .expect(400);
    expect(noLogo.body.message).toBe("Add the partner's logo");

    const svg = await as(admin)
      .form('/team/website/partners', partner('Drawing'), {
        bytes: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'),
        name: 'logo.svg',
        type: 'image/svg+xml',
      })
      .expect(400);
    expect(svg.body.message).toBe('The logo must be a PNG, JPG or WebP image');

    const fake = await as(admin)
      .form('/team/website/partners', partner('Pretend'), {
        bytes: Buffer.from('MZ not a picture'),
        name: 'logo.png',
        type: 'image/png',
      })
      .expect(400);
    expect(fake.body.message).toBe('The logo must be a PNG, JPG or WebP image');
    expect(await prisma.partner.count()).toBe(before);
  });
});
