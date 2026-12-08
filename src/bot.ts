import express = require("express");
import mod = require("grammy");
import dotenv = require("dotenv");
import dateFns = require("date-fns");
dotenv.config();
const { createTestController } = require("./test.controller.mjs");

const { Bot } = require("grammy");

// --- IDs and Members ---
const wayToWisdomGroupID = "-1001506949302";
const dedicatedAccountabilityGroupID = "-1003577560502";

const groups = [dedicatedAccountabilityGroupID];

const members = {
  raji: "1064047434",
  nilesh: "2096377389",
  // anamika: "869217433",
  // orca: "1205841297",
  // orca2: "7566813106",
  // SV: "7259733372",
  // manoj: "1139130113",
  // haku: "1142759195",
  // sailor: "8058693881",
  // soumil: "7416165741",
};

// --- Initialize Bot ---
const bot = new Bot(process.env.BOT_TOKEN || "");

// --- Utility: fetch member names dynamically ---
async function getMentions(bot: mod.Bot) {
  const mentionList: string[] = [];

  for (const [key, id] of Object.entries(members)) {
    try {
      const user = await bot.api.getChat(id);
      const fullName = `${user.first_name}${
        user.last_name ? " " + user.last_name : ""
      }`;
      mentionList.push(`[${fullName}](tg://user?id=${id})`);
    } catch (err: any) {
      console.error(`Failed to fetch user info for ${id}`, err.message);
      mentionList.push(`[${capitalize(key)}](tg://user?id=${id})`);
    }
  }

  return mentionList.join(", ");
}

