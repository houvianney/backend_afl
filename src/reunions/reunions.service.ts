import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReunionDto } from './dto/create-reunion.dto';
import { MarquerPresenceDto } from './dto/marquer-presence.dto';
import { CompteRenduDto } from './dto/compte-rendu.dto';

@Injectable()
export class ReunionsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.reunion.findMany({
      include: {
        convoqueePar: { select: { email: true, role: true } },
        compteRendu: true,
        _count: { select: { presences: true } },
      },
      orderBy: { dateReunion: 'desc' },
    });
  }

  async findOne(id: string) {
    const reunion = await this.prisma.reunion.findUnique({
      where: { id },
      include: {
        presences: { include: { membre: true } },
        compteRendu: true,
        convoqueePar: { select: { email: true, role: true } },
      },
    });
    if (!reunion) throw new NotFoundException('Reunion introuvable.');
    return reunion;
  }

  async create(dto: CreateReunionDto, userId: string) {
    const reunion = await this.prisma.reunion.create({
      data: {
        titre: dto.titre,
        description: dto.description,
        lieu: dto.lieu,
        dateReunion: new Date(dto.dateReunion),
        convoqueeParId: userId,
      },
    });

    // Convocation : on cree une ligne de presence "non present" pour chaque membre actif
    const membres = await this.prisma.membre.findMany({ where: { statut: 'ACTIF' } });
    if (membres.length > 0) {
      await this.prisma.presenceReunion.createMany({
        data: membres.map((m) => ({ reunionId: reunion.id, membreId: m.id, present: false })),
      });
    }

    return reunion;
  }

  async marquerPresence(reunionId: string, dto: MarquerPresenceDto) {
    await this.ensureExists(reunionId);
    const ensemblePresents = new Set(dto.membresPresentsIds);

    const presences = await this.prisma.presenceReunion.findMany({ where: { reunionId } });
    await this.prisma.$transaction(
      presences.map((p) =>
        this.prisma.presenceReunion.update({
          where: { id: p.id },
          data: { present: ensemblePresents.has(p.membreId) },
        }),
      ),
    );

    return this.findOne(reunionId);
  }

  async redigerCompteRendu(reunionId: string, dto: CompteRenduDto, userId: string) {
    await this.ensureExists(reunionId);
    return this.prisma.compteRendu.upsert({
      where: { reunionId },
      update: { contenu: dto.contenu },
      create: { reunionId, contenu: dto.contenu, redigeParId: userId },
    });
  }

  async publierCompteRendu(reunionId: string) {
    const cr = await this.prisma.compteRendu.findUnique({ where: { reunionId } });
    if (!cr) throw new NotFoundException("Aucun compte-rendu n'a encore ete redige pour cette reunion.");
    return this.prisma.compteRendu.update({
      where: { reunionId },
      data: { publie: true, datePublication: new Date() },
    });
  }

  // Comptes-rendus publies, visibles par tous les membres
  async comptesRendusPublies() {
    return this.prisma.compteRendu.findMany({
      where: { publie: true },
      include: { reunion: true },
      orderBy: { datePublication: 'desc' },
    });
  }

  private async ensureExists(id: string) {
    const r = await this.prisma.reunion.findUnique({ where: { id } });
    if (!r) throw new NotFoundException('Reunion introuvable.');
    return r;
  }
}
