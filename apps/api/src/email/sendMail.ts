import CreateEtherealTransport from "./createEtherealTransport";

export async function sendEmail({
  from,
  to,
  subject,
  html,
}: {
  from: string;
  to: string[];
  subject: string;
  html: string;
}) {
  const { transporter, previewUrl } = await CreateEtherealTransport();

  const info = await transporter.sendMail({
    from: "Sender Name <sender@example.com>",
    to: "Recipient <recipient@example.com>",
    subject: "Nodemailer is unicode friendly √",
    text: "Hello to myself!",
    html: "<p><b>Hello</b> to myself!</p>",
  });

  console.log("📧 Ethereal preview:", previewUrl(info));

  return info;
}
