import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';

@Injectable()
export class FinancesService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateTransactionDto, userId: string) {
    return this.prisma.transactionCaisse.create({
      data: { ...dto, enregistreParId: userId },
    });
  }

  findAll() {
    return this.prisma.transactionCaisse.findMany({
      include: { enregistrePar: { select: { email: true, role: true } } },
      orderBy: { date: 'desc' },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.transactionCaisse.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Transaction introuvable.');
    return this.prisma.transactionCaisse.delete({ where: { id } });
  }

  // Bilan mensuel : recettes / depenses / solde, groupes par mois
  async bilanMensuel(annee?: number) {
    const anneeCible = annee ?? new Date().getFullYear();
    const transactions = await this.prisma.transactionCaisse.findMany({
      where: {
        date: {
          gte: new Date(`${anneeCible}-01-01`),
          lt: new Date(`${anneeCible + 1}-01-01`),
        },
      },
    });

    const mois = Array.from({ length: 12 }, (_, i) => ({
      mois: i + 1,
      recettes: 0,
      depenses: 0,
    }));

    for (const t of transactions) {
      const m = new Date(t.date).getMonth();
      if (t.type === 'RECETTE') mois[m].recettes += t.montant;
      else mois[m].depenses += t.montant;
    }

    const totalRecettes = mois.reduce((s, m) => s + m.recettes, 0);
    const totalDepenses = mois.reduce((s, m) => s + m.depenses, 0);

    return {
      annee: anneeCible,
      detailParMois: mois.map((m) => ({ ...m, solde: m.recettes - m.depenses })),
      totalRecettes,
      totalDepenses,
      soldeGlobal: totalRecettes - totalDepenses,
    };
  }
}
