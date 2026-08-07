// "/addfarosat son" komandasi: faqat bot egasi uchun - ikki xil ishlatilishni qo'llab-quvvatlaydi:
// 1) reply-based: kimningdir xabariga javob (reply) qilib yozilsa, faqat o'sha bitta odamga ta'sir qiladi
// 2) "all" rejimi: "/addfarosat all son" - reply talab qilinmaydi, shu guruhdagi barcha
//    ro'yxatdan o'tgan foydalanuvchilarga bir vaqtda qo'llanadi

const { findOrCreateUser, addScoreToUser, addFarosatToAllInGroup } = require('../db');
const { isAdmin, ADMIN_ONLY_TEXT } = require('../utils/adminCheck');
const { resolveReplyTarget } = require('../utils/replyTarget');
const { getDisplayName } = require('../utils/name');
const { sendCongratsIfCrossed200 } = require('../utils/congrats');

const USAGE_TEXT =
  "❗ Foydalanish: kimningdir xabariga javob qilib /addfarosat son deb yozing, " +
  "YOKI butun guruhga qo'llash uchun /addfarosat all son deb yozing.";

const EMPTY_GROUP_TEXT =
  "❗ Bu guruhda hali hech kim ro'yxatdan o'tmagan (hech kim /farosat bosmagan).";

async function handleAddFarosat(bot, msg) {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const text = msg.text || '';

  try {
    if (!isAdmin(userId)) {
      await bot.sendMessage(chatId, ADMIN_ONLY_TEXT, { reply_to_message_id: msg.message_id });
      return;
    }

    // "/addfarosat all son" yoki "/addfarosat@farosatGramBot all son" - guruhdagi barchasiga
    const allMatch = text.match(/^\/addfarosat(?:@\w+)?\s+all\s+(\d+)\s*$/i);
    if (allMatch) {
      const amount = parseInt(allMatch[1], 10);
      const results = addFarosatToAllInGroup(chatId, amount);

      if (results.length === 0) {
        await bot.sendMessage(chatId, EMPTY_GROUP_TEXT, { reply_to_message_id: msg.message_id });
        return;
      }

      await bot.sendMessage(
        chatId,
        `✅ Shu guruhdagi ${results.length} nafar foydalanuvchiga har biriga ${amount} farosat qo'shildi.`,
        { reply_to_message_id: msg.message_id }
      );

      // 200 chegarasini aynan shu safar birinchi marta kesib o'tganlar bo'lsa,
      // har biriga alohida-alohida maxsus tabrik xabari yuboriladi
      for (const u of results) {
        await sendCongratsIfCrossed200(bot, chatId, u.fullName, u.scoreBefore, u.scoreAfter);
      }
      return;
    }

    if (!msg.reply_to_message) {
      await bot.sendMessage(chatId, USAGE_TEXT, { reply_to_message_id: msg.message_id });
      return;
    }

    const targetUser = await resolveReplyTarget(bot, msg);
    if (!targetUser) return;

    // "/addfarosat" yoki "/addfarosat@farosatGramBot" dan keyin musbat butun son kutiladi
    const match = text.match(/^\/addfarosat(?:@\w+)?\s+(\d+)\s*$/i);
    if (!match) {
      await bot.sendMessage(chatId, USAGE_TEXT, { reply_to_message_id: msg.message_id });
      return;
    }

    const amount = parseInt(match[1], 10);
    const fullName = getDisplayName(targetUser);

    const user = findOrCreateUser(chatId, targetUser);
    const scoreBefore = user.score;
    const updated = addScoreToUser(chatId, targetUser.id, amount);

    await bot.sendMessage(
      chatId,
      `✅ ${fullName}ga ${amount} farosat qo'shildi (yangi jami: ${updated.score}).`,
      { reply_to_message_id: msg.message_id }
    );

    // 200 chegarasi aynan shu safar birinchi marta kesib o'tilgan bo'lsa - maxsus tabrik xabari
    await sendCongratsIfCrossed200(bot, chatId, fullName, scoreBefore, updated.score);
  } catch (err) {
    console.error('addfarosat komandasida xatolik:', err);
  }
}

module.exports = { handleAddFarosat };
