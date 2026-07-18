import { Body, Controller, Get, Param, Post, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { PaiementsService } from './paiements.service';
import { CreatePaiementDto } from './dto/create-paiement.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('paiements')
export class PaiementsController {
  constructor(private service: PaiementsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.PRESIDENT, Role.TRESORIER, Role.RESPONSABLE_ARRONDISSEMENT)
  @Post()
  create(@Body() dto: CreatePaiementDto, @CurrentUser() user: any) {
    return this.service.create(dto, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@CurrentUser() user: any) {
    return this.service.findAll(user);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/recu.pdf')
  async telechargerRecu(@Param('id') id: string, @Res() res: Response) {
    const pdf = await this.service.genererRecuPdf(id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=recu-${id}.pdf`,
    });
    res.send(pdf);
  }

  // Endpoint public : n'importe qui (ou un tiers) peut verifier l'authenticite d'un recu
  @Get('verifier/:numeroRecu')
  verifier(@Param('numeroRecu') numeroRecu: string) {
    return this.service.verifierRecu(numeroRecu);
  }
}
