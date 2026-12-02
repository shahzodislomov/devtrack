import { UnauthorizedException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { AuthController } from './auth.controller.js';

describe('AuthController', () => {
  it('creates a session after valid credentials and returns only the public user', async () => {
    const user = { id: 'user-1', name: 'Ada', email: 'ada@example.com' };
    const credentialsService = { verify: vi.fn().mockResolvedValue(user) };
    const signInService = {
      signIn: vi.fn().mockResolvedValue({ session: { mfa: undefined } }),
    };
    const controller = new AuthController(credentialsService as never, signInService as never);

    await expect(controller.signIn({ email: user.email, password: 'a password' })).resolves.toEqual({
      user,
      mfaRequired: false,
    });
    expect(signInService.signIn).toHaveBeenCalledWith(user.id, { method: 'password' });
  });

  it('does not create a session when credentials are invalid', async () => {
    const credentialsService = { verify: vi.fn().mockResolvedValue(null) };
    const signInService = { signIn: vi.fn() };
    const controller = new AuthController(credentialsService as never, signInService as never);

    await expect(controller.signIn({ email: 'ada@example.com', password: 'wrong' })).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(signInService.signIn).not.toHaveBeenCalled();
  });
});
