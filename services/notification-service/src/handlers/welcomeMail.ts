import { sendEmail } from "../utils/sendEmail.js";

export const welcomeEmailHandler = async (payload: {
  email: string;
  name: string;
}) => {
  await sendEmail({
    to: payload.email,
    subject: "Welcome to IndiTransit",
    html: `
    <div style="margin:0;padding:40px;background:#f4f6f8;font-family:Arial,sans-serif;">
      <div style="max-width:600px;margin:auto;background:#ffffff;border-radius:12px;padding:40px;border:1px solid #e5e7eb;">

        <h1 style="margin:0;color:#2563eb;">
          IndiTransit
        </h1>

        <h2 style="color:#111827;margin-top:32px;">
          Welcome, ${payload.name}!
        </h2>

        <p style="font-size:16px;color:#4b5563;line-height:1.6;">
          Your account has been created successfully.
        </p>

        <p style="font-size:16px;color:#4b5563;line-height:1.6;">
          We're excited to have you onboard.
        </p>

        <hr style="margin:32px 0;border:none;border-top:1px solid #e5e7eb;" />

        <p style="font-size:13px;color:#9ca3af;">
          © ${new Date().getFullYear()} IndiTransit
        </p>

      </div>
    </div>
    `,
  });
};
