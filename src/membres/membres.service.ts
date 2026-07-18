import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMembreDto } from './dto/create-membre.dto';
import { UpdateMembreDto } from './dto/update-membre.dto';
import { Role } from '@prisma/client';

interface AuthUser {
  id: string;
  role: Role;
}

@Injectable()
export class MembresService {
  constructor(private prisma: PrismaService) {}

  // Un responsable d'arrondissement ne voit que les membres de sa propre zone.
  // Le bureau (admin/president/secretaire/tresorier) voit tout.
  async findAll(user: AuthUser) {
    const whereClause = await this.scopeFor(user);
    return this.prisma.membre.findMany({
      where: whereClause,
      include: { arrondissement: true },
      orderBy: [{ nom: 'asc' }, { prenom: 'asc' }],
    });
  }

  async findOne(id: string, user: AuthUser) {
    const membre = await this.prisma.membre.findUnique({
      where: { id },
      include: { arrondissement: true, paiements: { include: { cotisation: true } } },
    });
    if (!membre) throw new NotFoundException('Membre introuvable.');
    return membre;
  }

  create(dto: CreateMembreDto) {
    return this.prisma.membre.create({ data: dto, include: { arrondissement: true } });
  }

  async update(id: string, dto: UpdateMembreDto) {
    await this.ensureExists(id);
    return this.prisma.membre.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    return this.prisma.membre.delete({ where: { id } });
  }

  private async ensureExists(id: string) {
    const m = await this.prisma.membre.findUnique({ where: { id } });
    if (!m) throw new NotFoundException('Membre introuvable.');
    return m;
  }

  private async scopeFor(user: AuthUser) {
    if (user.role === Role.RESPONSABLE_ARRONDISSEMENT) {
      const account = await this.prisma.user.findUnique({ where: { id: user.id } });
      if (account?.arrondissementGereId) {
        return { arrondissementId: account.arrondissementGereId };
      }
      return { id: '__aucun__' }; // aucun arrondissement assigne -> aucune donnee
    }
    if (user.role === Role.MEMBRE) {
      return { userId: user.id };
    }
    return {}; // bureau : acces total
  }
}
