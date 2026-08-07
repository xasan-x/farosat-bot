// "/removefarosat son" komandasi: faqat bot egasi uchun - ikki xil ishlatilishni qo'llab-quvvatlaydi:
// 1) reply-based: kimningdir xabariga javob (reply) qilib yozilsa, faqat o'sha bitta odamga ta'sir qiladi
// 2) "all" rejimi: "/removefarosat all son" - reply talab qilinmaydi, shu guruhdagi barcha
//    ro'yxatdan o'tgan foydalanuvchilardan bir vaqtda ayiradi (natija 0 dan pastga tushmaydi)

const { findOrCreateUser, addScoreToUser, removeFarosatFromAllInGroup } = require('../db');
const { isAdmin, ADMIN_ONLY_TEXT } = require('../utils/adminCheck');
const { resolveReplyTarget } = require('../utils/replyTarget');
const { getDisplayName } = require('../utils/name');

const USAGE_TEXT =
  "❗ Foydalanish: kimningdir xabariga javob qilib /removefarosat son deb yozing, " +
  "YOKI butun guruhga qo'llash uchun /removefarosat all son deb yozing.";

const EMPTY_GROUP_TEXT =
  "❗ Bu guruhda hali hech kim ro'yxatdan o'tmagan (hech kim /farosat bosmagan).";

async function handleRemoveFarosat(bot, msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const text = msg.text || '';

  try {
    if (!isAdmin(userId)) {
      await bot.sendMessage(chatId, ADMIN_ONLY_TEXT, { reply_to_message_id: msg.message_id });
      return;
    }

    // "/removefarosat all son" yoki "/removefarosat@farosatGramBot all son" - guruhdagi barchasidan
    const allMatch = text.match(/^\/removefarosat(?:@\w+)?\s+all\s+(\d+)\s*$/i);
    if (allMatch) {
      const amount = parseInt(allMatch[1], 10);
      const results = removeFarosatFromAllInGroup(chatId, amount);

      if (results.length === 0) {
        await bot.sendMessage(chatId, EMPTY_GROUP_TEXT, { reply_to_message_id: msg.message_id });
        return;
      }

      await bot.sendMessage(
        chatId,
        `✅ Shu guruhdagi ${results.length} nafar foydalanuvchidan har biridan ${amount} farosat ayirildi.`,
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

    // "/removefarosat" yoki "/removefarosat@farosatGramBot" dan keyin musbat butun son kutiladi
    const match = text.match(/^\/removefarosat(?:@\w+)?\s+(\d+)\s*$/i);
    if (!match) {
      await bot.sendMessage(chatId, USAGE_TEXT, { reply_to_message_id: msg.message_id });
      return;
    }

    const amount = parseInt(match[1], 10);
    const fullName = getDisplayName(targetUser);

    findOrCreateUser(chatId, targetUser);
    const updated = addScoreToUser(chatId, targetUser.id, -amount);

    await bot.sendMessage(
      chatId,
      `✅ ${fullName}dan ${amount} farosat ayirildi (yangi jami: ${updated.score}).`,
      { reply_to_message_id: msg.message_id }
    );
  } catch (err) {
    console.error('removefarosat komandasida xatolik:', err);
  }
}

module.exports = { handleRemoveFarosat };
