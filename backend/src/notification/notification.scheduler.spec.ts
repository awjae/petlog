import { NotificationScheduler } from './notification.scheduler';
import type { NotificationService } from './notification.service';

jest.mock('@sentry/node', () => ({ captureException: jest.fn() }));

describe('NotificationScheduler', () => {
  it('접종 스캔이 실패해도 나머지 일일 스캔을 실행한다', async () => {
    const service = {
      scanAndSendVaccinationDue: jest.fn().mockRejectedValue(new Error('db down')),
      scanAndSendAppointmentReminder: jest.fn().mockResolvedValue(undefined),
      scanAndSendMedicationEnd: jest.fn().mockResolvedValue(undefined),
      scanAndSendMedicationReminder: jest.fn().mockResolvedValue(undefined),
      scanAndSendWeeklyCheckin: jest.fn().mockResolvedValue(undefined),
    };
    const scheduler = new NotificationScheduler(service as unknown as NotificationService);

    await expect(scheduler.handleDailyScan()).resolves.toBeUndefined();

    expect(service.scanAndSendAppointmentReminder).toHaveBeenCalledTimes(1);
    expect(service.scanAndSendMedicationEnd).toHaveBeenCalledTimes(1);
    expect(service.scanAndSendMedicationReminder).toHaveBeenCalledWith('morning');
    expect(service.scanAndSendWeeklyCheckin).toHaveBeenCalledTimes(1);
  });
});
