import { OAuth2Client } from "google-auth-library";
import { config } from "../config/config.js";
import { AuthError } from "./error.js";

export const googleClient = new OAuth2Client({
  client_id: config.GOOGLE_CLIENT_ID,
});

export const verifyGoogleIdToken = async (googleIdToken: string) => {
  const ticket = await googleClient.verifyIdToken({
    idToken: googleIdToken,
    audience: config.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  if (!payload || !payload.email || !payload.email_verified || !payload.sub) {
    throw new AuthError("Invalid Google Account");
  }

  return payload;
};
