import { NotificationService } from './notification.service';
import { PrismaService } from '../common/prisma/prisma.service';
import type { PushSender } from '@petlog/push';

describe('NotificationService 푸시 토큰 해제', () => {
  it('본인 소유의 토큰만 지운다', async () => {
    const deleteMany = jest.fn();
    const service = new NotificationService(
      { pushToken: { deleteMany } } as unknown as PrismaService,
      { send: jest.fn() } as unknown as PushSender,
    );

    await service.unregisterPushToken('user-1', 'token-1');

    expect(deleteMany).toHaveBeenCalledWith({ where: { userId: 'user-1', token: 'token-1' } });
  });
});
