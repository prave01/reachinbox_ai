import { Hono } from "hono";
import { auth } from "./lib/auth/auth";
import { cors } from "hono/cors";
import { Redis } from "ioredis";
import db from "./lib/database/db";
import { scheduledEmail } from "./lib/database/schema";
import { AddScheduledEmailSchema } from "./lib/zod";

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

const redis = new Redis(process.env.REDIS_URL!);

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
      console.log(parsed.error);
      throw new Error(`Invalid input ${parsed.error.message}`);
    }

    const { from, to, subject, bodyMD } = parsed.data;

    const [created] = await db
      .insert(scheduledEmail)
      .values({
        from,
        to,
        bodyMD,
        subject,
      })
      .returning({
        id: scheduledEmail.id,
        from: scheduledEmail.from,
      });

    return c.json(
      {
        message: "Created succuessfully",
        id: created.id,
        from: created.from,
      },
      201,
    );
  } catch (err: any) {
    return c.json({ Error: err }, 500);
  }
});

export default {
  port: 8080,
  fetch: app.fetch,
};
