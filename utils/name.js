// Telegram foydalanuvchisidan ko'rsatish uchun ism (ism + familiya, bo'lmasa username) hosil qiladi

function getDisplayName(from) {
  const parts = [from.first_name, from.last_name].filter(Boolean);
  if (parts.length > 0) return parts.join(' ');
  if (from.username) return `@${from.username}`;
  return `Foydalanuvchi ${from.id}`;
}

module.exports = { getDisplayName };
