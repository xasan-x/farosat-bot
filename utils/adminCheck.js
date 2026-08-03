// Admin (bot egasi) tekshiruvi: faqat process.env.ADMIN_ID ga mos user_id ruxsat oladi

function isAdmin(userId) {
  return String(userId) === String(process.env.ADMIN_ID);
}

const ADMIN_ONLY_TEXT = '🚫 Kechirasiz, sizning huquqingiz bu komandani ishlatish uchun yetarli emas.';

module.exports = { isAdmin, ADMIN_ONLY_TEXT };
