import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { MembresService } from './membres.service';
import { CreateMembreDto } from './dto/create-membre.dto';
import { UpdateMembreDto } from './dto/update-membre.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../common/enums/role.enum';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('membres')
export class MembresController {
  constructor(private service: MembresService) {}

  // Tous les roles authentifies peuvent lister (le service filtre selon le role)
  @Get()
  findAll(@CurrentUser() user: any) {
    return this.service.findAll(user);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.service.findOne(id, user);
  }

  @Roles(Role.ADMIN, Role.PRESIDENT, Role.SECRETAIRE_GENERAL, Role.RESPONSABLE_ARRONDISSEMENT)
  @Post()
  create(@Body() dto: CreateMembreDto) {
    return this.service.create(dto);
  }

  @Roles(Role.ADMIN, Role.PRESIDENT, Role.SECRETAIRE_GENERAL, Role.RESPONSABLE_ARRONDISSEMENT)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateMembreDto) {
    return this.service.update(id, dto);
  }

  @Roles(Role.ADMIN, Role.PRESIDENT)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
