import { Module } from '@nestjs/common';
import { AuditService } from '../audit/audit.service.js';
import { uploadMulter } from '../uploads/upload-multer.js';
import { TeamWebsiteController } from './team-website.controller.js';
import { WebsiteController } from './website.controller.js';
import { WebsiteService } from './website.service.js';

/** Website content: testimonials, partners and the live-project link. */
@Module({
  imports: [uploadMulter()],
  controllers: [WebsiteController, TeamWebsiteController],
  providers: [WebsiteService, AuditService],
})
export class WebsiteModule {}
