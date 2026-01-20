import * as nodemailer from "nodemailer";

export default async function CreateEtherealTransport() {
  const testAccount = await nodemailer.createTestAccount();

  const transporter = nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });

  return {
    transporter,
    previewUrl: (info: nodemailer.SentMessageInfo) => {
      return nodemailer.getTestMessageUrl(info);
    },
  };
}
