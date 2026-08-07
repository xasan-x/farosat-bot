// SQLite ma'lumotlar bazasi bilan ishlash: ulanish, jadval yaratish va so'rovlar

const path = require('path');
const Database = require('better-sqlite3');
const { getDisplayName } = require('./utils/name');

const dbPath = process.env.DB_PATH || path.join(__dirname, 'farosat.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// Har bir guruhdagi har bir foydalanuvchi uchun bitta yozuv (chat_id + user_id unique)
db.exec(`
  CREATE TABLE IF NOT EXISTS users_scores (
    chat_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    full_name TEXT NOT NULL,
    score INTEGER NOT NULL DEFAULT 0,
    last_used_date TEXT,
    PRIMARY KEY (chat_id, user_id)
  );
`);

// Eski bazalarda username ustuni bo'lmasligi mumkin - shu holatda uni qo'shib qo'yamiz
const existingColumns = db.prepare('PRAGMA table_info(users_scores)').all();
const hasUsernameColumn = existingColumns.some((col) => col.name === 'username');
if (!hasUsernameColumn) {
  db.exec('ALTER TABLE users_scores ADD COLUMN username TEXT');
}

const getUserStmt = db.prepare(
  'SELECT * FROM users_scores WHERE chat_id = ? AND user_id = ?'
);

const insertUserStmt = db.prepare(`
  INSERT INTO users_scores (chat_id, user_id, full_name, username, score, last_used_date)
  VALUES (?, ?, ?, ?, 0, NULL)
`);

const updateProfileStmt = db.prepare(`
  UPDATE users_scores SET full_name = ?, username = ? WHERE chat_id = ? AND user_id = ?
`);

const addScoreToUserStmt = db.prepare(`
  UPDATE users_scores SET score = MAX(0, score + ?) WHERE chat_id = ? AND user_id = ?
`);

const addScoreStmt = db.prepare(`
  UPDATE users_scores
  SET score = score + ?, last_used_date = ?, full_name = ?
  WHERE chat_id = ? AND user_id = ?
`);

const getTop30Stmt = db.prepare(`
  SELECT full_name, score FROM users_scores
  WHERE chat_id = ?
  ORDER BY score DESC
  LIMIT 30
`);

const resetGroupScoresStmt = db.prepare(`
  UPDATE users_scores SET score = 0, last_used_date = NULL WHERE chat_id = ?
`);

// Har bir user_id uchun (barcha guruhlar bo'yicha) eng yuqori score'ga ega qatorni tanlaydi,
// so'ng shu qatorlarni score bo'yicha kamayish tartibida saralab, TOP 10 tasini qaytaradi
const getGlobalTop10Stmt = db.prepare(`
  WITH ranked AS (
    SELECT user_id, full_name, score,
           ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY score DESC, chat_id ASC) AS rn
    FROM users_scores
  )
  SELECT full_name, score FROM ranked
  WHERE rn = 1
  ORDER BY score DESC
  LIMIT 10
`);

const blockUserCooldownTodayStmt = db.prepare(`
  UPDATE users_scores SET last_used_date = ? WHERE chat_id = ? AND user_id = ?
`);

const getGroupUsersStmt = db.prepare(`
  SELECT user_id, full_name, score FROM users_scores WHERE chat_id = ?
`);

const addScoreToAllInGroupStmt = db.prepare(`
  UPDATE users_scores SET score = MAX(0, score + ?) WHERE chat_id = ?
`);

const blockAllInGroupTodayStmt = db.prepare(`
  UPDATE users_scores SET last_used_date = ? WHERE chat_id = ?
`);

// Guruhdagi foydalanuvchi profilini topadi, topilmasa yangi yozuv yaratadi
function getOrCreateUser(chatId, userId, fullName, username) {
  const normalizedUsername = username || null;
  let user = getUserStmt.get(chatId, userId);
  if (!user) {
    insertUserStmt.run(chatId, userId, fullName, normalizedUsername);
    user = getUserStmt.get(chatId, userId);
  } else if (user.full_name !== fullName || user.username !== normalizedUsername) {
    // Ism yoki username o'zgargan bo'lishi mumkin - bazadagi qiymatlarni yangilab boramiz
    updateProfileStmt.run(fullName, normalizedUsername, chatId, userId);
    user.full_name = fullName;
    user.username = normalizedUsername;
  }
  return user;
}

// Reply qilingan Telegram foydalanuvchi obyektidan (msg.reply_to_message.from)
// shu guruhdagi profilni topadi, topilmasa yangi yozuv (score=0) yaratadi
function findOrCreateUser(chatId, targetUser) {
  const fullName = getDisplayName(targetUser);
  return getOrCreateUser(chatId, targetUser.id, fullName, targetUser.username);
}

// Foydalanuvchi score'iga son qo'shadi/ayiradi (manfiy bo'lishi mumkin), lekin score 0 dan pastga tushmaydi
function addScoreToUser(chatId, userId, amount) {
  addScoreToUserStmt.run(amount, chatId, userId);
  return getUserStmt.get(chatId, userId);
}

// Foydalanuvchi score'iga qo'shadi va bugungi sanani last_used_date sifatida saqlaydi
function addScore(chatId, userId, amount, fullName, dateString) {
  addScoreStmt.run(amount, dateString, fullName, chatId, userId);
  return getUserStmt.get(chatId, userId);
}

// Shu guruh bo'yicha eng yuqori 30 ta foydalanuvchini qaytaradi
function getTop30(chatId) {
  return getTop30Stmt.all(chatId);
}

// Shu guruh (chat_id) doirasidagi barcha foydalanuvchilarning score'ini 0 ga
// tushiradi va last_used_date'ni tozalaydi - shu bilan kunlik cheklov ham
// bekor bo'ladi. Boshqa guruhlarning ma'lumotiga tegmaydi.
function resetGroupScores(chatId) {
  resetGroupScoresStmt.run(chatId);
}

// Barcha guruhlar bo'yicha birlashtirilgan TOP 10'ni qaytaradi - bir foydalanuvchi
// bir nechta guruhda qatnashgan bo'lsa, faqat uning eng yuqori score'i hisobga olinadi
function getGlobalTop10() {
  return getGlobalTop10Stmt.all();
}

// Bitta foydalanuvchining last_used_date'ini bugungi sanaga o'rnatadi (score'ga tegmaydi) -
// shu bilan u xuddi bugun /farosat bosib bo'lgandek, ertaga 00:00 gacha qayta bosolmaydi
function blockUserCooldownToday(chatId, userId, todayDateString) {
  blockUserCooldownTodayStmt.run(todayDateString, chatId, userId);
  return getUserStmt.get(chatId, userId);
}

// Shu guruhdagi (chat_id) barcha foydalanuvchilarning score'iga bitta SQL so'rov orqali
// bir vaqtda `delta` qo'llaydi (manfiy bo'lsa ayiradi), natija hech qachon 0 dan pastga
// tushmaydi. Har bir foydalanuvchi uchun oldingi/keyingi score'ni qaytaradi - shu orqali
// chaqiruvchi taraf 200 chegarasi kabi holatlarni alohida-alohida tekshira oladi
function applyScoreDeltaToAllInGroup(chatId, delta) {
  const before = getGroupUsersStmt.all(chatId);
  if (before.length === 0) return [];

  addScoreToAllInGroupStmt.run(delta, chatId);

  const after = getGroupUsersStmt.all(chatId);
  const afterScoreByUserId = new Map(after.map((u) => [u.user_id, u.score]));

  return before.map((u) => ({
    userId: u.user_id,
    fullName: u.full_name,
    scoreBefore: u.score,
    scoreAfter: afterScoreByUserId.get(u.user_id),
  }));
}

// Shu guruhdagi barcha foydalanuvchilarning score'iga bittada `amount` qo'shadi
function addFarosatToAllInGroup(chatId, amount) {
  return applyScoreDeltaToAllInGroup(chatId, amount);
}

// Shu guruhdagi barcha foydalanuvchilarning score'idan bittada `amount` ayiradi
// (natija hech qachon 0 dan pastga tushmaydi)
function removeFarosatFromAllInGroup(chatId, amount) {
  return applyScoreDeltaToAllInGroup(chatId, -amount);
}

// Shu guruhdagi barcha foydalanuvchilarning last_used_date'ini bugungi sanaga o'rnatadi
// (score'ga tegmaydi) - shu bilan hammasi bugun /farosat bosolmaydigan bo'lib qoladi.
// Ta'sirlangan foydalanuvchilar sonini qaytaradi
function blockAllInGroupToday(chatId, todayDateString) {
  const users = getGroupUsersStmt.all(chatId);
  if (users.length === 0) return 0;

  blockAllInGroupTodayStmt.run(todayDateString, chatId);
  return users.length;
}

module.exports = {
  db,
  getOrCreateUser,
  findOrCreateUser,
  addScore,
  getTop30,
  resetGroupScores,
  blockUserCooldownToday,
  addScoreToUser,
  getGlobalTop10,
  addFarosatToAllInGroup,
  removeFarosatFromAllInGroup,
  blockAllInGroupToday,
};
