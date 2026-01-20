import CreateEtherealTransport from "./createEtherealTransport";

export async function sendEmail({
  from,
  to,
  subject,
  text,
  html,
}: {
  from: string;
  to: string[];
  subject: string;
  text: string;
  html: string;
}) {
  const { transporter, previewUrl } = await CreateEtherealTransport();

  const info = await transporter.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });

  console.log("📧 Ethereal preview:", previewUrl(info));

  return info;
}
