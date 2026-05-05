import nodemailer from "nodemailer";

const canSendEmails =
  process.env.SMTP_HOST &&
  process.env.SMTP_PORT &&
  process.env.SMTP_USER &&
  process.env.SMTP_PASS;

const createTransporter = () => {
  if (!canSendEmails) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

export const sendInviteEmail = async ({ to, inviteUrl, eventTitle }) => {
  const transporter = createTransporter();
  if (!transporter) return { sent: false };

  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to,
    subject: `Покана за среща: ${eventTitle}`,
    text: `Поканени сте за "${eventTitle}". Линк за присъединяване: ${inviteUrl}`,
    html: `<p>Поканени сте за <strong>${eventTitle}</strong>.</p><p><a href="${inviteUrl}">Щракнете тук</a></p>`,
  });

  return { sent: true };
};
