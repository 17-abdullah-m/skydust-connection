"use server";

import { redirect } from "next/navigation";
import { verifyFirebaseGoogleToken } from "@/lib/auth/firebase-google";
import { getPrisma } from "@/lib/db";
import {
  createUserSession,
  destroyCurrentSession,
  getTenantContext,
} from "@/lib/auth/session";
import {
  hashPassword,
  isNextControlFlowError,
  publicError,
  signupFailureMessage,
  slugifyCompany,
  verifyPassword,
} from "@/lib/auth/crypto";
import {
  createPendingGoogleToken,
  parsePendingGoogleToken,
  pendingGoogleCookieName,
  sanitizeNext,
} from "@/lib/auth/oauth-state";
import { cookies } from "next/headers";
import { loginSchema, signUpSchema } from "@/lib/validations";

export type AuthState = { error?: string };

export async function signUpAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    companyName: formData.get("companyName") || undefined,
    inviteToken: formData.get("inviteToken") || undefined,
  });
  if (!parsed.success) {
    return publicError(parsed.error.issues[0]?.message ?? "Check the form and try again.");
  }

  const { name, email, password, companyName, inviteToken } = parsed.data;
  let userId: string;

  try {
    const existing = await getPrisma().user.findUnique({ where: { email } });
    if (existing) {
      return publicError("An account with this email already exists.");
    }

    const passwordHash = await hashPassword(password);

    if (inviteToken) {
      const invite = await getPrisma().invite.findUnique({ where: { token: inviteToken } });
      if (!invite || invite.expiresAt < new Date()) {
        return publicError("This invite link is invalid or has expired.");
      }
      if (invite.email !== email) {
        return publicError("Use the email address this invite was sent to.");
      }

      const user = await getPrisma().user.create({
        data: {
          name,
          email,
          passwordHash,
          memberships: {
            create: {
              companyId: invite.companyId,
              role: invite.role === "ADMIN" ? "ADMIN" : "MEMBER",
            },
          },
        },
      });
      await getPrisma().invite.delete({ where: { id: invite.id } });
      userId = user.id;
    } else {
      if (!companyName) {
        return publicError("Enter a company name.");
      }
      const company = await getPrisma().company.create({
        data: {
          name: companyName,
          slug: slugifyCompany(companyName),
        },
      });
      const user = await getPrisma().user.create({
        data: {
          name,
          email,
          passwordHash,
          memberships: {
            create: { companyId: company.id, role: "ADMIN" },
          },
        },
      });
      userId = user.id;
    }
  } catch (error) {
    if (isNextControlFlowError(error)) throw error;
    console.error("signUpAction", error);
    return publicError(signupFailureMessage(error));
  }

  await createUserSession(userId);
  redirect("/dashboard");
}

export async function loginAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return publicError(parsed.error.issues[0]?.message ?? "Check the form and try again.");
  }

  let userId: string;
  try {
    const user = await getPrisma().user.findUnique({
      where: { email: parsed.data.email },
      include: { memberships: true },
    });
    if (!user || user.memberships.length === 0) {
      return publicError("Invalid email or password.");
    }
    if (!user.passwordHash) {
      return publicError("This account uses Google sign-in.");
    }
    const ok = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!ok) {
      return publicError("Invalid email or password.");
    }
    userId = user.id;
  } catch (error) {
    if (isNextControlFlowError(error)) throw error;
    console.error("loginAction", error);
    return publicError("Could not sign you in. Try again.");
  }

  await createUserSession(userId);
  const next = String(formData.get("next") || "/dashboard");
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  redirect(safeNext);
}

export async function completeGoogleSignUpAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const store = await cookies();
  const token = store.get(pendingGoogleCookieName)?.value;
  const profile = token ? parsePendingGoogleToken(token) : null;
  if (!profile) {
    return publicError("Your Google sign-in expired. Try again.");
  }

  const inviteToken = profile.inviteToken || String(formData.get("inviteToken") || "") || undefined;
  const companyName = String(formData.get("companyName") || "").trim();
  if (!inviteToken && companyName.length < 2) {
    return publicError("Enter a company name.");
  }

  let userId: string;
  try {
    const existing = await getPrisma().user.findFirst({
      where: {
        OR: [{ googleId: profile.googleId }, { email: profile.email }],
      },
      include: { memberships: true },
    });
    if (existing?.memberships.length) {
      userId = existing.id;
    } else if (inviteToken) {
      const invite = await getPrisma().invite.findUnique({ where: { token: inviteToken } });
      if (!invite || invite.expiresAt < new Date()) {
        return publicError("This invite link is invalid or has expired.");
      }
      if (invite.email !== profile.email) {
        return publicError("Use the email address this invite was sent to.");
      }

      const user = existing
        ? await getPrisma().user.update({
            where: { id: existing.id },
            data: {
              googleId: profile.googleId,
              name: profile.name,
              image: profile.image,
              memberships: {
                create: {
                  companyId: invite.companyId,
                  role: invite.role === "ADMIN" ? "ADMIN" : "MEMBER",
                },
              },
            },
          })
        : await getPrisma().user.create({
            data: {
              name: profile.name,
              email: profile.email,
              googleId: profile.googleId,
              image: profile.image,
              memberships: {
                create: {
                  companyId: invite.companyId,
                  role: invite.role === "ADMIN" ? "ADMIN" : "MEMBER",
                },
              },
            },
          });
      await getPrisma().invite.delete({ where: { id: invite.id } });
      userId = user.id;
    } else {
      const company = await getPrisma().company.create({
        data: {
          name: companyName,
          slug: slugifyCompany(companyName),
        },
      });
      const user = existing
        ? await getPrisma().user.update({
            where: { id: existing.id },
            data: {
              googleId: profile.googleId,
              name: profile.name,
              image: profile.image,
              memberships: {
                create: { companyId: company.id, role: "ADMIN" },
              },
            },
          })
        : await getPrisma().user.create({
            data: {
              name: profile.name,
              email: profile.email,
              googleId: profile.googleId,
              image: profile.image,
              memberships: {
                create: { companyId: company.id, role: "ADMIN" },
              },
            },
          });
      userId = user.id;
    }
  } catch (error) {
    if (isNextControlFlowError(error)) throw error;
    console.error("completeGoogleSignUpAction", error);
    return publicError(signupFailureMessage(error));
  }

  store.set({ name: pendingGoogleCookieName, value: "", maxAge: 0, path: "/" });
  await createUserSession(userId);
  redirect("/dashboard");
}

