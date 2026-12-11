import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { RegisterDto } from './register.dto';

const base = { email: 'a@petlog.test', password: 'password123' };

describe('RegisterDto', () => {
  it('consents가 없으면 검증에 실패한다', async () => {
    const errors = await validate(plainToInstance(RegisterDto, base));

    expect(errors.map((e) => e.property)).toContain('consents');
  });

  it('consents가 있으면 통과한다', async () => {
    const consents = { termsOfService: true, privacyPolicy: true, marketingNotification: false };

    expect(await validate(plainToInstance(RegisterDto, { ...base, consents }))).toHaveLength(0);
  });
});
