// Local-only catalog seed script. Run manually from a developer machine:
//
//   cd backend && node scripts/seed.js
//
// This replaces the old unauthenticated GET /api/v1/seed endpoint, which was
// removed for security. Nothing here is exposed over HTTP, and the script
// refuses to run with NODE_ENV=production. It only (re)creates the catalog
// content and lists from ../data.js; it never creates, deletes, or prints
// user accounts.
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Content from '../models/Content.js';
import List from '../models/List.js';
import { data, listMovieNames, listSeriesNames } from '../data.js';

dotenv.config();

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to seed with NODE_ENV=production.');
  process.exit(1);
}

const connectionString = process.env.MONGO_CONNECTION_STRING;
if (!connectionString) {
  console.error('MONGO_CONNECTION_STRING is not set (see backend/.env.example).');
  process.exit(1);
}

function shuffleContent(content) {
  for (let i = content.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [content[i], content[j]] = [content[j], content[i]];
  }
  return content;
}

async function buildLists() {
  const lists = [];
  const content = await Content.find();

  for (const listName of listMovieNames) {
    lists.push({
      title: listName,
      content: shuffleContent(content.filter((item) => !item.isSeries)).slice(0, 7),
      isSeries: false,
    });
  }

  for (const listName of listSeriesNames) {
    lists.push({
      title: listName,
      content: shuffleContent(content.filter((item) => item.isSeries)).slice(0, 7),
      isSeries: true,
    });
  }

  lists.push(
    {
      title: 'New movies',
      content: content
        .filter((c) => !c.isSeries)
        .sort((a, b) => b.year - a.year)
        .slice(0, 7),
      isSeries: false,
    },
    {
      title: 'New series',
      content: content
        .filter((item) => item.isSeries)
        .sort((a, b) => b.year - a.year)
        .slice(0, 7),
      isSeries: true,
    }
  );

  return lists;
}

async function seed() {
  await mongoose.connect(connectionString);
  try {
    await Content.deleteMany({});
    await List.deleteMany({});
    const content = await Content.insertMany(data.content, { ordered: false });
    const lists = await List.insertMany(await buildLists(), { ordered: false });
    console.log(`Seeded ${content.length} content items and ${lists.length} lists. No user accounts created.`);
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error('Error seeding data:', error.message);
  process.exit(1);
});
