// "/reset" komandasi: faqat bot egasi uchun — shu guruhdagi foydalanuvchilarning score'ini 0 ga tushiradi

const { resetGroupScores } = require('../db');
const { isAdmin, ADMIN_ONLY_TEXT } = require('../utils/adminCheck');

async function handleReset(bot, msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  try {
    if (!isAdmin(userId)) {
      await bot.sendMessage(chatId, ADMIN_ONLY_TEXT, { reply_to_message_id: msg.message_id });
      return;
    }

    resetGroupScores(chatId);

    await bot.sendMessage(
      chatId,
      '✅ Shu guruhdagi barcha foydalanuvchilarning farosati 0 ga tushirildi va kunlik cheklov bekor qilindi.',
      { reply_to_message_id: msg.message_id }
    );
  } catch (err) {
    console.error('reset komandasida xatolik:', err);
  }
}

module.exports = { handleReset };
