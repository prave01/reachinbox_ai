import { Queue } from "bullmq";

export default async function EmailSchedulerJob(queue: Queue) {
  await queue.add(
    "send-email",
    {
      to: ["some@gmail.com"],
      subject: "Hello",
      body: "Hi from BullMQ",
    },
    {
      delay: 5 * 1000,
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 2000,
      },
    },
  );
}
