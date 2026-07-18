import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCotisationDto } from './dto/create-cotisation.dto';

@Injectable()
export class CotisationsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.cotisation.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { paiements: true } } },
    });
  }

  create(dto: CreateCotisationDto) {
    return this.prisma.cotisation.create({
      data: {
        libelle: dto.libelle,
        montant: dto.montant,
        periode: dto.periode,
        dateEcheance: dto.dateEcheance ? new Date(dto.dateEcheance) : undefined,
      },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.cotisation.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Cotisation introuvable.');
    return this.prisma.cotisation.delete({ where: { id } });
  }

  // Vue des impayes : pour chaque membre actif, verifie s'il a paye une cotisation donnee
  async impayes(cotisationId: string) {
    const cotisation = await this.prisma.cotisation.findUnique({ where: { id: cotisationId } });
    if (!cotisation) throw new NotFoundException('Cotisation introuvable.');

    const tousLesMembres = await this.prisma.membre.findMany({
      where: { statut: 'ACTIF' },
      include: { arrondissement: true, paiements: { where: { cotisationId } } },
    });

    return tousLesMembres
      .filter((m) => m.paiements.length === 0)
      .map((m) => ({
        id: m.id,
        nom: m.nom,
        prenom: m.prenom,
        arrondissement: m.arrondissement.nom,
      }));
  }
}
