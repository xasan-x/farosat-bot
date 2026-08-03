// Asia/Tashkent vaqt zonasi bo'yicha sana bilan ishlash uchun yordamchi funksiyalar

const TIMEZONE = 'Asia/Tashkent';

// "en-CA" lokali sanani to'g'ridan-to'g'ri YYYY-MM-DD formatida qaytaradi
const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

// Hozirgi sanani Asia/Tashkent bo'yicha "YYYY-MM-DD" ko'rinishida qaytaradi
function getTashkentDateString() {
  return formatter.format(new Date());
}

module.exports = { getTashkentDateString };
