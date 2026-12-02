import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { MailSender } from '@petlog/mail';
import { AuthService } from './auth.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { UserService } from '../user/user.service';

// 실제 JwtService로 서명한다. mock으로는 두 토큰이 같아지는지를 볼 수 없다.
describe('AuthService refresh token 발급', () => {
  afterEach(() => jest.useRealTimers());

  it('같은 초에 두 번 발급해도 서로 다르다', () => {
    jest.useFakeTimers().setSystemTime(new Date('2026-11-29T00:00:00Z'));
    const service = new AuthService(
      new JwtService(),
      {
        getOrThrow: () => 'secret',
        get: (_: string, fallback: string) => fallback,
      } as unknown as ConfigService,
      {} as PrismaService,
      {} as UserService,
      {} as MailSender,
    );
    const user = { id: 'user-1', email: 'a@petlog.test' };

    expect(service.createTokens(user).refreshToken).not.toBe(
      service.createTokens(user).refreshToken,
    );
  });
});
