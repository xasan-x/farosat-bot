// Foydalanuvchi score'i 200 chegarasidan birinchi marta oshganda yuboriladigan tabrik xabari

async function sendCongratsIfCrossed200(bot, chatId, fullName, scoreBefore, scoreAfter) {
  if (scoreBefore <= 200 && scoreAfter > 200) {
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
}

module.exports = { sendCongratsIfCrossed200 };
