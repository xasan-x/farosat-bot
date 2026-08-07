// SQLite ma'lumotlar bazasi bilan ishlash: ulanish, jadval yaratish va so'rovlar

const path = require('path');
const Database = require('better-sqlite3');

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
// (username /addfarosat komandasida @username orqali foydalanuvchini topish uchun kerak)
const existingColumns = db.prepare('PRAGMA table_info(users_scores)').all();
const hasUsernameColumn = existingColumns.some((col) => col.name === 'username');
if (!hasUsernameColumn) {
  db.exec('ALTER TABLE users_scores ADD COLUMN username TEXT');
}

const getUserStmt = db.prepare(
  'SELECT * FROM users_scores WHERE chat_id = ? AND user_id = ?'
);

const findUserByUsernameStmt = db.prepare(
  'SELECT * FROM users_scores WHERE chat_id = ? AND username = ? COLLATE NOCASE'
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

// Username bo'yicha shu guruh (chat_id) doirasida foydalanuvchini topadi (@ belgisiz, katta-kichik harf farqsiz)
function findUserByUsername(chatId, username) {
  return findUserByUsernameStmt.get(chatId, username);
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

module.exports = {
  db,
  getOrCreateUser,
  addScore,
  getTop30,
  resetGroupScores,
  findUserByUsername,
  addScoreToUser,
};
