import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import Wedding, { MemberRole } from '@/models/Wedding';

export const SESSION_COOKIE_NAME = 'vivah_session';

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET || 'vivahops-dev-secret-change-in-production-2026-royal-mandap';
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('14d')
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (typeof payload.userId !== 'string' || typeof payload.email !== 'string' || typeof payload.name !== 'string') {
      return null;
    }
    return {
      userId: payload.userId,
      email: payload.email,
      name: payload.name,
    };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

const ROLE_WEIGHT: Record<MemberRole, number> = {
  viewer: 1,
  family: 2,
  planner: 3,
  owner: 4,
};

export async function requireWeddingAccess(
  weddingId: string,
  userId: string,
  minRole: MemberRole = 'viewer'
) {
  const wedding = await Wedding.findById(weddingId);
  if (!wedding) {
    return { ok: false as const, status: 404, error: 'Wedding workspace not found' };
  }

  const member = wedding.members.find(
    (m: { userId: { toString(): string }; role: MemberRole }) => m.userId.toString() === userId
  );

  if (!member) {
    return { ok: false as const, status: 403, error: 'You do not have access to this wedding' };
  }

  if (ROLE_WEIGHT[member.role] < ROLE_WEIGHT[minRole]) {
    return { ok: false as const, status: 403, error: `Requires ${minRole} role or higher` };
  }

  return { ok: true as const, wedding, role: member.role };
}
