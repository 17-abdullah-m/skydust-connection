"use server";

import { getPrisma } from "@/lib/db";
import { requireAdmin, requireTenant } from "@/lib/auth/session";
import { publicError } from "@/lib/auth/crypto";
import { inviteSchema } from "@/lib/validations";
import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";

export type TeamState = { error?: string; inviteUrl?: string };

export async function createInviteAction(
  _prev: TeamState,
  formData: FormData,
): Promise<TeamState> {
  const admin = await requireAdmin();
  const parsed = inviteSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return publicError(parsed.error.issues[0]?.message ?? "Enter a valid email.");
  }

  const email = parsed.data.email;
  if (email === admin.user.email) {
    return publicError("You are already in this company.");
  }

  const existingUser = await getPrisma().user.findUnique({
    where: { email },
    include: { memberships: true },
  });
  if (existingUser) {
    return publicError("That email already has an account.");
  }

  const token = randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await getPrisma().invite.deleteMany({
    where: { companyId: admin.companyId, email },
  });
  await getPrisma().invite.create({
    data: {
      companyId: admin.companyId,
      email,
      token,
      role: "MEMBER",
      expiresAt,
    },
  });

  const origin = process.env.APP_URL?.replace(/\/$/, "") || "";
  const path = `/signup?invite=${token}`;
  revalidatePath("/dashboard/team");
  return { inviteUrl: origin ? `${origin}${path}` : path };
}

export async function removeMemberAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const membershipId = String(formData.get("membershipId") || "");
  if (!membershipId) return;

  const membership = await getPrisma().membership.findFirst({
    where: { id: membershipId, companyId: admin.companyId },
  });
  if (!membership) return;
  if (membership.userId === admin.userId) return;

  await getPrisma().$transaction([
    getPrisma().session.deleteMany({ where: { userId: membership.userId } }),
    getPrisma().membership.delete({ where: { id: membership.id } }),
    getPrisma().user.delete({ where: { id: membership.userId } }),
  ]);
  revalidatePath("/dashboard/team");
}

export async function listTeam() {
  const tenant = await requireTenant();
  const [members, invites] = await Promise.all([
    getPrisma().membership.findMany({
      where: { companyId: tenant.companyId },
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "asc" },
    }),
    tenant.role === "ADMIN"
      ? getPrisma().invite.findMany({
          where: { companyId: tenant.companyId, expiresAt: { gt: new Date() } },
          orderBy: { createdAt: "desc" },
        })
      : Promise.resolve([]),
  ]);
  return { tenant, members, invites };
}