export type FirebaseGoogleAuthResult =
  | { ok: true; redirectTo: string }
  | { ok: false; error: string };

export async function syncFirebaseGoogleSessionAction(input: {
  idToken: string;
  inviteToken?: string;
  next?: string;
}): Promise<FirebaseGoogleAuthResult> {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (projectId !== "cloudust-d32d8") {
    return { ok: false, error: "Google sign-in is unavailable. The Firebase project is misconfigured." };
  }

  let verified: Awaited<ReturnType<typeof verifyFirebaseGoogleToken>>;
  try {
    verified = await verifyFirebaseGoogleToken(input.idToken, projectId);
  } catch (error) {
    console.error("Firebase Google token verification failed", authErrorCode(error));
    return { ok: false, error: "Could not verify this Google sign-in. Try signing in again." };
  }

  const safeNext = sanitizeNext(input.next);

  try {
    const existing = await getPrisma().user.findFirst({
      where: {
        OR: [{ googleId: { in: [verified.googleId, verified.firebaseUid] } }, { email: verified.email }],
      },
      include: { memberships: true },
    });

    if (existing && (
      existing.email !== verified.email ||
      (existing.googleId && existing.googleId !== verified.googleId && existing.googleId !== verified.firebaseUid)
    )) {
      return { ok: false, error: "This Google account does not match the account on file." };
    }

    if (existing && existing.memberships.length > 0) {
      if (existing.googleId !== verified.googleId || (verified.image && existing.image !== verified.image)) {
        await getPrisma().user.update({
          where: { id: existing.id },
          data: {
            googleId: verified.googleId,
            image: verified.image ?? existing.image,
          },
        });
      }
      await createUserSession(existing.id);
      return { ok: true, redirectTo: safeNext };
    }

    if (input.inviteToken) {
      const invite = await getPrisma().invite.findUnique({ where: { token: input.inviteToken } });
      if (!invite || invite.expiresAt < new Date()) {
        return { ok: false, error: "This invite link is invalid or has expired." };
      }
      if (invite.email.toLowerCase() !== verified.email) {
        return {
          ok: false,
          error: `This invite was sent to ${invite.email}. Please sign in with that Google account.`,
        };
      }

      const user = existing
        ? await getPrisma().user.update({
            where: { id: existing.id },
            data: {
              googleId: verified.googleId,
              name: existing.name || verified.name,
              image: verified.image ?? existing.image,
              memberships: {
                create: {
                  companyId: invite.companyId,
                  role: invite.role === "ADMIN" ? "ADMIN" : "MEMBER",
                },
              },
            },
          })
        : await getPrisma().user.create({
            data: {
              name: verified.name,
              email: verified.email,
              googleId: verified.googleId,
              image: verified.image,
              memberships: {
                create: {
                  companyId: invite.companyId,
                  role: invite.role === "ADMIN" ? "ADMIN" : "MEMBER",
                },
              },
            },
          });

      await getPrisma().invite.delete({ where: { id: invite.id } });
      await createUserSession(user.id);
      return { ok: true, redirectTo: "/dashboard" };
    }

    const pendingToken = createPendingGoogleToken({
      googleId: verified.googleId,
      email: verified.email,
      name: verified.name,
      image: verified.image,
      inviteToken: input.inviteToken,
    });
    const store = await cookies();
    store.set(pendingGoogleCookieName, pendingToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 10,
    });
    return { ok: true, redirectTo: "/signup/google" };
  } catch (error) {
    if (isNextControlFlowError(error)) throw error;
    const code = authErrorCode(error);
    console.error("Firebase Google sign-in account/session failed", code);
    return { ok: false, error: code === "P2002"
      ? "This account already exists. Try signing in again."
      : "Google verified your identity, but SKYDUST could not open an account session. Please try again later." };
  }
}

function authErrorCode(error: unknown) {
  if (typeof error === "object" && error !== null && "code" in error && typeof error.code === "string") {
    return error.code;
  }
  return error instanceof Error ? error.name : "UnknownError";
}

export async function logoutAction() {
  await destroyCurrentSession();
  redirect("/login");
}

export async function currentSessionAction() {
  const ctx = await getTenantContext();
  if (!ctx) return { user: null };
  return {
    user: {
      name: ctx.user.name,
      email: ctx.user.email,
      companyName: ctx.company.name,
      role: ctx.role,
    },
  };
}
