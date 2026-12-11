import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import type { z } from 'zod';
import { Area, Can, CurrentUser } from '../auth/decorators.js';
import type { SignedIn } from '../auth/signed-in.js';
import type { UploadedFile } from '../uploads/file-storage.service.js';
import { CleanUploadsInterceptor } from '../uploads/uploads.module.js';
import {
  linkSchema,
  moveSchema,
  partnerSchema,
  testimonialSchema,
  type PartnerInput,
} from './website-rules.js';

/** One file, "logo"; the temporary copy is deleted whatever happens. */
const WithLogo = () =>
  UseInterceptors(FilesInterceptor('logo', 1), CleanUploadsInterceptor);
import { WebsiteService } from './website.service.js';

/** The Website content screen: super admins and admins. */
@Area('team')
@Can('website.manage')
@Controller('team/website')
export class TeamWebsiteController {
  constructor(private readonly website: WebsiteService) {}

  @Get()
  read() {
    return this.website.teamView();
  }

  @Post('link')
  @HttpCode(200)
  saveLink(
    @CurrentUser() actor: SignedIn,
    @Body({ schema: linkSchema }) body: z.infer<typeof linkSchema>,
  ) {
    return this.website.saveLink(actor.id, body.liveProjectUrl);
  }

  @Post('testimonials')
  add(
    @CurrentUser() actor: SignedIn,
    @Body({ schema: testimonialSchema })
    body: z.output<typeof testimonialSchema>,
  ) {
    return this.website.add(actor.id, body);
  }

  @Post('testimonials/:id')
  @HttpCode(200)
  update(
    @CurrentUser() actor: SignedIn,
    @Param('id') id: string,
    @Body({ schema: testimonialSchema })
    body: z.output<typeof testimonialSchema>,
  ) {
    return this.website.update(actor.id, id, body);
  }

  @Post('testimonials/:id/remove')
  @HttpCode(200)
  remove(@CurrentUser() actor: SignedIn, @Param('id') id: string) {
    return this.website.remove(actor.id, id);
  }

  /** Add partner (multipart: name, websiteUrl, tagline, description, shown, logo). */
  @Post('partners')
  @WithLogo()
  addPartner(
    @CurrentUser() actor: SignedIn,
    @Body({ schema: partnerSchema }) body: PartnerInput,
    @UploadedFiles() files: UploadedFile[] = [],
  ) {
    return this.website.addPartner(actor.id, body, files[0]);
  }

  /** Edit partner: the same form; the logo only when it changes. */
  @Post('partners/:id')
  @HttpCode(200)
  @WithLogo()
  updatePartner(
    @CurrentUser() actor: SignedIn,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body({ schema: partnerSchema }) body: PartnerInput,
    @UploadedFiles() files: UploadedFile[] = [],
  ) {
    return this.website.updatePartner(actor.id, id, body, files[0]);
  }

  @Post('partners/:id/move')
  @HttpCode(200)
  movePartner(
    @CurrentUser() actor: SignedIn,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body({ schema: moveSchema }) body: z.infer<typeof moveSchema>,
  ) {
    return this.website.movePartner(actor.id, id, body.direction);
  }

  @Post('partners/:id/remove')
  @HttpCode(200)
  removePartner(
    @CurrentUser() actor: SignedIn,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.website.removePartner(actor.id, id);
  }
}
