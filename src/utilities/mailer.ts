import nodemailer from "nodemailer";
import { appConfig } from "../config/appConfig";

const { host, port, user, pass, from } = appConfig.smtp;

const transporter =
  host && user && pass
    ? nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      })
    : null;

export const sendMail = async (to: string, subject: string, html: string) => {
  // Without SMTP credentials (local dev) print the mail instead of sending it
  if (!transporter) {
    console.log(`[mailer] SMTP not configured. To: ${to} | ${subject}\n${html}`);
    return;
  }
  await transporter.sendMail({ from, to, subject, html });
};
