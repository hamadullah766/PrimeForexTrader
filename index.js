const { Telegraf, Markup } = require("telegraf");

const token = process.env.BOT_TOKEN;
if (!token) {
  console.error("BOT_TOKEN is missing!");
  process.exit(1);
}

const bot = new Telegraf(token);

const PRIVACY = "https://hamadd7.github.io/GoldPipsHunter/privacy.html";
const TERMS = "https://hamadd7.github.io/GoldPipsHunter/terms.html";
const SUPPORT = "https://t.me/Primee_Fx7";

const mainMenu = Markup.inlineKeyboard([
  [
    Markup.button.callback("👑 ABOUT GPH", "ABOUT"),
    Markup.button.callback("📖 HELP CENTER", "HELP")
  ],
  [
    Markup.button.callback("🔒 PRIVACY", "PRIVACY"),
    Markup.button.callback("📜 TERMS", "TERMS")
  ],
  [Markup.button.url("💬 CONTACT SUPPORT", SUPPORT)]
]);

const backButton = Markup.inlineKeyboard([
  [Markup.button.callback("⬅️ BACK TO MAIN MENU", "HOME")]
]);

const welcome = `
<b>━━━━━━━━━━━━━━━━━━━━</b>
       <b>🏆 GOLD PIPS HUNTER</b>
          <b>G P H  •  OFFICIAL BOT</b>
<b>━━━━━━━━━━━━━━━━━━━━</b>

Welcome to <b>Gold Pips Hunter!</b>

Your gateway to the official GPH bot experience.

✨ <b>Explore our menu</b>
📚 Learn about the bot
🛡️ Read our policies
💬 Get official support

<i>Select an option below to continue.</i>

<b>━━━━━━━━━━━━━━━━━━━━</b>
`;

const pages = {
  ABOUT: `
<b>👑 ABOUT GOLD PIPS HUNTER</b>
━━━━━━━━━━━━━━━━━━━━

<b>GPH — Gold Pips Hunter</b>

An official community bot designed to provide easy access to GPH information, help and support.

<b>Our focus:</b>
◆ Simple navigation
◆ Helpful information
◆ Community support

<i>Trading involves risk. No profit is guaranteed.</i>
`,
  HELP: `
<b>📖 GPH HELP CENTER</b>
━━━━━━━━━━━━━━━━━━━━

Choose a command to use:

<code>/start</code> — Open the main menu
<code>/hello</code> — Welcome message
<code>/help</code> — Help center
<code>/about</code> — About GPH
<code>/privacy</code> — Privacy policy
<code>/terms</code> — Terms & conditions
<code>/support</code> — Contact support

<i>Tap a button below to return to the menu.</i>
`,
  PRIVACY: `
<b>🔒 PRIVACY POLICY</b>
━━━━━━━━━━━━━━━━━━━━

Your privacy matters.

Read the official GPH Privacy Policy using the button below.
`,
  TERMS: `
<b>📜 TERMS & CONDITIONS</b>
━━━━━━━━━━━━━━━━━━━━

Please review the official terms before using GPH services.
`
};

async function showHome(ctx) {
  await ctx.reply(welcome, {
    parse_mode: "HTML",
    ...mainMenu
  });
}

async function showPage(ctx, page) {
  await ctx.answerCbQuery();
  await ctx.editMessageText(page, {
    parse_mode: "HTML",
    ...backButton
  });
}

bot.start(showHome);
bot.command("hello", showHome);

bot.command("help", async (ctx) => {
  await ctx.reply(pages.HELP, {
    parse_mode: "HTML",
    ...backButton
  });
});

bot.command("about", async (ctx) => {
  await ctx.reply(pages.ABOUT, {
    parse_mode: "HTML",
    ...backButton
  });
});

bot.command("privacy", async (ctx) => {
  await ctx.reply(pages.PRIVACY, {
    parse_mode: "HTML",
    ...Markup.inlineKeyboard([
      [Markup.button.url("🔐 READ PRIVACY POLICY", PRIVACY)],
      [Markup.button.callback("⬅️ BACK TO MENU", "HOME")]
    ])
  });
});

bot.command("terms", async (ctx) => {
  await ctx.reply(pages.TERMS, {
    parse_mode: "HTML",
    ...Markup.inlineKeyboard([
      [Markup.button.url("📜 READ TERMS", TERMS)],
      [Markup.button.callback("⬅️ BACK TO MENU", "HOME")]
    ])
  });
});

bot.command("support", async (ctx) => {
  await ctx.reply(
    "<b>💬 GPH OFFICIAL SUPPORT</b>\n━━━━━━━━━━━━━━━━━━━━\n\nNeed help? Contact our support team using the button below.",
    {
      parse_mode: "HTML",
      ...Markup.inlineKeyboard([
        [Markup.button.url("✉️ CONTACT SUPPORT", SUPPORT)],
        [Markup.button.callback("⬅️ BACK TO MENU", "HOME")]
      ])
    }
  );
});

bot.action("HOME", async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.editMessageText(welcome, {
    parse_mode: "HTML",
    ...mainMenu
  });
});

bot.action("ABOUT", (ctx) => showPage(ctx, pages.ABOUT));
bot.action("HELP", (ctx) => showPage(ctx, pages.HELP));

bot.action("PRIVACY", async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.editMessageText(pages.PRIVACY, {
    parse_mode: "HTML",
    ...Markup.inlineKeyboard([
      [Markup.button.url("🔐 READ PRIVACY POLICY", PRIVACY)],
      [Markup.button.callback("⬅️ BACK TO MENU", "HOME")]
    ])
  });
});

bot.action("TERMS", async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.editMessageText(pages.TERMS, {
    parse_mode: "HTML",
    ...Markup.inlineKeyboard([
      [Markup.button.url("📜 READ TERMS", TERMS)],
      [Markup.button.callback("⬅️ BACK TO MENU", "HOME")]
    ])
  });
});

bot.on("text", async (ctx) => {
  await ctx.reply(
    "✨ <b>Welcome to GPH!</b>\n\nUse the button below to open your menu.",
    {
      parse_mode: "HTML",
      ...Markup.inlineKeyboard([
        [Markup.button.callback("🏆 OPEN MAIN MENU", "HOME")]
      ])
    }
  );
});

bot.catch((err) => console.error("Bot error:", err));

bot.launch().then(async () => {
  console.log("GOLD PIPS HUNTER is online!");

  await bot.telegram.setMyCommands([
    { command: "start", description: "Open main menu" },
    { command: "hello", description: "Welcome to GPH" },
    { command: "help", description: "Open help center" },
    { command: "about", description: "About GPH" },
    { command: "privacy", description: "Privacy policy" },
    { command: "terms", description: "Terms and conditions" },
    { command: "support", description: "Contact support" }
  ]);
});

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
