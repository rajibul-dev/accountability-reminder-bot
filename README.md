# Telegram Accountability Reminder Bot

A Telegram bot that sends a daily reminder at 11 PM at a group chat. Built as a personal tool for a small group of friends to report daily progress toward their goals, aka accountability partners.

## How it works

### Infrastructure

![Accountability Bot Infrastructure Diagram](screenshots/accountability-bot-diagram.svg)

Designed to run on any lightweight Node.js environment. So I choose [Fly.io](https://fly.io). The bot is essentially 1 request per day, 5 seconds/day of CPU time, so the machine is always sleeping and wakes up when the cron job calls the endpoint. And [Fly.io](https://fly.io) has a $1/month free tier, so effectively the bot is completely free to host.

### Endpoints

1. `/run` - This endpoint is called by the cron service to trigger the reminder. It requires a secret key for authentication.

```
GET /run?key=your_secret_key
```

2. `/test` - This endpoint is for testing purposes. It runs a few tests to ensure the bot is working correctly. It also requires a secret key for authentication.

```
GET /test?key=your_secret_key
```

3. `/` - A simple health check endpoint to verify that the server is running.

```
GET /
```

## Tech Stack

- Node.js
- TypeScript
- Express.js (just a few endpoints)
- Grammy.js (Telegram bot framework)
- [cron-job.org](https://cron-job.org) (for scheduling the daily reminder)
- Docker and [Fly.io](https://fly.io) (for deployment)
