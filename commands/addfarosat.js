// "/addfarosat @username son" komandasi: faqat bot egasi uchun - ko'rsatilgan
// foydalanuvchining score'iga (musbat yoki manfiy) son qo'shadi

const { findUserByUsername, addScoreToUser } = require('../db');
const { isAdmin, ADMIN_ONLY_TEXT } = require('../utils/adminCheck');

const USAGE_TEXT = "❗ Foydalanish: /addfarosat @username son";

async function handleAddFarosat(bot, msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  try {
    if (!isAdmin(userId)) {
      await bot.sendMessage(chatId, ADMIN_ONLY_TEXT, { reply_to_message_id: msg.message_id });
      return;
    }

    // "/addfarosat" yoki "/addfarosat@farosatGramBot" dan keyin "@username son" kutiladi
    const match = msg.text.match(/^\/addfarosat(?:@\w+)?\s+@(\w+)\s+(-?\d+)\s*$/i);
    if (!match) {
      await bot.sendMessage(chatId, USAGE_TEXT, { reply_to_message_id: msg.message_id });
      return;
    }

    const username = match[1];
    const amount = parseInt(match[2], 10);

    const user = findUserByUsername(chatId, username);
    if (!user) {
      await bot.sendMessage(
        chatId,
        "❗ Bu foydalanuvchi hali botdan foydalanmagan, shuning uchun uni topib bo'lmadi. Avval o'sha odam kamida bir marta /farosat bosishi kerak.",
        { reply_to_message_id: msg.message_id }
      );
      return;
    }

    const updated = addScoreToUser(chatId, user.user_id, amount);

    await bot.sendMessage(
      chatId,
      `✅ @${user.username} ga ${amount} farosat qo'shildi (yangi jami: ${updated.score}).`,
      { reply_to_message_id: msg.message_id }
    );
  } catch (err) {
    console.error('addfarosat komandasida xatolik:', err);
  }
}

module.exports = { handleAddFarosat };
