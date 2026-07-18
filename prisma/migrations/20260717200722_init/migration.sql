-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'PRESIDENT', 'SECRETAIRE_GENERAL', 'TRESORIER', 'RESPONSABLE_ARRONDISSEMENT', 'MEMBRE');

-- CreateEnum
CREATE TYPE "StatutCompte" AS ENUM ('EN_ATTENTE', 'ACTIF', 'REJETE', 'SUSPENDU');

-- CreateEnum
CREATE TYPE "TypeMembre" AS ENUM ('MEMBRE', 'APPRENTI');

-- CreateEnum
CREATE TYPE "StatutMembre" AS ENUM ('ACTIF', 'INACTIF', 'SUSPENDU');

-- CreateEnum
CREATE TYPE "StatutPaiement" AS ENUM ('PAYE', 'EN_ATTENTE', 'IMPAYE');

-- CreateEnum
CREATE TYPE "ModePaiement" AS ENUM ('ESPECES', 'MOBILE_MONEY', 'VIREMENT', 'CHEQUE');

-- CreateEnum
CREATE TYPE "TypeTransactionCaisse" AS ENUM ('RECETTE', 'DEPENSE');

-- CreateEnum
CREATE TYPE "TypeDocument" AS ENUM ('STATUT', 'REGLEMENT', 'RAPPORT', 'COMMUNIQUE', 'AUTRE');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "motDePasse" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "statut" "StatutCompte" NOT NULL DEFAULT 'EN_ATTENTE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "validePar" TEXT,
    "dateValidation" TIMESTAMP(3),
    "arrondissementGereId" TEXT,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "arrondissements" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "ville" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "arrondissements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "membres" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "photoUrl" TEXT,
    "telephone" TEXT,
    "email" TEXT,
    "adresse" TEXT,
    "typeMembre" "TypeMembre" NOT NULL DEFAULT 'MEMBRE',
    "statut" "StatutMembre" NOT NULL DEFAULT 'ACTIF',
    "dateAdhesion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "maitreApprentissage" TEXT,
    "progression" TEXT,
    "arrondissementId" TEXT NOT NULL,
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "membres_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cotisations" (
    "id" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,
    "montant" DOUBLE PRECISION NOT NULL,
    "periode" TEXT,
    "dateEcheance" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cotisations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "paiements" (
    "id" TEXT NOT NULL,
    "cotisationId" TEXT NOT NULL,
    "membreId" TEXT NOT NULL,
    "montant" DOUBLE PRECISION NOT NULL,
    "modePaiement" "ModePaiement" NOT NULL DEFAULT 'ESPECES',
    "statut" "StatutPaiement" NOT NULL DEFAULT 'PAYE',
    "datePaiement" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "numeroRecu" TEXT NOT NULL,
    "enregistreParId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "paiements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transactions_caisse" (
    "id" TEXT NOT NULL,
    "type" "TypeTransactionCaisse" NOT NULL,
    "montant" DOUBLE PRECISION NOT NULL,
    "categorie" TEXT NOT NULL,
    "description" TEXT,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "enregistreParId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "transactions_caisse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reunions" (
    "id" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "description" TEXT,
    "lieu" TEXT,
    "dateReunion" TIMESTAMP(3) NOT NULL,
    "convoqueeParId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reunions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "presences_reunion" (
    "id" TEXT NOT NULL,
    "reunionId" TEXT NOT NULL,
    "membreId" TEXT NOT NULL,
    "present" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "presences_reunion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "comptes_rendus" (
    "id" TEXT NOT NULL,
    "reunionId" TEXT NOT NULL,
    "contenu" TEXT NOT NULL,
    "publie" BOOLEAN NOT NULL DEFAULT false,
    "datePublication" TIMESTAMP(3),
    "redigeParId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "comptes_rendus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "documents" (
    "id" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "type" "TypeDocument" NOT NULL,
    "fichierUrl" TEXT NOT NULL,
    "description" TEXT,
    "visiblePourTous" BOOLEAN NOT NULL DEFAULT true,
    "publieParId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "messages_contact" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "sujet" TEXT,
    "message" TEXT NOT NULL,
    "traite" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "messages_contact_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "arrondissements_nom_key" ON "arrondissements"("nom");

-- CreateIndex
CREATE UNIQUE INDEX "membres_userId_key" ON "membres"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "paiements_numeroRecu_key" ON "paiements"("numeroRecu");

-- CreateIndex
CREATE UNIQUE INDEX "presences_reunion_reunionId_membreId_key" ON "presences_reunion"("reunionId", "membreId");

-- CreateIndex
CREATE UNIQUE INDEX "comptes_rendus_reunionId_key" ON "comptes_rendus"("reunionId");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_arrondissementGereId_fkey" FOREIGN KEY ("arrondissementGereId") REFERENCES "arrondissements"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "membres" ADD CONSTRAINT "membres_arrondissementId_fkey" FOREIGN KEY ("arrondissementId") REFERENCES "arrondissements"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "membres" ADD CONSTRAINT "membres_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paiements" ADD CONSTRAINT "paiements_cotisationId_fkey" FOREIGN KEY ("cotisationId") REFERENCES "cotisations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paiements" ADD CONSTRAINT "paiements_membreId_fkey" FOREIGN KEY ("membreId") REFERENCES "membres"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "paiements" ADD CONSTRAINT "paiements_enregistreParId_fkey" FOREIGN KEY ("enregistreParId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions_caisse" ADD CONSTRAINT "transactions_caisse_enregistreParId_fkey" FOREIGN KEY ("enregistreParId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reunions" ADD CONSTRAINT "reunions_convoqueeParId_fkey" FOREIGN KEY ("convoqueeParId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "presences_reunion" ADD CONSTRAINT "presences_reunion_reunionId_fkey" FOREIGN KEY ("reunionId") REFERENCES "reunions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "presences_reunion" ADD CONSTRAINT "presences_reunion_membreId_fkey" FOREIGN KEY ("membreId") REFERENCES "membres"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comptes_rendus" ADD CONSTRAINT "comptes_rendus_reunionId_fkey" FOREIGN KEY ("reunionId") REFERENCES "reunions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comptes_rendus" ADD CONSTRAINT "comptes_rendus_redigeParId_fkey" FOREIGN KEY ("redigeParId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_publieParId_fkey" FOREIGN KEY ("publieParId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
