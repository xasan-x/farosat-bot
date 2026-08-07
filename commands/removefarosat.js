// "/removefarosat son" komandasi (reply-based): faqat bot egasi uchun - admin
// kimningdir xabariga javob (reply) qilib yozganda, o'sha foydalanuvchining
// score'idan son ayiradi (natija 0 dan pastga tushmaydi)

const { findOrCreateUser, addScoreToUser } = require('../db');
const { isAdmin, ADMIN_ONLY_TEXT } = require('../utils/adminCheck');
const { resolveReplyTarget } = require('../utils/replyTarget');
const { getDisplayName } = require('../utils/name');

const USAGE_TEXT =
  "❗ Foydalanish: kimningdir xabariga javob qilib /removefarosat son deb yozing.";

async function handleRemoveFarosat(bot, msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  try {
    if (!isAdmin(userId)) {
      await bot.sendMessage(chatId, ADMIN_ONLY_TEXT, { reply_to_message_id: msg.message_id });
      return;
    }

    const targetUser = await resolveReplyTarget(bot, msg);
    if (!targetUser) return;

    // "/removefarosat" yoki "/removefarosat@farosatGramBot" dan keyin musbat butun son kutiladi
    const match = msg.text.match(/^\/removefarosat(?:@\w+)?\s+(\d+)\s*$/i);
    if (!match) {
      await bot.sendMessage(chatId, USAGE_TEXT, { reply_to_message_id: msg.message_id });
      return;
    }

    const amount = parseInt(match[1], 10);
    const fullName = getDisplayName(targetUser);

    findOrCreateUser(chatId, targetUser);
    const updated = addScoreToUser(chatId, targetUser.id, -amount);

    await bot.sendMessage(
      chatId,
      `✅ ${fullName}dan ${amount} farosat ayirildi (yangi jami: ${updated.score}).`,
      { reply_to_message_id: msg.message_id }
    );
  } catch (err) {
    console.error('removefarosat komandasida xatolik:', err);
  }
}

module.exports = { handleRemoveFarosat };
