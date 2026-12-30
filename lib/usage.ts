import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

const FREE_DAILY_LIMIT = 5;
const PRO_DAILY_LIMIT = 100;

export async function getUserWithUsage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user) return null;

  const now = new Date();
  const lastReset = new Date(user.lastUsageReset);
  if (now.toDateString() !== lastReset.toDateString()) {
    await prisma.user.update({
      where: { id: user.id },
      data: { dailyUsage: 0, lastUsageReset: now },
    });
    user.dailyUsage = 0;
  }

  return user;
}

export async function canUseTool(toolSlug: string, cost = 1) {
  const user = await getUserWithUsage();

  if (!user) {
    return { allowed: false, reason: 'Sign in required', isPremium: false };
  }

  const isPremium = user.plan !== 'free' && (user.subscriptionStatus === 'active' || user.subscriptionStatus === 'trialing');
  const limit = isPremium ? PRO_DAILY_LIMIT : FREE_DAILY_LIMIT;

  if (user.dailyUsage + cost > limit) {
    return {
      allowed: false,
      reason: isPremium ? 'Daily limit reached' : 'Free daily limit reached. Upgrade to Tools+ for more.',
      remaining: Math.max(0, limit - user.dailyUsage),
      isPremium,
    };
  }

  if (cost > 1 && user.credits < cost) {
    return {
      allowed: false,
      reason: 'Not enough credits. Buy more or upgrade.',
      isPremium,
    };
  }

  return { allowed: true, remaining: limit - user.dailyUsage - cost, isPremium };
}

export async function recordUsage(toolSlug: string, cost = 1) {
  const user = await getUserWithUsage();
  if (!user) return;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        dailyUsage: { increment: cost },
        credits: { decrement: Math.max(0, cost - 1) },
      },
    }),
    prisma.usageLog.create({
      data: {
        userId: user.id,
        toolSlug,
        creditsUsed: cost,
      },
    }),
  ]);
}

export async function getUsageStatus() {
  const user = await getUserWithUsage();
  if (!user) return { isPremium: false, dailyRemaining: 0, credits: 0 };

  const isPremium = user.plan !== 'free' && (user.subscriptionStatus === 'active' || user.subscriptionStatus === 'trialing');
  const limit = isPremium ? PRO_DAILY_LIMIT : FREE_DAILY_LIMIT;

  return {
    isPremium,
    dailyRemaining: Math.max(0, limit - user.dailyUsage),
    credits: user.credits,
    plan: user.plan,
  };
}