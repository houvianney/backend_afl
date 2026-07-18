import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaiementDto } from './dto/create-paiement.dto';
import { Role } from '@prisma/client';
import * as QRCode from 'qrcode';
import PDFDocument = require('pdfkit');
import { v4 as uuid } from 'uuid';

interface AuthUser {
  id: string;
  role: Role;
}

@Injectable()
export class PaiementsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreatePaiementDto, user: AuthUser) {
    // Un responsable d'arrondissement ne peut encaisser que pour les membres de sa zone
    if (user.role === Role.RESPONSABLE_ARRONDISSEMENT) {
      const compte = await this.prisma.user.findUnique({ where: { id: user.id } });
      const membre = await this.prisma.membre.findUnique({ where: { id: dto.membreId } });
      if (!membre || membre.arrondissementId !== compte?.arrondissementGereId) {
        throw new ForbiddenException(
          "Vous ne pouvez enregistrer un paiement que pour un membre de votre arrondissement.",
        );
      }
    }

    const numeroRecu = `AFAL-${new Date().getFullYear()}-${uuid().slice(0, 8).toUpperCase()}`;

    const paiement = await this.prisma.paiement.create({
      data: {
        cotisationId: dto.cotisationId,
        membreId: dto.membreId,
        montant: dto.montant,
        modePaiement: dto.modePaiement,
        numeroRecu,
        enregistreParId: user.id,
        statut: 'PAYE',
      },
      include: { membre: true, cotisation: true, enregistrePar: true },
    });

    // Reflet automatique en recette dans la caisse (tracabilite financiere)
    await this.prisma.transactionCaisse.create({
      data: {
        type: 'RECETTE',
        montant: dto.montant,
        categorie: 'Cotisation',
        description: `Paiement ${numeroRecu} - ${paiement.membre.nom} ${paiement.membre.prenom}`,
        enregistreParId: user.id,
      },
    });

    return paiement;
  }

  async findAll(user: AuthUser) {
    const where = await this.scopeFor(user);
    return this.prisma.paiement.findMany({
      where,
      include: { membre: { include: { arrondissement: true } }, cotisation: true },
      orderBy: { datePaiement: 'desc' },
    });
  }

  async findOne(id: string) {
    const paiement = await this.prisma.paiement.findUnique({
      where: { id },
      include: { membre: { include: { arrondissement: true } }, cotisation: true, enregistrePar: true },
    });
    if (!paiement) throw new NotFoundException('Paiement introuvable.');
    return paiement;
  }

  async verifierRecu(numeroRecu: string) {
    const paiement = await this.prisma.paiement.findUnique({
      where: { numeroRecu },
      include: { membre: true, cotisation: true },
    });
    if (!paiement) {
      return { valide: false, message: 'Aucun recu ne correspond a ce numero.' };
    }
    return {
      valide: true,
      numeroRecu: paiement.numeroRecu,
      membre: `${paiement.membre.nom} ${paiement.membre.prenom}`,
      cotisation: paiement.cotisation.libelle,
      montant: paiement.montant,
      date: paiement.datePaiement,
    };
  }

  async genererRecuPdf(id: string): Promise<Buffer> {
    const paiement = await this.findOne(id);
    const qrDataUrl = await QRCode.toDataURL(
      `${process.env.FRONTEND_APP_URL || 'http://localhost:5173'}/verifier-recu/${paiement.numeroRecu}`,
    );
    const qrImage = qrDataUrl.split(',')[1];

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A5', margin: 40 });
      const chunks: Buffer[] = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.fontSize(18).text('AFAL - Recu de cotisation', { align: 'center' });
      doc.moveDown();
      doc.fontSize(11);
      doc.text(`Numero de recu : ${paiement.numeroRecu}`);
      doc.text(`Membre : ${paiement.membre.nom} ${paiement.membre.prenom}`);
      doc.text(`Arrondissement : ${(paiement.membre as any).arrondissement?.nom ?? ''}`);
      doc.text(`Cotisation : ${paiement.cotisation.libelle}`);
      doc.text(`Montant : ${paiement.montant} FCFA`);
      doc.text(`Mode de paiement : ${paiement.modePaiement}`);
      doc.text(`Date : ${new Date(paiement.datePaiement).toLocaleString('fr-FR')}`);
      doc.moveDown();
      doc.image(Buffer.from(qrImage, 'base64'), { fit: [120, 120], align: 'center' });
      doc.moveDown();
      doc.fontSize(9).text('Scannez ce QR code pour verifier l\'authenticite du recu.', { align: 'center' });

      doc.end();
    });
  }

  private async scopeFor(user: AuthUser) {
    if (user.role === Role.RESPONSABLE_ARRONDISSEMENT) {
      const compte = await this.prisma.user.findUnique({ where: { id: user.id } });
      return { membre: { arrondissementId: compte?.arrondissementGereId ?? '__aucun__' } };
    }
    if (user.role === Role.MEMBRE) {
      return { membre: { userId: user.id } };
    }
    return {};
  }
}
