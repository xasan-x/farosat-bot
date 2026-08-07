// "/removefarosat @username son" komandasi: faqat bot egasi uchun - ko'rsatilgan
// foydalanuvchining score'idan son ayiradi (natija 0 dan pastga tushmaydi)

const { findUserByUsername, addScoreToUser } = require('../db');
const { isAdmin, ADMIN_ONLY_TEXT } = require('../utils/adminCheck');

const USAGE_TEXT = "❗ Foydalanish: /removefarosat @username son";

async function handleRemoveFarosat(bot, msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  try {
    if (!isAdmin(userId)) {
      await bot.sendMessage(chatId, ADMIN_ONLY_TEXT, { reply_to_message_id: msg.message_id });
      return;
    }

    // "/removefarosat" yoki "/removefarosat@farosatGramBot" dan keyin "@username son" kutiladi
    // Son musbat butun son bo'lishi shart (bu komanda ayirish uchun, "-10" kabi kiritish xato)
    const match = msg.text.match(/^\/removefarosat(?:@\w+)?\s+@(\w+)\s+(\d+)\s*$/i);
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
        "❗ Bu foydalanuvchi hali botdan foydalanmagan, shuning uchun uni topib bo'lmadi.",
        { reply_to_message_id: msg.message_id }
      );
      return;
    }

    const updated = addScoreToUser(chatId, user.user_id, -amount);

    await bot.sendMessage(
      chatId,
      `✅ @${user.username} dan ${amount} farosat ayirildi (yangi jami: ${updated.score}).`,
      { reply_to_message_id: msg.message_id }
    );
  } catch (err) {
    console.error('removefarosat komandasida xatolik:', err);
  }
}

module.exports = { handleRemoveFarosat };
