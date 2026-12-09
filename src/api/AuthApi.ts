import { BaseApi } from './BaseApi';
import { LoginResponseSchema, UserSchema } from '../schemas/api.schemas';
import type { NewUser } from '../data/userFactory';

export class AuthApi extends BaseApi {
  login(email: string, password: string) {
    return this.post('/users/login', { data: { email, password } });
  }

  /** Logs in and returns a bearer token (asserts success). */
  async getToken(email: string, password: string): Promise<string> {
    const body = await BaseApi.parse(await this.login(email, password), LoginResponseSchema);
    return body.access_token;
  }

  register(user: NewUser | Record<string, unknown>) {
    return this.post('/users/register', { data: user });
  }

  /** Registers a user and returns the created record (asserts 201 + schema). */
  async registerUser(user: NewUser) {
    return BaseApi.parse(await this.register(user), UserSchema, 201);
  }

  me() {
    return this.get('/users/me');
  }

  logout() {
    return this.get('/users/logout');
  }
}
