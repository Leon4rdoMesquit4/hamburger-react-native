import { delay } from '../../lib/delay';
import { newId } from '../../lib/id';
import type { AuthSession } from './types';

const VALID_OTP = '0000';

export async function requestOtp(phone: string): Promise<{ sent: true }> {
  await delay(500);
  if (phone.replace(/\D/g, '').length !== 11) {
    throw new Error('Telefone inválido');
  }
  return { sent: true };
}

export async function verifyOtp(phone: string, code: string): Promise<AuthSession> {
  await delay(700);
  if (code !== VALID_OTP) {
    throw new Error('Código inválido. Use 0000 no protótipo.');
  }
  const userId = newId('user');
  return {
    user: {
      id: userId,
      name: 'Cliente',
      phone,
      createdAt: new Date().toISOString(),
    },
    token: `mock_token_${userId}`,
  };
}
