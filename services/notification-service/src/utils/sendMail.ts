import { config } from "../config/config.js";
import sgMail from "../config/sendGrid.js";

export const sendMail = async ({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) => {
  await sgMail.send({
    from: config.SENDGRID_FROM_EMAIL,
    to,
    subject,
    html,
  });
};
