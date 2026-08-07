// "/removetime" komandasi (reply-based, parametrsiz): faqat bot egasi uchun -
// admin kimningdir xabariga javob (reply) qilib yozganda, o'sha foydalanuvchining
// bugungi kunlik cheklovini bekor qiladi (score'ga tegmaydi)

const { findOrCreateUser, resetUserCooldown } = require('../db');
const { isAdmin, ADMIN_ONLY_TEXT } = require('../utils/adminCheck');
const { resolveReplyTarget } = require('../utils/replyTarget');
const { getDisplayName } = require('../utils/name');

async function handleRemoveTime(bot, msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;

  try {
    if (!isAdmin(userId)) {
      await bot.sendMessage(chatId, ADMIN_ONLY_TEXT, { reply_to_message_id: msg.message_id });
      return;
    }

    const targetUser = await resolveReplyTarget(bot, msg);
    if (!targetUser) return;

    const fullName = getDisplayName(targetUser);

    findOrCreateUser(chatId, targetUser);
    resetUserCooldown(chatId, targetUser.id);

    await bot.sendMessage(
      chatId,
      `✅ ${fullName}ning bugungi kunlik cheklovi bekor qilindi, u yana /farosat bosa oladi.`,
      { reply_to_message_id: msg.message_id }
    );
  } catch (err) {
    console.error('removetime komandasida xatolik:', err);
  }
}

module.exports = { handleRemoveTime };
