import fs from 'fs';
import path from 'path';
import prisma from '../config/database';

function parseSqlTuples(sql: string, tableName: string): any[][] {
  const marker = `INSERT INTO "${tableName}" VALUES`;
  const index = sql.indexOf(marker);
  if (index === -1) return [];

  const startIndex = index + marker.length;

  // Find the end of the statement (the next non-string semicolon)
  let endIndex = startIndex;
  let inString = false;
  while (endIndex < sql.length) {
    const char = sql[endIndex];
    if (char === "'" && sql[endIndex - 1] !== '\\') {
      inString = !inString;
    }
    if (char === ';' && !inString) {
      break;
    }
    endIndex++;
  }

  const valuesStr = sql.substring(startIndex, endIndex).trim();

  const tuples: any[][] = [];
  let currentTuple: any[] = [];
  let currentVal = '';
  inString = false;
  let inTuple = false;

  for (let i = 0; i < valuesStr.length; i++) {
    const char = valuesStr[i];

    if (char === '(' && !inString) {
      inTuple = true;
      currentTuple = [];
      currentVal = '';
    } else if (char === ')' && !inString) {
      currentTuple.push(parseValue(currentVal.trim()));
      tuples.push(currentTuple);
      inTuple = false;
    } else if (char === ',' && !inString) {
      if (inTuple) {
        currentTuple.push(parseValue(currentVal.trim()));
        currentVal = '';
      }
    } else if (char === "'" && valuesStr[i - 1] !== '\\') {
      // Handle SQL escaped quotes: '' -> '
      if (inString && valuesStr[i + 1] === "'") {
        currentVal += "'";
        i++; // Skip the second quote
      } else {
        inString = !inString;
      }
    } else {
      if (inTuple) {
        currentVal += char;
      }
    }
  }

  return tuples;
}

function parseValue(val: string): any {
  const lower = val.toLowerCase();
  if (lower === 'null') return null;
  if (lower === 'true') return true;
  if (lower === 'false') return false;

  if (val.startsWith("'") && val.endsWith("'")) {
    return val.slice(1, -1);
  }

  const num = Number(val);
  return isNaN(num) ? val : num;
}

async function run() {
  console.log('🔄 Loading migration data.txt...');
  const filePath = path.join(__dirname, '../../migration data.txt');
  const sql = fs.readFileSync(filePath, 'utf8');

  console.log('🧹 Cleaning existing database records...');
  await prisma.readHistory.deleteMany();
  await prisma.bookmark.deleteMany();
  await prisma.rating.deleteMany();
  await prisma.author.deleteMany();
  await prisma.novelChapter.deleteMany();
  await prisma.novel.deleteMany();
  await prisma.user.deleteMany();

  // 1. Migrate Users
  console.log('👤 Migrating users...');
  const userTuples = parseSqlTuples(sql, 'auth_user');
  for (const tuple of userTuples) {
    const [id, _password, _lastLogin, _isSuperuser, username, firstName, lastName, email] = tuple;
    const name = [firstName, lastName].filter(Boolean).join(' ') || username;
    await prisma.user.create({
      data: {
        id,
        appwriteUserId: `legacy-${username.toLowerCase()}`,
        email: email || null,
        displayName: name || null,
      },
    });
  }
  console.log(`✓ Migrated ${userTuples.length} users.`);

  // 2. Migrate Novels
  console.log('📚 Migrating novels...');
  const novelTuples = parseSqlTuples(sql, 'novel');
  for (const tuple of novelTuples) {
    const [
      novel_id,
      novel_name,
      status,
      intro,
      novel_img_link,
      Rating,
      Action,
      Adventure,
      Fantasy,
      Isekai,
      Slice_of_Life,
      Read_Count,
    ] = tuple;

    await prisma.novel.create({
      data: {
        novelId: novel_id,
        novelName: novel_name,
        status: status ? 'Completed' : 'Ongoing',
        intro: intro || null,
        imageLink: novel_img_link || null,
        rating: Rating || 0.0,
        action: Action,
        adventure: Adventure,
        fantasy: Fantasy,
        isekai: Isekai,
        sliceOfLife: Slice_of_Life,
        readCount: Read_Count,
      },
    });
  }
  console.log(`✓ Migrated ${novelTuples.length} novels.`);

  // 3. Migrate Chapters
  console.log('📖 Migrating novel chapters...');
  const chapterTuples = parseSqlTuples(sql, 'novel_chapter');
  for (const tuple of chapterTuples) {
    const [novel_id, cpt_no, chapter_title, cpt_text, Descript_ID] = tuple;
    await prisma.novelChapter.create({
      data: {
        descriptId: Descript_ID,
        novelId: novel_id,
        chapterNo: cpt_no,
        chapterTitle: chapter_title || null,
        chapterText: cpt_text || null,
      },
    });
  }
  console.log(`✓ Migrated ${chapterTuples.length} chapters.`);

  // 4. Migrate Authors
  console.log('✍️ Migrating authors...');
  const authorTuples = parseSqlTuples(sql, 'authors');
  for (const tuple of authorTuples) {
    const [novel_id, Author] = tuple;
    await prisma.author.create({
      data: {
        novelId: novel_id,
        author: Author,
      },
    });
  }
  console.log(`✓ Migrated ${authorTuples.length} authors.`);

  // 5. Migrate Ratings
  console.log('⭐ Migrating ratings...');
  const ratingTuples = parseSqlTuples(sql, 'rating');
  for (const tuple of ratingTuples) {
    const [rating_id, userId, novelId, user_rating] = tuple;
    // Scale 10-point scale ratings down to 5-point scale (standard platform limits)
    const scaledRating = user_rating ? parseFloat(user_rating) / 2.0 : 0.0;
    await prisma.rating.create({
      data: {
        ratingId: rating_id,
        userId,
        novelId,
        userRating: scaledRating,
      },
    });
  }
  console.log(`✓ Migrated ${ratingTuples.length} ratings.`);

  // 6. Migrate Bookmarks
  console.log('🔖 Migrating bookmarks...');
  const bookmarkTuples = parseSqlTuples(sql, 'bookmark');
  for (const tuple of bookmarkTuples) {
    const [userId, novelId, cpt_no, bookmark_id] = tuple;
    await prisma.bookmark.create({
      data: {
        bookmarkId: bookmark_id,
        userId,
        novelId,
        chapterNo: cpt_no || 1, // Fallback if chapter number is null
      },
    });
  }
  console.log(`✓ Migrated ${bookmarkTuples.length} bookmarks.`);

  // 7. Migrate Read History
  console.log('📜 Migrating read history...');
  const historyTuples = parseSqlTuples(sql, 'read_history');
  for (const tuple of historyTuples) {
    const [userId, novelId, cpt_no, timeline] = tuple;
    await prisma.readHistory.create({
      data: {
        userId,
        novelId,
        chapterNo: cpt_no || 1,
        timeline: timeline ? new Date(timeline) : new Date(),
      },
    });
  }
  console.log(`✓ Migrated ${historyTuples.length} read history records.`);

  console.log('🎉 Data migration completed successfully!');
}

run()
  .catch((err) => {
    console.error('❌ Data migration failed:', err);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
