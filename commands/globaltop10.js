// "/globaltop10" komandasi: barcha guruhlar bo'yicha birlashtirilgan TOP 10
// (bir foydalanuvchi bir nechta guruhda bo'lsa, faqat eng yuqori score'i hisobga olinadi)

const { getGlobalTop10 } = require('../db');

const MEDALS = ['🥇', '🥈', '🥉'];

async function handleGlobalTop10(bot, msg) {
  const chatId = msg.chat.id;

  try {
    const top = getGlobalTop10();

    if (top.length === 0) {
      await bot.sendMessage(chatId, 'Hozircha hech kimda farosat yo\'q.', {
        reply_to_message_id: msg.message_id,
      });
      return;
    }

    const lines = top.map((u, i) => {
      const rank = MEDALS[i] || `${i + 1}.`;
      return `${rank} ${u.full_name} — ${u.score} farosat`;
    });

    const text = `🌍 Global TOP 10 (barcha guruhlar bo'yicha)\n\n${lines.join('\n')}`;

    await bot.sendMessage(chatId, text, { reply_to_message_id: msg.message_id });
  } catch (err) {
    console.error('globaltop10 komandasida xatolik:', err);
  }
}

module.exports = { handleGlobalTop10 };
