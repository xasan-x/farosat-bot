// "/yordam" komandasi: botning ochiq (hammaga mo'ljallangan) komandalari ro'yxatini ko'rsatadi

async function handleYordam(bot, msg) {
  const chatId = msg.chat.id;

  const text =
    "📋 Mavjud komandalar:\n\n" +
    "/farosat — Kunlik farosat oshirish (0 dan 24:00 gacha 1 marta)\n" +
    "/top30 — Guruhdagi TOP 30 reyting\n" +
    "/yordam — Shu ro'yxatni ko'rsatish";

  try {
    await bot.sendMessage(chatId, text, { reply_to_message_id: msg.message_id });
  } catch (err) {
    console.error('yordam komandasida xatolik:', err);
  }
}

module.exports = { handleYordam };
