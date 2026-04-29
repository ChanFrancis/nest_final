const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('Password123.', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@watchlist.local' },
    update: { isEmailVerified: true },
    create: {
      email: 'admin@watchlist.local',
      username: 'admin',
      passwordHash: password,
      role: 'ADMIN',
      isEmailVerified: true,
      displayColor: '#7C3AED',
    },
  });

  const alice = await prisma.user.upsert({
    where: { email: 'alice@watchlist.local' },
    update: { isEmailVerified: true },
    create: {
      email: 'alice@watchlist.local',
      username: 'alice',
      passwordHash: password,
      role: 'USER',
      isEmailVerified: true,
      displayColor: '#DB2777',
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: 'bob@watchlist.local' },
    update: { isEmailVerified: true },
    create: {
      email: 'bob@watchlist.local',
      username: 'bob',
      passwordHash: password,
      role: 'USER',
      isEmailVerified: true,
      displayColor: '#0891B2',
    },
  });


  await prisma.movie.deleteMany({
    where: { userId: { in: [admin.id, alice.id, bob.id] } },
  });

 
  await prisma.movie.createMany({
    data: [
      {
        title: 'Avengers: Infinity War',
        genre: 'Action / Superhéros',
        status: 'WATCHED',
        rating: 9,
        notes: 'Le film de super-héros le plus épique, Thanos est inoubliable.',
        posterImage: 'Avenger - infinity wars.jpg',
        userId: alice.id,
      },
      {
        title: 'Avengers',
        genre: 'Action / Superhéros',
        status: 'WATCHED',
        rating: 8,
        notes: 'La réunion des héros Marvel, un spectacle jouissif.',
        posterImage: 'Avenger.jpg',
        userId: alice.id,
      },
      {
        title: "Harry Potter à l'école des sorciers",
        genre: 'Fantasy',
        status: 'WATCHING',
        rating: 9,
        notes: 'Revisionnage nostalgique en cours.',
        posterImage: 'Harry Potter.jpg',
        userId: alice.id,
      },
      {
        title: 'Catch Me If You Can',
        genre: 'Thriller / Biopic',
        status: 'WANT_TO_WATCH',
        posterImage: 'Catch me if you can.jpg',
        userId: alice.id,
      },
    ],
  });

 
  await prisma.movie.createMany({
    data: [
      {
        title: 'Dune',
        genre: 'Sci-Fi',
        status: 'WATCHING',
        rating: 9,
        notes: 'Une œuvre visuellement époustouflante, univers très riche.',
        posterImage: 'Dune.jpg',
        userId: bob.id,
      },
      {
        title: 'Harry Potter et les Reliques de la Mort',
        genre: 'Fantasy',
        status: 'WATCHED',
        rating: 10,
        notes: 'Fin magistrale de la saga.',
        posterImage: 'Harry Potter.jpg',
        userId: bob.id,
      },
      {
        title: 'Avengers: Infinity War',
        genre: 'Action / Superhéros',
        status: 'WANT_TO_WATCH',
        posterImage: 'Avenger - infinity wars.jpg',
        userId: bob.id,
      },
    ],
  });

 
  await prisma.movie.createMany({
    data: [
      {
        title: 'Dune: Deuxième Partie',
        genre: 'Sci-Fi',
        status: 'WATCHED',
        rating: 10,
        notes: "Chef-d'œuvre absolu, Villeneuve au sommet.",
        posterImage: 'Dune.jpg',
        userId: admin.id,
      },
      {
        title: 'Catch Me If You Can',
        genre: 'Thriller / Biopic',
        status: 'WATCHED',
        rating: 9,
        notes: 'DiCaprio et Hanks au top, incroyable histoire vraie.',
        posterImage: 'Catch me if you can.jpg',
        userId: admin.id,
      },
    ],
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
