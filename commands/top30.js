// "/top30" komandasi: guruhdagi eng yuqori 30 ta foydalanuvchini ko'rsatadi

const { getTop30 } = require('../db');

async function handleTop30(bot, msg) {
  const chatId = msg.chat.id;

  try {
    const top = getTop30(chatId);

    if (top.length === 0) {
      await bot.sendMessage(
        chatId,
        'Hozircha bu guruhda hech kim farosat oshirmagan. Birinchi bo\'ling: /farosat',
        { reply_to_message_id: msg.message_id }
      );
      return;
    }

    const lines = top.map(
      (u, i) => `${i + 1}. ${u.full_name} — ${u.score} farosat`
    );

    const text = `🏆 TOP 30 FAROSAT REYTINGI\n${lines.join('\n')}`;

    await bot.sendMessage(chatId, text, { reply_to_message_id: msg.message_id });
  } catch (err) {
    console.error('top30 komandasida xatolik:', err);
  }
}

module.exports = { handleTop30 };
