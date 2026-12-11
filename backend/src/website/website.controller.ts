import {
  Controller,
  Get,
  Header,
  Param,
  ParseUUIDPipe,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { Public } from '../auth/decorators.js';
import { RateLimit, RateLimitGuard } from '../rate-limit/rate-limit.js';
import { WebsiteService } from './website.service.js';

/** The website's server reads this about once a minute, and after a change. */
const LOOKS = { limit: 120, perSeconds: 60 };

/** Visitors' browsers load each logo once and then keep it. */
const LOGOS = { limit: 300, perSeconds: 60 };

/** What the public website shows: testimonials, partners and the link. */
@Public()
@UseGuards(RateLimitGuard)
@Controller('website')
export class WebsiteController {
  constructor(private readonly website: WebsiteService) {}

  @RateLimit(LOOKS)
  @Get()
  content() {
    return this.website.publicContent();
  }

  /**
   * A partner's logo (the address has ?v=, which changes when the partner
   * is saved, so it may be kept for a year).
   */
  @RateLimit(LOGOS)
  @Get('partners/:id/logo')
  @Header('Cache-Control', 'public, max-age=31536000, immutable')
  async logo(@Param('id', new ParseUUIDPipe()) id: string) {
    const { logo, logoType } = await this.website.partnerLogo(id);
    return new StreamableFile(logo, { type: logoType, length: logo.length });
  }
}
