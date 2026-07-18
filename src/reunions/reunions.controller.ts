import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ReunionsService } from './reunions.service';
import { CreateReunionDto } from './dto/create-reunion.dto';
import { MarquerPresenceDto } from './dto/marquer-presence.dto';
import { CompteRenduDto } from './dto/compte-rendu.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../common/enums/role.enum';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reunions')
export class ReunionsController {
  constructor(private service: ReunionsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get('comptes-rendus/publies')
  publies() {
    return this.service.comptesRendusPublies();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Roles(Role.ADMIN, Role.PRESIDENT, Role.SECRETAIRE_GENERAL)
  @Post()
  create(@Body() dto: CreateReunionDto, @CurrentUser() user: any) {
    return this.service.create(dto, user.id);
  }

  @Roles(Role.ADMIN, Role.PRESIDENT, Role.SECRETAIRE_GENERAL)
  @Patch(':id/presence')
  marquerPresence(@Param('id') id: string, @Body() dto: MarquerPresenceDto) {
    return this.service.marquerPresence(id, dto);
  }

  @Roles(Role.ADMIN, Role.SECRETAIRE_GENERAL)
  @Patch(':id/compte-rendu')
  redigerCompteRendu(@Param('id') id: string, @Body() dto: CompteRenduDto, @CurrentUser() user: any) {
    return this.service.redigerCompteRendu(id, dto, user.id);
  }

  @Roles(Role.ADMIN, Role.SECRETAIRE_GENERAL, Role.PRESIDENT)
  @Patch(':id/compte-rendu/publier')
  publierCompteRendu(@Param('id') id: string) {
    return this.service.publierCompteRendu(id);
  }
}
