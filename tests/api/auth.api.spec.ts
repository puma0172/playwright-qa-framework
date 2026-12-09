import { test, expect } from '@fixtures';
import { BaseApi } from '@api/BaseApi';
import { LoginResponseSchema, UserSchema, ValidationErrorSchema } from '@schemas/api.schemas';
import { buildUser } from '@data/userFactory';
import { env } from '@config/env';

test.describe('Auth API', () => {
  test('valid credentials return a bearer token @smoke', async ({ authApi }) => {
    const body = await BaseApi.parse(
      await authApi.login(env.customer.email, env.customer.password),
      LoginResponseSchema,
    );
    expect(body.token_type).toBe('bearer');
    expect(body.access_token.split('.')).toHaveLength(3); // JWT: header.payload.signature
  });

  const invalidLogins = [
    { name: 'wrong password', email: env.customer.email, password: 'not-the-password' },
    { name: 'unknown email', email: 'nobody.here@example.com', password: 'welcome01' },
  ];

  for (const { name, email, password } of invalidLogins) {
    test(`login is rejected with 401 for ${name}`, async ({ authApi }) => {
      const res = await authApi.login(email, password);
      expect(res.status()).toBe(401);
      expect(await res.json()).toEqual({ error: 'Unauthorized' });
    });
  }

  test('/users/me returns the profile for the token owner', async ({ authApi, customerToken }) => {
    const me = await BaseApi.parse(await authApi.withToken(customerToken).me(), UserSchema);
    expect(me.email).toBe(env.customer.email);
  });

  test('/users/me without a token is unauthorized', async ({ authApi }) => {
    const res = await authApi.me();
    expect(res.status()).toBe(401);
  });
});

test.describe('Registration API', () => {
  test('a new user can register and then log in @smoke', async ({ authApi }) => {
    const user = buildUser();

    const created = await authApi.registerUser(user);
    expect(created).toMatchObject({
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      address: { city: user.address.city, country: user.address.country },
    });

    // Round trip: the account is usable, and /me returns the same record.
    const token = await authApi.getToken(user.email, user.password);
    const me = await BaseApi.parse(await authApi.withToken(token).me(), UserSchema);
    expect(me.id).toBe(created.id);
  });

  test('duplicate email is rejected with 409', async ({ authApi }) => {
    const res = await authApi.register(buildUser({ email: env.customer.email }));
    expect(res.status()).toBe(409);
    const errors = ValidationErrorSchema.parse(await res.json());
    expect(errors.email[0]).toContain('already exists');
  });

  test('weak password reports every broken rule', async ({ authApi }) => {
    const errors = await BaseApi.parse(
      await authApi.register(buildUser({ password: 'abc' })),
      ValidationErrorSchema,
      422,
    );
    expect(errors.password).toEqual(
      expect.arrayContaining([
        expect.stringContaining('at least 8 characters'),
        expect.stringContaining('uppercase and one lowercase'),
        expect.stringContaining('symbol'),
        expect.stringContaining('number'),
      ]),
    );
  });

  test('empty payload lists all required fields', async ({ authApi }) => {
    const errors = await BaseApi.parse(await authApi.register({}), ValidationErrorSchema, 422);
    expect(Object.keys(errors).sort()).toEqual(['email', 'first_name', 'last_name', 'password']);
  });
});
