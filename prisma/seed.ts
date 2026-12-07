import { PrismaClient } from "@prisma/client";
import { lessons, media } from "../src/lib/data";

const prisma = new PrismaClient();

async function main() {
  for (const [order, card] of lessons.entries()) {
    await prisma.lessonCard.upsert({
      where: { id: card.id },
      update: { category: card.category, title: card.title, hakkaText: card.hakkaText, pinyin: card.pinyin, mandarinText: card.mandarinText, audioUrl: card.audioUrl, vocabularyJson: card.vocabularyJson, order },
      create: { id: card.id, category: card.category, title: card.title, hakkaText: card.hakkaText, pinyin: card.pinyin, mandarinText: card.mandarinText, audioUrl: card.audioUrl, vocabularyJson: card.vocabularyJson, order },
    });
  }
  await prisma.mediaContent.upsert({
    where: { id: media.id },
    update: { title: media.title, artist: media.artist, youtubeId: media.youtubeId, lyricsJson: media.lyricsJson },
    create: { id: media.id, title: media.title, artist: media.artist, youtubeId: media.youtubeId, lyricsJson: media.lyricsJson },
  });
  console.log(`Seeded ${lessons.length} lesson cards and 1 media item.`);
}

main().catch((error) => { console.error(error); process.exit(1); }).finally(() => prisma.$disconnect());
