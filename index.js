const { Telegraf, Markup } = require("telegraf");

const token = process.env.BOT_TOKEN;
if (!token) {
  console.error("BOT_TOKEN environment variable is missing!");
  process.exit(1);
}

const bot = new Telegraf(token);

const PRIVACY = "https://hamadd7.github.io/GoldPipsHunter/privacy.html";
const TERMS = "https://hamadd7.github.io/GoldPipsHunter/terms.html";
const SUPPORT = "https://t.me/Primee_Fx7";

bot.start(async (ctx) => {
  await ctx.reply(
    "🏆 Welcome to GOLD PIPS HUNTER!\n\nYour official GPH bot is ready.\n\nUse the buttons below to explore.",
    Markup.inlineKeyboard([
      [Markup.button.url("🔒 Privacy Policy", PRIVACY)],
      [Markup.button.url("📜 Terms & Conditions", TERMS)],
      [Markup.button.url("💬 Support", SUPPORT)]
    ])
  );
});

bot.help((ctx) =>
  ctx.reply(
    "📌 Available Commands:\n\n/start - Start the bot\n/help - Show help\n/about - About GPH\n/privacy - Privacy Policy\n/terms - Terms & Conditions\n/support - Contact support"
  )
);

bot.command("about", (ctx) =>
  ctx.reply(
    "🏆 GOLD PIPS HUNTER (GPH)\n\nOfficial Telegram bot for the GPH community.\n\nTrading involves risk. No profit is guaranteed."
  )
);

bot.command("privacy", (ctx) =>
  ctx.reply("🔒 Privacy Policy:\n" + PRIVACY)
);

bot.command("terms", (ctx) =>
  ctx.reply("📜 Terms & Conditions:\n" + TERMS)
);

bot.command("support", (ctx) =>
  ctx.reply("💬 Contact Support:\n" + SUPPORT)
);

bot.on("text", (ctx) =>
  ctx.reply("I didn't understand that command. Send /help to see available commands.")
);

bot.catch((err) => console.error("Bot error:", err));

bot.launch().then(() => {
  console.log("GOLD PIPS HUNTER is running!");
});

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
