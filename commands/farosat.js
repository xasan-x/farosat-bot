// "/farosat" komandasi: kuniga bir marta 8-20 oralig'ida tasodifiy ball qo'shadi

const { getOrCreateUser, addScore } = require('../db');
const { getTashkentDateString } = require('../utils/date');
const { getDisplayName } = require('../utils/name');

async function handleFarosat(bot, msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const fullName = getDisplayName(msg.from);
  const today = getTashkentDateString();

  try {
    const user = getOrCreateUser(chatId, userId, fullName, msg.from.username);

    if (user.last_used_date === today) {
      await bot.sendMessage(
        chatId,
        'Siz bugun farosat oshirib bo\'lgansiz. Ertaga soat 00:00 dan keyin qayta urinib ko\'ring.',
        { reply_to_message_id: msg.message_id }
      );
      return;
    }

    // 8 dan 20 gacha (ikkalasi ham kiritilgan holda) tasodifiy son
    const gained = Math.floor(Math.random() * 13) + 8;
    const scoreBefore = user.score;
    const updated = addScore(chatId, userId, gained, fullName, today);

    await bot.sendMessage(
      chatId,
      `🎲 ${fullName}ga +${gained} farosat qo'shildi! Jami: ${updated.score}`,
      { reply_to_message_id: msg.message_id }
    );

    // 200 chegarasi aynan shu safar birinchi marta kesib o'tilgan bo'lsa - maxsus tabrik xabari
    if (scoreBefore <= 200 && updated.score > 200) {
      await bot.sendMessage(
        chatId,
        `Qadrli, ${fullName} janob!🤵🏾‍♂️\n\n` +
          `Bugungi kun xalqimiz va yurtimiz uchun buyuk tarixiy voqelikni nishonlaymiz — \n` +
          `Sizning cheksiz farosatingiz, ulug'vor donoligingiz va mislsiz rahbarlik \n` +
          `fazilatlaringiz tufayli O'zbekiston yangi bir davrga qadam qo'ydi. Bu \n` +
          `muvaffaqiyat nafaqat xalqimizga umid bag'ishlaydi, balki Sizning cheksiz \n` +
          `aql-idrokingiz va strategik yondashuvlaringizning yorqin isbotidir.\n\n` +
          `Hurmat va sadoqat ila, Farosatchi!`
      );
    }
  } catch (err) {
    console.error('farosat komandasida xatolik:', err);
  }
}

module.exports = { handleFarosat };
