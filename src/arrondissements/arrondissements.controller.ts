import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ArrondissementsService } from './arrondissements.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('arrondissements')
export class ArrondissementsController {
  constructor(private service: ArrondissementsService) {}

  // Liste publique (utile pour le formulaire d'inscription)
  @Get()
  findAll() {
    return this.service.findAll();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.PRESIDENT, Role.SECRETAIRE_GENERAL)
  @Post()
  create(@Body() body: { nom: string; ville?: string }) {
    return this.service.create(body.nom, body.ville);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.PRESIDENT)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
