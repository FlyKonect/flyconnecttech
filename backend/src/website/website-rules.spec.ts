import {
  checkLogo,
  isWebAddress,
  linkSchema,
  LOGO_MAX_BYTES,
  logoPath,
  partnerSchema,
  testimonialSchema,
} from './website-rules.js';

describe('the live-project link', () => {
  it('takes full web addresses only', () => {
    expect(isWebAddress('https://dev.flyconnect.co.uk')).toBe(true);
    expect(isWebAddress('http://flyconnect.co.uk/booking')).toBe(true);
    expect(isWebAddress('dev.flyconnect.co.uk')).toBe(false);
    expect(isWebAddress('javascript:alert(1)')).toBe(false);
    expect(isWebAddress('https://localhost')).toBe(false);
    expect(isWebAddress('')).toBe(false);
  });

  it('says how to fix a bad one', () => {
    const result = linkSchema.safeParse({ liveProjectUrl: 'flyconnect' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe(
      'Enter a full web address starting with https://',
    );
  });
});

describe('a testimonial', () => {
  const valid = {
    quote: '  They rebuilt our booking site in six weeks.  ',
    name: 'Sarah Mitchell',
    role: '',
    company: 'Bluewave Holidays',
    showOnHome: true,
    showOnCaseStudy: false,
  };

  it('trims the words and saves empty optional ones as nothing', () => {
    expect(testimonialSchema.parse(valid)).toEqual({
      quote: 'They rebuilt our booking site in six weeks.',
      name: 'Sarah Mitchell',
      role: null,
      company: 'Bluewave Holidays',
      showOnHome: true,
      showOnCaseStudy: false,
    });
  });

  it('needs a quote and a name, and keeps the quote short', () => {
    const messages = (input: object) =>
      testimonialSchema
        .safeParse({ ...valid, ...input })
        .error?.issues.map((issue) => issue.message);
    expect(messages({ quote: ' ' })).toEqual(['Write the quote']);
    expect(messages({ name: '' })).toEqual(["Enter the client's name"]);
    expect(messages({ quote: 'x'.repeat(401) })).toEqual([
      'Keep this under 400 characters',
    ]);
  });
});

describe('partners', () => {
  const form = (extra: object = {}) => ({
    name: ' Climate Consult ',
    websiteUrl: 'https://climateconsult.ca',
    tagline: '',
    description: 'Supporting technical and government projects.',
    shown: 'true',
    ...extra,
  });

  it('reads the multipart form: text, empty as none, "true" and "false"', () => {
    expect(partnerSchema.parse(form())).toEqual({
      name: 'Climate Consult',
      websiteUrl: 'https://climateconsult.ca',
      tagline: null,
      description: 'Supporting technical and government projects.',
      shown: true,
    });
    expect(partnerSchema.parse(form({ shown: 'false' })).shown).toBe(false);
  });

  it('needs a name and a full web address', () => {
    const result = partnerSchema.safeParse(
      form({ name: ' ', websiteUrl: 'climateconsult.ca' }),
    );
    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      "Enter the partner's name",
      'Enter a full web address starting with https://',
    ]);
  });

  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]);
  const logo = (extra: object = {}) => ({
    name: 'logo.png',
    browserType: 'image/png',
    size: 2048,
    head: png,
    ...extra,
  });

  it('takes PNG, JPG and WebP logos up to 1 MB', () => {
    expect(checkLogo(logo())).toEqual({ ok: true, contentType: 'image/png' });
    expect(
      checkLogo(
        logo({
          name: 'logo.jpg',
          browserType: 'image/jpeg',
          head: Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
        }),
      ),
    ).toEqual({ ok: true, contentType: 'image/jpeg' });
    expect(checkLogo(logo({ size: LOGO_MAX_BYTES + 1 }))).toEqual({
      ok: false,
      reason: 'The logo must be 1 MB or smaller',
    });
  });

  it('refuses SVG, PDF and files that only pretend to be images', () => {
    const wrong = {
      ok: false,
      reason: 'The logo must be a PNG, JPG or WebP image',
    };
    expect(
      checkLogo(
        logo({
          name: 'logo.svg',
          browserType: 'image/svg+xml',
          head: Buffer.from('<svg'),
        }),
      ),
    ).toEqual(wrong);
    expect(
      checkLogo(
        logo({
          name: 'logo.pdf',
          browserType: 'application/pdf',
          head: Buffer.from('%PDF-1.7'),
        }),
      ),
    ).toEqual(wrong);
    expect(checkLogo(logo({ head: Buffer.from('MZ') }))).toEqual(wrong);
  });

  it('gives the logo an address that changes when the partner is saved', () => {
    expect(
      logoPath({ id: 'abc', updatedAt: new Date('2026-12-11T10:00:00Z') }),
    ).toBe('/website/partners/abc/logo?v=1796983200000');
  });
});
