import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { Role } from '@prisma/client';

@Injectable()
export class DocumentsService {
  constructor(private prisma: PrismaService) {}

  findAll(userRole: Role) {
    const estBureau = [Role.ADMIN, Role.PRESIDENT, Role.SECRETAIRE_GENERAL, Role.TRESORIER].some(
      (role) => role === userRole,
    );
    return this.prisma.document.findMany({
      where: estBureau ? {} : { visiblePourTous: true },
      include: { publiePar: { select: { email: true, role: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  create(dto: CreateDocumentDto, userId: string) {
    return this.prisma.document.create({
      data: { ...dto, publieParId: userId },
    });
  }

  // Utilise par le site vitrine (aucune authentification) : uniquement les communiques publics
  findPublics() {
    return this.prisma.document.findMany({
      where: { visiblePourTous: true, type: { in: ['COMMUNIQUE', 'RAPPORT'] } },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.document.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Document introuvable.');
    return this.prisma.document.delete({ where: { id } });
  }
}
