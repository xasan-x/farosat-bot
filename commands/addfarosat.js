// "/addfarosat son" komandasi (reply-based): faqat bot egasi uchun - admin
// kimningdir xabariga javob (reply) qilib yozganda, o'sha foydalanuvchining
// score'iga son qo'shadi

const { findOrCreateUser, addScoreToUser } = require('../db');
const { isAdmin, ADMIN_ONLY_TEXT } = require('../utils/adminCheck');
const { resolveReplyTarget } = require('../utils/replyTarget');
const { getDisplayName } = require('../utils/name');
const { sendCongratsIfCrossed200 } = require('../utils/congrats');

const USAGE_TEXT =
  "❗ Foydalanish: kimningdir xabariga javob qilib /addfarosat son deb yozing.";

async function handleAddFarosat(bot, msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  try {
    if (!isAdmin(userId)) {
      await bot.sendMessage(chatId, ADMIN_ONLY_TEXT, { reply_to_message_id: msg.message_id });
      return;
    }

    const targetUser = await resolveReplyTarget(bot, msg);
    if (!targetUser) return;

    // "/addfarosat" yoki "/addfarosat@farosatGramBot" dan keyin musbat butun son kutiladi
    const match = msg.text.match(/^\/addfarosat(?:@\w+)?\s+(\d+)\s*$/i);
    if (!match) {
      await bot.sendMessage(chatId, USAGE_TEXT, { reply_to_message_id: msg.message_id });
      return;
    }

    const amount = parseInt(match[1], 10);
    const fullName = getDisplayName(targetUser);

    const user = findOrCreateUser(chatId, targetUser);
    const scoreBefore = user.score;
    const updated = addScoreToUser(chatId, targetUser.id, amount);

    await bot.sendMessage(
      chatId,
      `✅ ${fullName}ga ${amount} farosat qo'shildi (yangi jami: ${updated.score}).`,
      { reply_to_message_id: msg.message_id }
    );

    // 200 chegarasi aynan shu safar birinchi marta kesib o'tilgan bo'lsa - maxsus tabrik xabari
    await sendCongratsIfCrossed200(bot, chatId, fullName, scoreBefore, updated.score);
  } catch (err) {
    console.error('addfarosat komandasida xatolik:', err);
  }
}

module.exports = { handleAddFarosat };
