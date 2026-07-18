import { Body, Controller, Get, Patch, Param, Post, UseGuards } from '@nestjs/common';
import { IsEmail, IsOptional, IsString } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

class CreateMessageContactDto {
  @IsString()
  nom: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  sujet?: string;

  @IsString()
  message: string;
}

@Controller('contact')
export class ContactController {
  constructor(private prisma: PrismaService) {}

  // Utilise par le formulaire de contact du site vitrine (public)
  @Post()
  create(@Body() dto: CreateMessageContactDto) {
    return this.prisma.messageContact.create({ data: dto });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.PRESIDENT, Role.SECRETAIRE_GENERAL)
  @Get()
  findAll() {
    return this.prisma.messageContact.findMany({ orderBy: { createdAt: 'desc' } });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.PRESIDENT, Role.SECRETAIRE_GENERAL)
  @Patch(':id/traiter')
  marquerTraite(@Param('id') id: string) {
    return this.prisma.messageContact.update({ where: { id }, data: { traite: true } });
  }
}
