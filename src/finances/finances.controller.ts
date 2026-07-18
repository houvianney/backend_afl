import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { FinancesService } from './finances.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../common/enums/role.enum';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.PRESIDENT, Role.TRESORIER)
@Controller('finances')
export class FinancesController {
  constructor(private service: FinancesService) {}

  @Get('transactions')
  findAll() {
    return this.service.findAll();
  }

  @Post('transactions')
  create(@Body() dto: CreateTransactionDto, @CurrentUser() user: any) {
    return this.service.create(dto, user.id);
  }

  @Delete('transactions/:id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  @Get('bilan')
  bilan(@Query('annee') annee?: string) {
    return this.service.bilanMensuel(annee ? parseInt(annee, 10) : undefined);
  }
}
