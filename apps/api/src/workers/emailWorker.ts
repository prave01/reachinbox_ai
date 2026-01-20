import { Job, Worker } from "bullmq";
import { sendEmail } from "../email/sendMail";
import { AddScheduledEmail } from "../lib/zod";

const connection = {
  host: process.env.REDIS_HOST,
  port: Number(process.env.REDIS_PORT),
  password: process.env.REDIS_PASSWORD,
};

export const emailWorker = new Worker(
  "send-mail",
  async (job: Job<AddScheduledEmail & { text: string }>) => {
    const { from, to, subject, html, text, cron } = job.data;

    console.log("Cron at -", cron);

    await sendEmail({
      from,
      to: to as string[],
      subject,
      text,
      html,
    });

    return { success: true };
  },
  {
    connection,
  },
);