function capitalize(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// messages and releying utilities
const emojiForMonths: Record<string, string[]> = {
  January: ["❄️", "🧣", "🌌", "✨", "☃️"],
  February: ["💖", "🌹", "🧸", "💌", "💕"],
  March: ["🌸", "🪻", "🌱", "🐝", "🌷"],
  April: ["🌷", "🌦️", "🕊️", "🌈", "🌼"],
  May: ["🌿", "🌼", "☀️", "🍃", "🪻"],
  June: ["🌺", "🌊", "🍃", "🐚", "🏝️"],
  July: ["🌻", "🍉", "🌞", "🕶️", "🌴"],
  August: ["🌈", "🌻", "🌾", "🪷", "🦚"],
  September: ["🍂", "📚", "🍇", "🪴", "🦉"],
  October: ["🍁", "🎃", "🕯️", "🦇", "🌙"],
  November: ["🍄", "🌲", "🍃", "🦌", "🌰"],
  December: ["🎄", "❄️", "🎁", "⭐", "🛷"],
};

const dailyEmojis = [
  "🌱",
  "✨",
  "🌻",
  "🪴",
  "🌙",
  "🦋",
  "🍀",
  "🌈",
  "🐝",
  "🌼",
  "🎐",
  "🌊",
  "🪷",
  "☀️",
  "🌿",
  "🎨",
  "🧩",
  "🪄",
  "🌟",
  "🍃",
];

// Pick a random item from a collection
function getRandomEmoji(emojis: string[]): string {
  return emojis[Math.floor(Math.random() * emojis.length)] ?? "✨";
}

// Pick multiple unique emojis
function getRandomEmojis(emojis: string[], count: number): string {
  return [...emojis]
    .sort(() => Math.random() - 0.5)
    .slice(0, count)
    .join("");
}

// Daily greeting
function getDailyEmoji(): string {
  return Math.random() < 0.4 ? getRandomEmoji(dailyEmojis) : "🕚";
}

// Returns the first three emojis for the monthly greeting
function getMonthlyEmoji(month: string): string {
  return (emojiForMonths[month] ?? ["✨"]).slice(0, 3).join("");
}

// Returns one emoji based on the week number (1–5)
function getWeeklyEmoji(month: string, week: number): string {
  const emojis = emojiForMonths[month] ?? ["✨"];
  return emojis[(week - 1) % emojis.length] || "✨";
}

const messages = {
  default(mentions: string) {
    return `${getDailyEmoji()} Hey ${mentions}!

What did you get up to today? ✨

What did you manage to get done?
Anything interesting happen, or anything interesting you explored, learned, worked on, or experienced?

Got something to show? Feel free to share a screenshot, recording, commit, notes, or anything else you've made or worked on!

What are you thinking of doing tomorrow?

Of course, anything else you want to share!`;
  },
  newYear(newYear: number, mentions: string) {
    return `*🎆✨ Happy New Year ${newYear}! ✨🎆*

🎉 ${mentions}!

🌟 *Looking back at ${newYear - 1}*
What are you happiest about accomplishing this year?
Were you able to achieve your new year's resolutions of ${newYear - 1}?
Anything you experienced or discovered that really stuck with you?
How do you feel about how the year went?

🌱 *Looking ahead to ${newYear}*
What are you excited about this year?
Anything you'd love to explore, experience, create, or work towards?
Is there something new you'd like to give a try?

💫 And of course, anything else you want to share!

Wishing you a wonderful year ahead! 🌟`;
  },
  monthly(mentions: string, month: string) {
    return `${getMonthlyEmoji(month)} Hey ${mentions}, it's *${month}!*

A fresh month, and plenty of possibilities ahead! ✨

What have you been up to lately?
Anything interesting you've been exploring, learning, working on or experiencing?
Anything new you'd like to pursue or give a try this month?

Got something to show? Feel free to share a screenshot, recording, commit, notes, or anything else you've made or worked on!

What are you looking forward to this month?

Of course, anything else you want to share!`;
  },
  weekly(mentions: string, month: string, week: number) {
    return `${getWeeklyEmoji(month, week)} Hey ${mentions}, another week wrapped up!

How are you doing?

Anything interesting you've been exploring, learning, working on or experiencing?
Any unexpected discoveries or things you're particularly excited about?

Got something to show? Feel free to share a screenshot, recording, commit, notes, or anything else you've made or worked on!

Anything you're looking forward to in the coming days?

Of course, anything else you want to share!`;
  },
};

// --- Choose message dynamically ---
function chooseMessage(mentions: string, now = new Date()) {
  // send on 11 PM December 31st for New Year message
  if (dateFns.isSameDay(now, dateFns.lastDayOfYear(now))) {
    const newYear = Number(dateFns.format(now, "yyyy")) + 1;
    return messages.newYear(newYear, mentions);

    // send on the last day of the month at 11 PM for monthly message
  } else if (dateFns.isLastDayOfMonth(now)) {
    const month = dateFns.format(dateFns.addMonths(now, 1), "MMMM"); // outputs the name of the next month
    return messages.monthly(mentions, month);

    // send on Saturday for weekly message
  } else if (dateFns.isSaturday(now)) {
    const week = dateFns.getWeekOfMonth(now); // outputs the week number of the month (1-5)
    const currentMonth = dateFns.format(now, "MMMM"); // outputs the name of the current month
    return messages.weekly(mentions, currentMonth, week);

    // default message for most days
  } else {
    return messages.default(mentions);
  }
}
function isJanuaryFirst(date: Date) {
  // JavaScript months are zero-based (0 = January)
  const isMonthJanuary = dateFns.getMonth(date) === 0;
  // Days of the month are one-based (1 = 1st)
  const isDayFirst = dateFns.getDate(date) === 1;

  return isMonthJanuary && isDayFirst;
}

// --- Send Reminder Function ---
async function sendReminder(groupId: string) {
  console.log(`🚀 Triggering reminder for group ${groupId}...`);
  const now = new Date();

  const mentions = await getMentions(bot);
  const message = chooseMessage(mentions, now);

  try {
    await bot.api.sendMessage(groupId, message, {
      parse_mode: "Markdown",
    });
    console.log(`✅ Reminder sent successfully to group ${groupId}!`);
  } catch (err: any) {
    console.error("❌ Failed to send message:", err.message);
  }
}

// --- Express Web Server ---
const app = express();

app.get("/", (_, res) => {
  res.send("✅ Telegram Accountability Bot is running!");
});

// trigger endpoint (for cron-job.org)
app.get("/run", async (req, res) => {
  // check for secret key
  const secretKey = req.query.key;
  if (secretKey !== process.env.SECRET_KEY) {
    return res.status(403).send("❌ Forbidden: Invalid secret key");
  }

  try {
    await Promise.all(groups.map((groupId) => sendReminder(groupId)));
    res.send("✅ Reminder executed successfully!");
  } catch (err) {
    console.error(err);
    res.status(500).send("❌ Failed to execute reminders");
  }
});

app.get(
  "/test",
  createTestController({
    bot,
    recipientId: members.raji,
    getMentions,
    chooseMessage,
    getMonthlyEmoji,
    getWeeklyEmoji,
  }),
);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🌐 Server running on port ${PORT}`);
  console.log(
    "✅ Bot launched successfully and waiting for external triggers...",
  );
});

// archive old messages for reference
/*
const oldMessages = {
  default(mentions: string) {
    return `⏰ Hey ${mentions}

It's time to tell what you did today towards your goals! ✨

What did you get done today? What are your goals for tomorrow?
Anything else you must share?`;
  },
  newYear(newYear: number, mentions: string) {
    return `🎉 Happy New Year ${newYear}, ${mentions}!

Let's reflect on the past year.

What were your biggest wins last year? Were you able to achieve your new year's resolutions of ${newYear - 1}?
How do you feel about your progress?

What are your goals for this year?
Anything else you want to share?`;
  },
  monthly(mentions: string) {
    return `📅 It's the first day of the month, ${mentions}!

Time for a monthly reflection.

What were your wins last month?
What are your goals for this month?
How do you feel about your progress?

Anything else you'd like to share?`;
  },
  weekly(mentions: string) {
    return `📅 End of the week, ${mentions}!

Time for a quick weekly reflection.

What did you get done today?
How do you feel about your progress towards your goals this week?

Anything else you want to share?`;
  },
};
*/
