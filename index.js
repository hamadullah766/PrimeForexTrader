const { Telegraf, Markup } = require("telegraf");
const fs = require("fs");

const token = process.env.BOT_TOKEN;
const ADMIN_ID = String(process.env.ADMIN_ID || "");
const ADMIN_KEY = process.env.ADMIN_KEY;

if (!token || !ADMIN_ID || !ADMIN_KEY) {
  console.error("Missing BOT_TOKEN, ADMIN_ID or ADMIN_KEY");
  process.exit(1);
}

const bot = new Telegraf(token);
const FILE = "./promo-data.json";

function load() {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch {
    return { chats: {}, message: "", active: false, nextRun: 0 };
  }
}

let data = load();
const unlocked = new Map();

function save() {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

function isOwner(ctx) {
  return ctx.from && String(ctx.from.id) === ADMIN_ID;
}

function isUnlocked(ctx) {
  return isOwner(ctx) &&
    (unlocked.get(String(ctx.from.id)) || 0) > Date.now();
}

function privateOnly(ctx) {
  return ctx.chat && ctx.chat.type === "private";
}

bot.start(async ctx => {
  await ctx.reply(
    "<b>🏆 GOLD PIPS HUNTER</b>\n" +
    "━━━━━━━━━━━━━━━━━━\n" +
    "Welcome to the official GPH bot.\n\n" +
    "Explore the menu below.",
    {
      parse_mode: "HTML",
      ...Markup.inlineKeyboard([
        [Markup.button.callback("👑 ABOUT", "ABOUT"),
         Markup.button.callback("📖 HELP", "HELP")],
        [Markup.button.url("🔒 PRIVACY", "https://hamadd7.github.io/GoldPipsHunter/privacy.html"),
         Markup.button.url("📜 TERMS", "https://hamadd7.github.io/GoldPipsHunter/terms.html")],
        [Markup.button.url("💬 SUPPORT", "https://t.me/Primee_Fx7")]
      ])
    }
  );
});

bot.action("ABOUT", ctx => ctx.answerCbQuery("GOLD PIPS HUNTER"));
bot.action("HELP", async ctx => {
  await ctx.answerCbQuery();
  await ctx.reply(
    "<b>📖 GPH HELP CENTER</b>\n\n/start — Main menu\n/help — Help\n/about — About GPH\n/support — Support",
    { parse_mode: "HTML" }
  );
});

bot.command("help", ctx => ctx.reply(
  "<b>📖 HELP CENTER</b>\n\n/unlock — Admin access\n/setpromo — Set promotion text\n/promostart — Start scheduled promotions\n/promostop — Stop promotions\n/stats — Promotion statistics",
  { parse_mode: "HTML" }
));

bot.command("id", ctx => ctx.reply(
  `Your Telegram ID: <code>${ctx.from.id}</code>`,
  { parse_mode: "HTML" }
));

bot.command("unlock", async ctx => {
  if (!privateOnly(ctx) || !isOwner(ctx)) return;
  const key = ctx.message.text.replace(/^\/unlock(?:@\w+)?\s*/, "").trim();

  if (!key || key !== ADMIN_KEY) {
    return ctx.reply("❌ Invalid Master Key.");
  }

  unlocked.set(String(ctx.from.id), Date.now() + 12 * 60 * 60 * 1000);
  return ctx.reply("👑 <b>Admin access unlocked for 12 hours.</b>", {
    parse_mode: "HTML"
  });
});

bot.command("setpromo", async ctx => {
  if (!privateOnly(ctx) || !isUnlocked(ctx)) return ctx.reply("🔒 Unlock admin access first.");
  const message = ctx.message.text.replace(/^\/setpromo(?:@\w+)?\s*/, "").trim();
  if (!message) return ctx.reply("Usage: /setpromo Your promotional message");

  data.message = message;
  save();
  ctx.reply("✅ Promotion message saved.");
});

bot.command("promostart", async ctx => {
  if (!privateOnly(ctx) || !isUnlocked(ctx)) return ctx.reply("🔒 Unlock admin access first.");
  if (!data.message) return ctx.reply("Set a message first using /setpromo.");
  if (!Object.keys(data.chats).length) return ctx.reply("No approved destinations yet. Add the bot and use /joinpromo there.");

  data.active = true;
  data.nextRun = 0;
  save();
  ctx.reply("🚀 Scheduled promotions started. Next delivery will begin shortly.");
});

bot.command("promostop", ctx => {
  if (!privateOnly(ctx) || !isUnlocked(ctx)) return ctx.reply("🔒 Unlock admin access first.");
  data.active = false;
  save();
  ctx.reply("⏸️ Promotions stopped.");
});

bot.command("stats", ctx => {
  if (!privateOnly(ctx) || !isUnlocked(ctx)) return ctx.reply("🔒 Unlock admin access first.");
  ctx.reply(
    `📊 <b>GPH PROMOTION REPORT</b>\n\nApproved destinations: ${Object.keys(data.chats).length}\nStatus: ${data.active ? "RUNNING" : "STOPPED"}\nMessage set: ${data.message ? "YES" : "NO"}`,
    { parse_mode: "HTML" }
  );
});

// Group registration: a group administrator must opt in.
bot.command("joinpromo", async ctx => {
  if (!["group", "supergroup"].includes(ctx.chat.type)) {
    return ctx.reply("Use /joinpromo inside your group.");
  }

  try {
    const member = await ctx.telegram.getChatMember(ctx.chat.id, ctx.from.id);
    if (!["creator", "administrator"].includes(member.status)) {
      return ctx.reply("Only group admins can register this group.");
    }

    data.chats[String(ctx.chat.id)] = {
      title: ctx.chat.title || "Group",
      type: ctx.chat.type
    };
    save();
    ctx.reply("✅ This group has opted in to GPH promotions. Use /leavepromo to opt out.");
  } catch {
    ctx.reply("Could not verify admin permission. Please try again.");
  }
});

bot.command("leavepromo", async ctx => {
  if (!["group", "supergroup"].includes(ctx.chat.type)) return;
  try {
    const member = await ctx.telegram.getChatMember(ctx.chat.id, ctx.from.id);
    if (!["creator", "administrator"].includes(member.status)) {
      return ctx.reply("Only group admins can remove this group.");
    }
    delete data.chats[String(ctx.chat.id)];
    save();
    ctx.reply("This group has been removed from GPH promotions.");
  } catch {
    ctx.reply("Could not verify admin permission.");
  }
});

// Channel registration: bot must be an admin with posting permission.
// The /joinpromo channel post must be published by a channel admin.
bot.on("channel_post", async ctx => {
  const post = ctx.channelPost;
  if (!post.text || !/^\/joinpromo(?:@\w+)?\s*$/.test(post.text)) return;

  try {
    const me = await ctx.telegram.getMe();
    const member = await ctx.telegram.getChatMember(ctx.chat.id, me.id);
    if (member.status !== "administrator" || !member.can_post_messages) {
      console.log("Channel registration rejected: bot lacks posting permission.");
      return;
    }
    data.chats[String(ctx.chat.id)] = {
      title: ctx.chat.title || "Channel",
      type: "channel"
    };
    save();
    console.log("Channel opted in:", ctx.chat.id);
  } catch (err) {
    console.error("Channel registration error:", err.message);
  }
});

let sending = false;

async function sendPromotions() {
  if (!data.active || !data.message || sending) return;
  sending = true;

  for (const id of Object.keys(data.chats)) {
    if (!data.active) break;
    try {
      await bot.telegram.sendMessage(id, data.message);
      console.log("Promotion delivered:", id);
    } catch (err) {
      console.error("Delivery failed:", id, err.message);
    }
    await new Promise(resolve => setTimeout(resolve, 1200));
  }

  if (data.active) {
    data.nextRun = Date.now() + 24 * 60 * 60 * 1000;
    save();
  }
  sending = false;
}

setInterval(() => {
  if (data.active && Date.now() >= data.nextRun) sendPromotions();
}, 30000);

bot.catch(err => console.error("Bot error:", err));

bot.launch().then(async () => {
  console.log("GOLD PIPS HUNTER online.");

  await bot.telegram.setMyCommands([
    { command: "start", description: "Open main menu" },
    { command: "help", description: "Help center" },
    { command: "unlock", description: "Unlock admin panel" },
    { command: "setpromo", description: "Set promotion message" },
    { command: "promostart", description: "Start promotions" },
    { command: "promostop", description: "Stop promotions" },
    { command: "stats", description: "Promotion statistics" }
  ]);

  if (data.active && Date.now() >= data.nextRun) sendPromotions();
});

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
