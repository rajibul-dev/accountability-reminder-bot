import type { RequestHandler } from "express";
import type { Bot } from "grammy";

interface TestControllerDependencies {
  bot: Bot;
  recipientId: string;
  getMentions: (bot: Bot) => Promise<string>;
  chooseMessage: (mentions: string, now?: Date) => string;
  getMonthlyEmoji: (month: string) => string;
  getWeeklyEmoji: (month: string, week: number) => string;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function createTestController({
  bot,
  recipientId,
  getMentions,
  chooseMessage,
  getMonthlyEmoji,
  getWeeklyEmoji,
}: TestControllerDependencies): RequestHandler {
  return async (req, res) => {
    // Protect the test endpoint
    if (
      !process.env.TEST_SECRET ||
      req.header("x-test-secret") !== process.env.TEST_SECRET
    ) {
      res.status(401).send("Unauthorized");
      return;
    }

    let sent = 0;

    try {
      const mentions = await getMentions(bot);

      const dailyScenarios = Array.from({ length: 10 }, (_, i) => ({
        label: `DAILY GREETING ${i + 1}/10`,
        date: new Date(2026, 10, 20, 12),
      }));

      const scenarios = [
        ...dailyScenarios,
        {
          label: "WEEKLY GREETING",
          date: new Date(2026, 10, 21, 12),
        },
        {
          label: "MONTHLY GREETING — MONTH-END PRIORITY",
          date: new Date(2026, 1, 28, 12),
        },
        {
          label: "MONTHLY GREETING — MONTH-END PRIORITY NOVEMBER",
          date: new Date(2026, 10, 30, 12),
        },
        {
          label: "REGULAR GREETING — MONTH-FIRST DAY",
          date: new Date(2026, 11, 1, 12),
        },
        {
          label: "NEW YEAR GREETING — YEAR-END PRIORITY",
          date: new Date(2026, 11, 31, 12),
        },
      ];

      // Send the actual generated messages
      for (const scenario of scenarios) {
        const message = chooseMessage(mentions, scenario.date);

        await bot.api.sendMessage(
          recipientId,
          `🧪 ${scenario.label}\n\n${message}`,
          { parse_mode: "Markdown" },
        );

        sent++;
        await delay(1100);
      }

      // Check every month's emoji collection
      const months = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ];

      const palette = months.map((month) => {
        const weekly = Array.from({ length: 5 }, (_, i) =>
          getWeeklyEmoji(month, i + 1),
        ).join(" ");

        return `${month}: ${getMonthlyEmoji(month)} | ${weekly}`;
      });

      await bot.api.sendMessage(
        recipientId,
        `🧪 EMOJI PALETTE TEST\n\n${palette.join("\n")}`,
      );

      sent++;

      console.log(`✅ Test suite completed: ${sent} messages sent.\n`);

      res.send(`✅ Test suite completed. ${sent} messages sent to your DM.\n`);
    } catch (err: unknown) {
      const error = err instanceof Error ? err.message : String(err);

      console.error("❌ Test suite failed:", error);

      res
        .status(500)
        .send(
          `❌ Test suite failed after ${sent} messages. Check server logs.`,
        );
    }
  };
}
