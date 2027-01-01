import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CheckInDto, RegisterDto, StatusDto } from '../guests/guests.dto.js';
import { GuestsService } from '../guests/guests.service.js';
import { IMAGE_LIMIT, imageKind } from '../images.js';
import { MailService } from '../mail/mail.service.js';
import { AltDto, MoveDto, NewPhotoDto, StoryDto } from '../site/site.dto.js';
import { SiteService } from '../site/site.service.js';
import { AdminGuard } from './session.js';

/** Everything here needs the admin login. */
@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(
    private readonly guests: GuestsService,
    private readonly site: SiteService,
    private readonly mail: MailService,
  ) {}

  @Get('guests')
  async list() {
    return { guests: await this.guests.list(), emailReady: this.mail.ready };
  }

  @Post('guests')
  addGuest(@Body() form: RegisterDto) {
    return this.guests.register(form);
  }

  @Patch('guests/:id')
  setStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { status }: StatusDto,
  ) {
    return this.guests.setStatus(id, status);
  }

  /** Emails the card the admin page has drawn, so it is the same one that can be downloaded. */
  @Post('guests/:id/invitation')
  @HttpCode(200)
  @UseInterceptors(FileInterceptor('image', IMAGE_LIMIT))
  async sendInvitation(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const picture = imageKind(file);
    const { status, code, email, fullName } = await this.guests.get(id);
    if (status !== 'approved' || !code)
      throw new BadRequestException('Approve this guest first.');
    if (!email)
      throw new BadRequestException('This guest gave no email address.');
    await this.mail.sendInvitation({ fullName, email, code, picture });
    return this.guests.markInvitationSent(id);
  }

  @Post('check-in')
  @HttpCode(200)
  checkIn(@Body() { code }: CheckInDto) {
    return this.guests.checkIn(code);
  }

  @Put('story')
  saveStory(@Body() story: StoryDto) {
    return this.site.saveStory(story);
  }

  @Post('photos')
  @UseInterceptors(FileInterceptor('image', IMAGE_LIMIT))
  addPhoto(
    @Body() details: NewPhotoDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.site.addPhoto(imageKind(file), details);
  }

  @Patch('photos/:id')
  describePhoto(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { alt }: AltDto,
  ) {
    return this.site.describePhoto(id, alt);
  }

  @Post('photos/:id/move')
  @HttpCode(200)
  movePhoto(@Param('id', ParseUUIDPipe) id: string, @Body() { by }: MoveDto) {
    return this.site.movePhoto(id, by);
  }

  @Delete('photos/:id')
  removePhoto(@Param('id', ParseUUIDPipe) id: string) {
    return this.site.removePhoto(id);
  }
}
