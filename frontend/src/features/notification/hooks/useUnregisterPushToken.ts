'use client';

import { useMutation } from '@apollo/client/react';
import { UNREGISTER_PUSH_TOKEN_MUTATION } from '../api/notification.api';

export const PUSH_TOKEN_STORAGE_KEY = 'petlog-push-token';

/** 이 기기의 푸시 토큰을 서버에서 지운다. 웹 브라우저에는 저장된 토큰이 없어 아무것도 하지 않는다. */
export function useUnregisterPushToken(): () => Promise<void> {
  const [unregister] = useMutation(UNREGISTER_PUSH_TOKEN_MUTATION);

  return async () => {
    const token = localStorage.getItem(PUSH_TOKEN_STORAGE_KEY);
    if (!token) return;
    try {
      await unregister({ variables: { token } });
      localStorage.removeItem(PUSH_TOKEN_STORAGE_KEY);
    } catch {
      // 해제에 실패해도 로그아웃은 막지 않는다.
    }
  };
}
