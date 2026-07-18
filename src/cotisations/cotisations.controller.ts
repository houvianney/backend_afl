import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { CotisationsService } from './cotisations.service';
import { CreateCotisationDto } from './dto/create-cotisation.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('cotisations')
export class CotisationsController {
  constructor(private service: CotisationsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id/impayes')
  @Roles(Role.ADMIN, Role.PRESIDENT, Role.SECRETAIRE_GENERAL, Role.TRESORIER, Role.RESPONSABLE_ARRONDISSEMENT)
  impayes(@Param('id') id: string) {
    return this.service.impayes(id);
  }

  @Roles(Role.ADMIN, Role.PRESIDENT, Role.TRESORIER)
  @Post()
  create(@Body() dto: CreateCotisationDto) {
    return this.service.create(dto);
  }

  @Roles(Role.ADMIN, Role.PRESIDENT, Role.TRESORIER)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
