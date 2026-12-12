import { NotificationService } from './notification.service';
import { PrismaService } from '../common/prisma/prisma.service';
import type { PushSender } from '@petlog/push';

const DAY_MS = 24 * 60 * 60 * 1000;

describe('NotificationService 건강기록 권장 알림', () => {
  const scan = async (createdAt: Date, lastRecordedAt: Date | null = null) => {
    const prisma = {
      pet: {
        findMany: jest.fn().mockResolvedValue([{ id: 'p', name: '초코', userId: 'u', createdAt }]),
      },
      healthRecord: {
        findFirst: jest
          .fn()
          .mockResolvedValue(lastRecordedAt ? { recordedAt: lastRecordedAt } : null),
      },
      notificationPreference: { findUnique: jest.fn().mockResolvedValue(null) },
      notification: { findFirst: jest.fn().mockResolvedValue(null), create: jest.fn() },
      pushToken: { findMany: jest.fn().mockResolvedValue([]) },
    };
    const service = new NotificationService(
      prisma as unknown as PrismaService,
      { send: jest.fn() } as unknown as PushSender,
    );
    await service.scanAndSendWeeklyCheckin();
    return prisma;
  };

  it('기록 없이 등록한 지 이틀 된 pet에는 보내지 않는다', async () => {
    const prisma = await scan(new Date(Date.now() - 2 * DAY_MS));

    expect(prisma.notification.create).not.toHaveBeenCalled();
  });

  it('이틀 전 등록하면서 한 달 전 날짜로 기록을 남긴 pet에는 보내지 않는다', async () => {
    const prisma = await scan(
      new Date(Date.now() - 2 * DAY_MS),
      new Date(Date.now() - 30 * DAY_MS),
    );

    expect(prisma.notification.create).not.toHaveBeenCalled();
  });

  it('기록 없이 등록한 지 열흘 된 pet에는 보낸다', async () => {
    const prisma = await scan(new Date(Date.now() - 10 * DAY_MS));

    expect(prisma.notification.create).toHaveBeenCalledTimes(1);
  });
});
