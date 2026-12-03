import { createRemoteJWKSet, jwtVerify } from "jose";

const keys = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

export async function verifyFirebaseGoogleToken(token: string, projectId: string) {
  const { payload } = await jwtVerify(token, keys, {
    algorithms: ["RS256"],
    audience: projectId,
    issuer: `https://securetoken.google.com/${projectId}`,
    requiredClaims: ["sub", "iat", "exp", "auth_time"],
    maxTokenAge: "1h",
  });

  const firebase = payload.firebase as {
    sign_in_provider?: string;
    identities?: Record<string, unknown>;
  } | undefined;
  const googleIdentities = firebase?.identities?.["google.com"];
  const googleId = Array.isArray(googleIdentities) ? googleIdentities[0] : undefined;
  if (
    firebase?.sign_in_provider !== "google.com" ||
    !payload.sub ||
    payload.sub.length > 128 ||
    typeof payload.auth_time !== "number" ||
    payload.auth_time > Date.now() / 1000 ||
    typeof googleId !== "string" ||
    !googleId ||
    typeof payload.email !== "string" ||
    !payload.email ||
    payload.email_verified !== true
  ) {
    throw new Error("Invalid Google identity claims");
  }

  return {
    googleId,
    firebaseUid: payload.sub,
    email: payload.email.toLowerCase(),
    name: typeof payload.name === "string" && payload.name ? payload.name : payload.email.split("@")[0],
    image: typeof payload.picture === "string" ? payload.picture : undefined,
  };
}
