// Reply-based admin komandalar (/addfarosat, /removefarosat, /removetime) uchun
// umumiy tekshiruv: admin javob qilib yozganmi va maqsad foydalanuvchi bot emasmi

const NO_REPLY_TEXT =
  "❗ Bu komandani ishlatish uchun kerakli odamning xabariga javob (reply) qilib yozing.";

const TARGET_IS_BOT_TEXT = "❗ Botlarga farosat qo'shib yoki ayirib bo'lmaydi.";

// Reply qilingan xabardan maqsad foydalanuvchi (Telegram user) obyektini qaytaradi.
// Reply mavjud bo'lmasa yoki maqsad bot bo'lsa - mos xabarni yuborib null qaytaradi.
async function resolveReplyTarget(bot, msg) {
  const chatId = msg.chat.id;

  if (!msg.reply_to_message) {
    await bot.sendMessage(chatId, NO_REPLY_TEXT, { reply_to_message_id: msg.message_id });
    return null;
  }

  const targetUser = msg.reply_to_message.from;

  if (targetUser.is_bot) {
    await bot.sendMessage(chatId, TARGET_IS_BOT_TEXT, { reply_to_message_id: msg.message_id });
    return null;
  }

  return targetUser;
}

module.exports = { resolveReplyTarget };
