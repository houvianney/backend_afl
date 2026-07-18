import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ArrondissementsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.arrondissement.findMany({
      include: { _count: { select: { membres: true, responsables: true } } },
      orderBy: { nom: 'asc' },
    });
  }

  async create(nom: string, ville?: string) {
    return this.prisma.arrondissement.create({ data: { nom, ville } });
  }

  async remove(id: string) {
    const existing = await this.prisma.arrondissement.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Arrondissement introuvable.');
    return this.prisma.arrondissement.delete({ where: { id } });
  }
}
