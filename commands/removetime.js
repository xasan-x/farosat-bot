// "/removetime" komandasi: faqat bot egasi uchun - ikki xil ishlatilishni qo'llab-quvvatlaydi:
// 1) reply-based: kimningdir xabariga javob (reply) qilib yozilsa, faqat o'sha bitta odamni
//    BUGUN /farosat bosolmaydigan qilib qo'yadi (score'ga tegmaydi)
// 2) "all" rejimi: "/removetime all" - reply talab qilinmaydi, shu guruhdagi barcha
//    ro'yxatdan o'tgan foydalanuvchilarning bugungi /farosat huquqini bir vaqtda olib qo'yadi

const { findOrCreateUser, blockUserCooldownToday, blockAllInGroupToday } = require('../db');
const { isAdmin, ADMIN_ONLY_TEXT } = require('../utils/adminCheck');
const { resolveReplyTarget } = require('../utils/replyTarget');
const { getDisplayName } = require('../utils/name');
const { getTashkentDateString } = require('../utils/date');

const USAGE_TEXT =
  "❗ Foydalanish: kimningdir xabariga javob qilib /removetime deb yozing, " +
  "YOKI butun guruhga qo'llash uchun /removetime all deb yozing.";

const EMPTY_GROUP_TEXT =
  "❗ Bu guruhda hali hech kim ro'yxatdan o'tmagan (hech kim /farosat bosmagan).";

async function handleRemoveTime(bot, msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const text = msg.text || '';

  try {
    if (!isAdmin(userId)) {
      await bot.sendMessage(chatId, ADMIN_ONLY_TEXT, { reply_to_message_id: msg.message_id });
      return;
    }

    // "/removetime all" yoki "/removetime@farosatGramBot all" - guruhdagi barchasiga
    const allMatch = text.match(/^\/removetime(?:@\w+)?\s+all\s*$/i);
    if (allMatch) {
      const today = getTashkentDateString();
      const count = blockAllInGroupToday(chatId, today);

      if (count === 0) {
        await bot.sendMessage(chatId, EMPTY_GROUP_TEXT, { reply_to_message_id: msg.message_id });
        return;
      }

      await bot.sendMessage(
        chatId,
        `✅ Shu guruhdagi ${count} nafar foydalanuvchining bugungi /farosat huquqi olib qo'yildi.`,
        { reply_to_message_id: msg.message_id }
      );
      return;
    }

    if (!msg.reply_to_message) {
      await bot.sendMessage(chatId, USAGE_TEXT, { reply_to_message_id: msg.message_id });
      return;
    }

    const targetUser = await resolveReplyTarget(bot, msg);
    if (!targetUser) return;

    const fullName = getDisplayName(targetUser);

    findOrCreateUser(chatId, targetUser);
    const today = getTashkentDateString();
    blockUserCooldownToday(chatId, targetUser.id, today);

    await bot.sendMessage(
      chatId,
      `✅ ${fullName}ning bugungi /farosat huquqi olib qo'yildi, u ertaga 00:00 dan keyin qayta bosa oladi.`,
      { reply_to_message_id: msg.message_id }
    );
  } catch (err) {
    console.error('removetime komandasida xatolik:', err);
  }
}

module.exports = { handleRemoveTime };
