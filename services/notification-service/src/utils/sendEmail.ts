import { config } from "../config/config.js";
import sgMail from "../config/sendGrid.js";

export const sendEmail = async ({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) => {
  await sgMail.send({
    to,
    from: config.SENDGRID_FROM_EMAIL,
    subject,
    html,
  });
};
