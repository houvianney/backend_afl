import { PrismaClient, Role, StatutCompte } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@afal.org';
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMoi123!';

  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (existing) {
    console.log(`L'administrateur ${adminEmail} existe deja. Rien a faire.`);
    return;
  }

  const hash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.create({
    data: {
      email: adminEmail,
      motDePasse: hash,
      role: Role.ADMIN,
      statut: StatutCompte.ACTIF,
    },
  });

  console.log(`Compte administrateur cree : ${admin.email}`);
  console.log(`Mot de passe initial : ${adminPassword} (a changer immediatement)`);

  // Quelques arrondissements d'exemple (a adapter avec le client)
  const arrondissements = ['Cotonou 1er', 'Cotonou 2e', 'Abomey-Calavi', 'Porto-Novo'];
  for (const nom of arrondissements) {
    await prisma.arrondissement.upsert({
      where: { nom },
      update: {},
      create: { nom },
    });
  }
  console.log('Arrondissements d\'exemple crees.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
