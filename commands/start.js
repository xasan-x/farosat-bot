// "/start" komandasi: shaxsiy chatda botni tanishtiradi va guruhga qo'shish tugmasini beradi

async function handleStart(bot, msg) {
  const chatId = msg.chat.id;

  const text =
    "👋 Salom! Men Faollik Bot — guruhingizdagi eng faol a'zolarni kuzatib boraman va har kuni hamda har oyning boshida reyting e'lon qilaman.\n\n" +
    "Meni guruhingizga qo'shish uchun pastdagi tugmani bosing 👇";

  try {
    const me = await bot.getMe();

    await bot.sendMessage(chatId, text, {
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "➕ Guruhga qo'shish",
              url: `https://t.me/${me.username}?startgroup=true`,
            },
          ],
        ],
      },
    });
  } catch (err) {
    console.error('start komandasida xatolik:', err);
  }
}

module.exports = { handleStart };
