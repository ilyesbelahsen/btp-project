require('dotenv').config();

const bcrypt = require('bcrypt');
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('@prisma/client');

async function createPlatformAdmin() {
  const email = process.env.PLATFORM_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.PLATFORM_ADMIN_PASSWORD;
  const firstName = process.env.PLATFORM_ADMIN_FIRST_NAME?.trim();
  const lastName = process.env.PLATFORM_ADMIN_LAST_NAME?.trim();

  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL doit être configuré.');
  }
  if (!email || !password || !firstName || !lastName) {
    throw new Error(
      'Renseignez PLATFORM_ADMIN_EMAIL, PLATFORM_ADMIN_PASSWORD, PLATFORM_ADMIN_FIRST_NAME et PLATFORM_ADMIN_LAST_NAME.',
    );
  }
  if (password.length < 16 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error(
      'Le mot de passe doit contenir au moins 16 caractères et au plus 72 octets.',
    );
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

  try {
    const existing = await prisma.platformAdmin.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existing) {
      throw new Error('Un administrateur de plateforme utilise déjà cet e-mail.');
    }

    await prisma.platformAdmin.create({
      data: {
        email,
        password: await bcrypt.hash(password, 12),
        firstName,
        lastName,
      },
      select: { id: true },
    });
    console.log(`Compte administrateur créé pour ${email}.`);
  } finally {
    await prisma.$disconnect();
  }
}

createPlatformAdmin().catch((error) => {
  console.error(error instanceof Error ? error.message : 'Création impossible.');
  process.exitCode = 1;
});
