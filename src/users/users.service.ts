import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StatutCompte } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        statut: true,
        createdAt: true,
        dateValidation: true,
        membre: { select: { nom: true, prenom: true } },
        arrondissementGere: { select: { id: true, nom: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  findPending() {
    return this.prisma.user.findMany({
      where: { statut: StatutCompte.EN_ATTENTE },
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true,
        membre: { select: { nom: true, prenom: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async validate(id: string, validateurId: string) {
    await this.ensureExists(id);
    return this.prisma.user.update({
      where: { id },
      data: {
        statut: StatutCompte.ACTIF,
        validePar: validateurId,
        dateValidation: new Date(),
      },
    });
  }

  async reject(id: string, validateurId: string) {
    await this.ensureExists(id);
    return this.prisma.user.update({
      where: { id },
      data: {
        statut: StatutCompte.REJETE,
        validePar: validateurId,
        dateValidation: new Date(),
      },
    });
  }

  async suspend(id: string) {
    await this.ensureExists(id);
    return this.prisma.user.update({ where: { id }, data: { statut: StatutCompte.SUSPENDU } });
  }

  async reactivate(id: string) {
    await this.ensureExists(id);
    return this.prisma.user.update({ where: { id }, data: { statut: StatutCompte.ACTIF } });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    return this.prisma.user.delete({ where: { id } });
  }

  private async ensureExists(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Utilisateur introuvable.');
    return user;
  }
}
