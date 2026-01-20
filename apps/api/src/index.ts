import { Hono } from "hono";
import { auth } from "./lib/auth/auth";
import { cors } from "hono/cors";
import db from "./lib/database/db";
import { scheduledEmail } from "./lib/database/schema";
import { AddScheduledEmailSchema } from "./lib/zod";
import { Queue } from "bullmq";
import Redis from "ioredis";
import { emailWorker } from "./workers/emailWorker";
import { text } from "drizzle-orm/gel-core";

const app = new Hono();

app.use(
  "/api/auth/*",
  cors({
    origin: "http://localhost:3000",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["POST", "GET", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
    credentials: true,
  }),
);

const connection = {
  host: process.env.REDIS_HOST,
  port: Number(process.env.REDIS_PORT),
  password: process.env.REDIS_PASSWORD,
};

const redis = new Redis(connection);

export const emailQueue = new Queue("send-mail", {
  connection,
});

emailWorker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

emailWorker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed`, err);
});

// better-auth catch all auth endpoints
app.on(["POST", "GET"], "/api/auth/*", (c) => {
  return auth.handler(c.req.raw);
});

app.get("/", async (c) => {
  return c.json({ message: `Good ${await redis.get("health")}` });
});

app.post("/schedule-email", async (c) => {
  try {
    const data = await c.req.json();
    const parsed = AddScheduledEmailSchema.safeParse(data);

    if (!parsed.success) {
      return c.json(parsed.error, 400);
    }

    const { from, to, subject, bodyMD } = parsed.data;

    const [created] = await db
      .insert(scheduledEmail)
      .values({ from, to, subject, bodyMD })
      .returning();

    await emailQueue.add("send-mail", {
      from,
      to,
      subject,
      text: data.text,
      bodyMD,
    });

    return c.json(
      {
        message: "Created successfully",
        id: created.id,
      },
      201,
    );
  } catch (err) {
    console.error(err);
    return c.json({ error: "Internal server error" }, 500);
  }
});

export default {
  port: 8080,
  fetch: app.fetch,
};
