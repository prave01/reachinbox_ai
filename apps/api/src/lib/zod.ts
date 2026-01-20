import z from "zod";
import { createInsertSchema } from "drizzle-zod";
import { scheduledEmail } from "./database/schema";

export const AddScheduledEmailSchema = createInsertSchema(scheduledEmail).omit({
  id: true,
  text: true,
});

export type AddScheduledEmail = z.infer<typeof AddScheduledEmailSchema>;
