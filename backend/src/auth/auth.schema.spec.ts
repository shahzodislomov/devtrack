import { describe, expect, it } from 'vitest';
import { signInSchema, signUpSchema } from './auth.schema.js';

describe('auth schemas', () => {
  it('requires a name and a strong password at sign-up and normalizes email', () => {
    expect(
      signUpSchema.parse({ name: ' Ada ', email: ' ADA@EXAMPLE.COM ', password: 'long-enough-password' }),
    ).toEqual({ name: 'Ada', email: 'ada@example.com', password: 'long-enough-password' });
    expect(signUpSchema.safeParse({ email: 'ada@example.com', password: 'long-enough-password' }).success).toBe(false);
  });

  it('does not require name or the new sign-up password minimum at sign-in', () => {
    expect(signInSchema.parse({ email: ' ADA@EXAMPLE.COM ', password: 'short' })).toEqual({
      email: 'ada@example.com',
      password: 'short',
    });
  });
});