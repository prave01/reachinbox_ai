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
  async (job: Job<AddScheduledEmail>) => {
    const { from, to, subject, bodyMD } = job.data;

    await sendEmail({
      subject,
      from,
      html: bodyMD,
      to: to as string[],
    });

    return { success: true };
  },
  {
    connection,
  },
);
