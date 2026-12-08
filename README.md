# Telegram Accountability Reminder Bot

A Telegram bot that sends a daily reminder at 11 PM at a group chat. Built as a personal tool for a small group of friends to report daily progress toward their goals, aka accountability partners.

## Stack

- Node.js
- TypeScript
- Express.js (just a few endpoints)
- Grammy.js (Telegram bot framework)
- [cron-job.org](https://cron-job.org) (for scheduling the daily reminder)
- Docker and Fly.io (for deployment)

## How it works

The bot runs a small Express server and exposes endpoints:

```
GET /run + secret key → triggers the reminder message
GET / → health check
GET /test + secret key → runs a few tests to ensure the bot is working (development purposes)
```

The cron service then calls the `/run` with the secret key to trigger the reminder automatically.

## Deployment

Designed to run on any lightweight Node.js environment. So I choose Fly.io. The bot is essentially 1 request per day, 5 seconds/day of CPU time, so the machine is always sleeping and wakes up when the cron job calls the endpoint. And fly.io has a $1/month free tier, so effectively the bot is completely free to host.
