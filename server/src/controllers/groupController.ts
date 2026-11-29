import type { Request, Response } from 'express';
import { env } from '../config/env';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/AppError';

export interface GroupMember {
  applicationId: string;
  joinedAt: string;
}

export interface Group {
  code: string;
  name: string;
  pinCode: string;
  targetSize: number;
  members: GroupMember[];
  createdAt: string;
  createdBy: string;
}

/** In-memory store for demo mode */
const demoGroups = new Map<string, Group>();

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

function computeDiscount(memberCount: number): number {
  if (memberCount >= 12) return 15;
  if (memberCount >= 8) return 10;
  if (memberCount >= 5) return 5;
  return 0;
}

function toView(group: Group) {
  return {
    code: group.code,
    name: group.name,
    pinCode: group.pinCode,
    targetSize: group.targetSize,
    memberCount: group.members.length,
    discountPercent: computeDiscount(group.members.length),
    nextTierAt: group.members.length < 5 ? 5 : group.members.length < 8 ? 8 : group.members.length < 12 ? 12 : null,
    createdAt: group.createdAt,
  };
}

export async function createGroup(req: Request, res: Response) {
  const { name, pinCode, targetSize, applicationId } = req.body as {
    name: string;
    pinCode: string;
    targetSize: number;
    applicationId?: string;
  };

  if (!name || !pinCode) throw new AppError(400, 'name and pinCode are required');

  let code: string;
  do { code = generateCode(); } while (demoGroups.has(code));

  const createdBy = applicationId ?? req.auth?.sub ?? 'anonymous';
  const group: Group = {
    code,
    name,
    pinCode,
    targetSize: Math.min(20, Math.max(5, Number(targetSize) || 10)),
    members: [{ applicationId: createdBy, joinedAt: new Date().toISOString() }],
    createdAt: new Date().toISOString(),
    createdBy,
  };

  if (env.demoMode) {
    demoGroups.set(code, group);
  } else {
    // MongoDB path — import lazily to avoid loading mongoose in demo mode
    const { GroupModel } = await import('../models/Group.js');
    await GroupModel.create(group);
  }

  sendSuccess(res, toView(group), 201);
}

export async function getGroup(req: Request, res: Response) {
  const { code } = req.params;

  let group: Group | null = null;
  if (env.demoMode) {
    group = demoGroups.get(code.toUpperCase()) ?? null;
  } else {
    const { GroupModel } = await import('../models/Group.js');
    const doc = await GroupModel.findOne({ code: code.toUpperCase() }).lean();
    if (doc) group = doc as unknown as Group;
  }

  if (!group) throw new AppError(404, 'Group not found');
  sendSuccess(res, toView(group));
}

export async function joinGroup(req: Request, res: Response) {
  const { code } = req.params;
  const { applicationId } = req.body as { applicationId?: string };
  const memberId = applicationId ?? req.auth?.sub ?? 'anonymous';

  let group: Group | null = null;
  if (env.demoMode) {
    group = demoGroups.get(code.toUpperCase()) ?? null;
    if (group) {
      const alreadyMember = group.members.some((m) => m.applicationId === memberId);
      if (!alreadyMember) {
        group.members.push({ applicationId: memberId, joinedAt: new Date().toISOString() });
      }
    }
  } else {
    const { GroupModel } = await import('../models/Group.js');
    const doc = await GroupModel.findOneAndUpdate(
      { code: code.toUpperCase(), 'members.applicationId': { $ne: memberId } },
      { $push: { members: { applicationId: memberId, joinedAt: new Date() } } },
      { new: true },
    ).lean();
    if (doc) group = doc as unknown as Group;
  }

  if (!group) throw new AppError(404, 'Group not found');
  sendSuccess(res, toView(group));
}
