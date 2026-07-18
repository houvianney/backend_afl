import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async statsGlobales() {
    const [nbMembres, nbApprentis, nbArrondissements, nbEnAttenteValidation, transactions] =
      await Promise.all([
        this.prisma.membre.count({ where: { typeMembre: 'MEMBRE' } }),
        this.prisma.membre.count({ where: { typeMembre: 'APPRENTI' } }),
        this.prisma.arrondissement.count(),
        this.prisma.user.count({ where: { statut: 'EN_ATTENTE' } }),
        this.prisma.transactionCaisse.findMany(),
      ]);

    const recettes = transactions.filter((t) => t.type === 'RECETTE').reduce((s, t) => s + t.montant, 0);
    const depenses = transactions.filter((t) => t.type === 'DEPENSE').reduce((s, t) => s + t.montant, 0);

    const cotisationsActives = await this.prisma.cotisation.findMany();
    const paiements = await this.prisma.paiement.findMany();

    return {
      nbMembres,
      nbApprentis,
      nbArrondissements,
      nbComptesEnAttente: nbEnAttenteValidation,
      caisse: { recettes, depenses, solde: recettes - depenses },
      cotisations: {
        nombre: cotisationsActives.length,
        montantEncaisse: paiements.reduce((s, p) => s + p.montant, 0),
      },
    };
  }

  async statsResponsable(userId: string) {
    const compte = await this.prisma.user.findUnique({ where: { id: userId } });
    const arrondissementId = compte?.arrondissementGereId;
    if (!arrondissementId) {
      return { message: "Aucun arrondissement ne vous est assigne pour l'instant." };
    }

    const [nbMembres, paiements] = await Promise.all([
      this.prisma.membre.count({ where: { arrondissementId } }),
      this.prisma.paiement.findMany({ where: { membre: { arrondissementId } } }),
    ]);

    return {
      arrondissementId,
      nbMembres,
      nbPaiementsEnregistres: paiements.length,
      montantTotalCollecte: paiements.reduce((s, p) => s + p.montant, 0),
    };
  }

  async statsMembre(userId: string) {
    const membre = await this.prisma.membre.findUnique({
      where: { userId },
      include: { paiements: { include: { cotisation: true } }, arrondissement: true },
    });
    if (!membre) return { message: 'Aucune fiche membre associee a ce compte.' };

    const comptesRendus = await this.prisma.compteRendu.count({ where: { publie: true } });

    return {
      membre: { nom: membre.nom, prenom: membre.prenom, arrondissement: membre.arrondissement.nom },
      nbPaiements: membre.paiements.length,
      comptesRendusDisponibles: comptesRendus,
    };
  }

  async pourRole(userId: string, role: Role) {
    if (role === Role.RESPONSABLE_ARRONDISSEMENT) return this.statsResponsable(userId);
    if (role === Role.MEMBRE) return this.statsMembre(userId);
    return this.statsGlobales();
  }
}
