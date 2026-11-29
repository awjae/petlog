import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerModule } from '@nestjs/throttler';
import cookieParser from 'cookie-parser';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserService } from '../user/user.service';

/**
 * 브라우저는 쿠키의 Path 아래 요청에만 쿠키를 보낸다. 로그아웃 경로가 refresh 쿠키의 Path를
 * 벗어나면 응답은 200인데 서버의 토큰은 폐기되지 않는다.
 */
describe('AuthController 로그아웃', () => {
  const LOGOUT_PATH = '/api/auth/refresh/logout';
  const revokeRefreshToken = jest.fn();
  let app: INestApplication;
  let baseUrl: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 5 }])],
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            createTokens: () => ({ accessToken: 'a', refreshToken: 'r' }),
            storeRefreshToken: jest.fn(),
            verifyRefreshToken: () => ({ sub: 'user-1' }),
            revokeRefreshToken,
          },
        },
        {
          provide: UserService,
          useValue: { validateUser: () => ({ id: 'user-1', deletionRequestedAt: null }) },
        },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.use(cookieParser());
    await app.listen(0);
    baseUrl = await app.getUrl();
  });

  afterAll(() => app.close());

  it('로그아웃 경로는 refresh 쿠키의 Path 아래에 있고, 거기서 토큰을 폐기한다', async () => {
    const login = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    const refreshCookie = login.headers.getSetCookie().find((c) => c.startsWith('refresh_token='));
    const cookiePath = /Path=([^;]+)/.exec(refreshCookie ?? '')?.[1];
    expect(LOGOUT_PATH.startsWith(`${cookiePath}/`)).toBe(true);

    const res = await fetch(`${baseUrl}${LOGOUT_PATH}`, {
      method: 'POST',
      headers: { Cookie: 'refresh_token=r' },
    });
    expect(res.status).toBe(200);
    expect(revokeRefreshToken).toHaveBeenCalledWith('user-1', 'r');
  });
});
