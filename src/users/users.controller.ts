import { Controller, Get, Patch, Delete, Param, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../common/enums/role.enum';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Roles(Role.ADMIN, Role.PRESIDENT)
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Roles(Role.ADMIN, Role.PRESIDENT)
  @Get('en-attente')
  findPending() {
    return this.usersService.findPending();
  }

  @Roles(Role.ADMIN, Role.PRESIDENT)
  @Patch(':id/valider')
  validate(@Param('id') id: string, @CurrentUser() user: any) {
    return this.usersService.validate(id, user.id);
  }

  @Roles(Role.ADMIN, Role.PRESIDENT)
  @Patch(':id/rejeter')
  reject(@Param('id') id: string, @CurrentUser() user: any) {
    return this.usersService.reject(id, user.id);
  }

  @Roles(Role.ADMIN, Role.PRESIDENT)
  @Patch(':id/suspendre')
  suspend(@Param('id') id: string) {
    return this.usersService.suspend(id);
  }

  @Roles(Role.ADMIN, Role.PRESIDENT)
  @Patch(':id/reactiver')
  reactivate(@Param('id') id: string) {
    return this.usersService.reactivate(id);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
