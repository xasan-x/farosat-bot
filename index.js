// Farosat Bot - asosiy kirish nuqtasi
// Guruh chatlarida ishlaydigan Telegram bot: /farosat va /top30 komandalari

require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');

const { handleFarosat } = require('./commands/farosat');
const { handleTop30 } = require('./commands/top30');
const { handleGlobalTop10 } = require('./commands/globaltop10');
const { handleYordam } = require('./commands/yordam');
const { handleReset } = require('./commands/reset');
const { handleAddFarosat } = require('./commands/addfarosat');
const { handleRemoveFarosat } = require('./commands/removefarosat');
const { handleRemoveTime } = require('./commands/removetime');
const { handleStart } = require('./commands/start');

const BOT_TOKEN = process.env.BOT_TOKEN;

if (!BOT_TOKEN) {
  console.error('Xatolik: .env faylida BOT_TOKEN topilmadi.');
  process.exit(1);
}

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// Bot ishga tushganda guruh chatida "/" komandalar menyusini ro'yxatdan o'tkazamiz
bot.setMyCommands([
  { command: 'farosat', description: 'Kunlik farosat oshirish' },
  { command: 'top30', description: 'Guruhdagi TOP 30 reyting' },
  { command: 'globaltop10', description: 'Barcha guruhlar bo\'yicha Global TOP 10' },
  { command: 'yordam', description: "Yordam - mavjud komandalar ro'yxati" },
  { command: 'addfarosat', description: "Foydalanuvchiga farosat qo'shish (faqat admin)" },
]).catch((err) => {
  console.error('setMyCommands xatoligi:', err.message);
});

// Faqat guruh (group/supergroup) chatlarida ishlaydi, private chatda javob bermaydi
function isGroupChat(msg) {
  return msg.chat.type === 'group' || msg.chat.type === 'supergroup';
}

// Faqat shaxsiy (private) chatlarda ishlaydi, guruhda javob bermaydi
function isPrivateChat(msg) {
  return msg.chat.type === 'private';
}

// "/start" yoki "/start@farosatGramBot" ko'rinishidagi komandani ushlaydi
bot.onText(/^\/start(@\w+)?(?:\s|$)/i, (msg) => {
  if (!isPrivateChat(msg)) return;
  handleStart(bot, msg);
});

// "/farosat" yoki "/farosat@farosatGramBot" ko'rinishidagi komandani ushlaydi
bot.onText(/^\/farosat(@\w+)?(?:\s|$)/i, (msg) => {
  if (!isGroupChat(msg)) return;
  handleFarosat(bot, msg);
});

// "/top30" yoki "/top30@farosatGramBot" ko'rinishidagi komandani ushlaydi
bot.onText(/^\/top30(@\w+)?(?:\s|$)/i, (msg) => {
  if (!isGroupChat(msg)) return;
  handleTop30(bot, msg);
});

// "/globaltop10" yoki "/globaltop10@farosatGramBot" ko'rinishidagi komandani ushlaydi
// Guruh yoki shaxsiy chatdan qat'iy nazar, istalgan joydan chaqirilishi mumkin
bot.onText(/^\/globaltop10(@\w+)?(?:\s|$)/i, (msg) => {
  handleGlobalTop10(bot, msg);
});

// "/yordam" yoki "/yordam@farosatGramBot" ko'rinishidagi komandani ushlaydi
bot.onText(/^\/yordam(@\w+)?(?:\s|$)/i, (msg) => {
  if (!isGroupChat(msg)) return;
  handleYordam(bot, msg);
});

// "/reset" yoki "/reset@farosatGramBot" ko'rinishidagi komandani ushlaydi
// Maxfiy admin komandasi - setMyCommands ro'yxatiga qo'shilmagan
bot.onText(/^\/reset(@\w+)?(?:\s|$)/i, (msg) => {
  if (!isGroupChat(msg)) return;
  handleReset(bot, msg);
});

// "/addfarosat" yoki "/addfarosat@farosatGramBot" ko'rinishidagi komandani ushlaydi
// Maxfiy admin komandasi - setMyCommands ro'yxatiga qo'shilmagan
bot.onText(/^\/addfarosat(@\w+)?(?:\s|$)/i, (msg) => {
  if (!isGroupChat(msg)) return;
  handleAddFarosat(bot, msg);
});

// "/removefarosat" yoki "/removefarosat@farosatGramBot" ko'rinishidagi komandani ushlaydi
// Maxfiy admin komandasi - setMyCommands ro'yxatiga qo'shilmagan
bot.onText(/^\/removefarosat(@\w+)?(?:\s|$)/i, (msg) => {
  if (!isGroupChat(msg)) return;
  handleRemoveFarosat(bot, msg);
});

// "/removetime" yoki "/removetime@farosatGramBot" ko'rinishidagi komandani ushlaydi
// Maxfiy admin komandasi - setMyCommands ro'yxatiga qo'shilmagan
bot.onText(/^\/removetime(@\w+)?(?:\s|$)/i, (msg) => {
  if (!isGroupChat(msg)) return;
  handleRemoveTime(bot, msg);
});

// Polling xatoliklari butun botni to'xtatib qo'ymasligi uchun ushlab qolamiz
bot.on('polling_error', (err) => {
  console.error('Polling xatoligi:', err.message);
});

console.log('Farosat Bot ishga tushdi (@farosatGramBot)...');
