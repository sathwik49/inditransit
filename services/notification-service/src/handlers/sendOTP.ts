import { sendMail } from "../utils/sendMail.js";

export const sendOTPHandler = async (payload: {
  email: string;
  otp: string;
  ttlMinutes: string;
}) => {
  await sendMail({
    to: payload.email,
    subject: "Verify your email",
    html: `
    <div style="margin:0;padding:40px;background:#f4f6f8;font-family:Arial,sans-serif;">
      <div style="max-width:600px;margin:auto;background:#ffffff;border-radius:12px;padding:40px;border:1px solid #e5e7eb;">

        <h1 style="margin:0;color:#2563eb;">
          IndiTransit
        </h1>

        <h2 style="margin-top:32px;color:#111827;">
          Email Verification
        </h2>

        <p style="font-size:16px;color:#4b5563;">
          Use the OTP below to verify your email.
        </p>

        <div
          style="
            margin:32px auto;
            width:max-content;
            background:#2563eb;
            color:white;
            padding:18px 32px;
            border-radius:10px;
            font-size:32px;
            font-weight:bold;
            letter-spacing:8px;
          "
        >
          ${payload.otp}
        </div>

        <p style="color:#ef4444;font-size:14px;">
          This OTP expires in ${payload.ttlMinutes} minutes.
        </p>

        <hr style="margin:32px 0;border:none;border-top:1px solid #e5e7eb;" />

        <p style="font-size:13px;color:#9ca3af;">
          Never share this OTP with anyone.
        </p>

      </div>
    </div>
    `,
  });
};
