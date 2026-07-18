import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('documents')
export class DocumentsController {
  constructor(private service: DocumentsService) {}

  // Route publique : utilisee par le site vitrine pour afficher les communiques/rapports publics
  @Get('publics')
  findPublics() {
    return this.service.findPublics();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get()
  findAll(@CurrentUser() user: any) {
    return this.service.findAll(user.role);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.PRESIDENT, Role.SECRETAIRE_GENERAL)
  @Post()
  create(@Body() dto: CreateDocumentDto, @CurrentUser() user: any) {
    return this.service.create(dto, user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.PRESIDENT, Role.SECRETAIRE_GENERAL)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
