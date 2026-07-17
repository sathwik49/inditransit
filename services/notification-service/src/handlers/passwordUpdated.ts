import { sendEmail } from "../utils/sendEmail.js";

export const passwordUpdatedHandler = async (payload: { email: string }) => {
  await sendEmail({
    to: payload.email,
    subject: "Password Updated",
    html: `
    <div style="margin:0;padding:40px;background:#f4f6f8;font-family:Arial,sans-serif;">
      <div style="max-width:600px;margin:auto;background:#ffffff;border-radius:12px;padding:40px;border:1px solid #e5e7eb;">

        <h1 style="margin:0;color:#2563eb;">
          IndiTransit
        </h1>

        <h2 style="margin-top:32px;color:#111827;">
          Password Updated
        </h2>

        <p style="font-size:16px;color:#4b5563;">
          Your password has been updated successfully.
        </p>

        <div
          style="
            margin:24px 0;
            background:#ecfdf5;
            border-left:4px solid #10b981;
            padding:16px;
            color:#065f46;
            border-radius:6px;
          "
        >
          ✓ Your account is now protected with the new password.
        </div>

        <div
          style="
            margin-top:24px;
            background:#fef2f2;
            border-left:4px solid #ef4444;
            padding:16px;
            color:#991b1b;
            border-radius:6px;
          "
        >
          If you did not perform this action, please reset your password immediately and contact support.
        </div>

        <hr style="margin:32px 0;border:none;border-top:1px solid #e5e7eb;" />

        <p style="font-size:13px;color:#9ca3af;">
          © ${new Date().getFullYear()} IndiTransit
        </p>

      </div>
    </div>
    `,
  });
};
