import { faker } from '@faker-js/faker';

export type NewUser = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  dob: string;
  phone: string;
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
  };
};

/**
 * Builds a unique, valid user for registration. Pass overrides to craft specific
 * scenarios (e.g. a weak password or missing email for negative tests).
 */
export function buildUser(overrides: Partial<NewUser> = {}): NewUser {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const unique = `${Date.now()}${faker.string.alphanumeric(5).toLowerCase()}`;

  return {
    first_name: firstName,
    last_name: lastName,
    // example.com is reserved for testing, so no real inbox ever receives mail.
    email: `qa.${unique}@example.com`,
    // Meets the app's policy: upper, lower, digit, symbol, 8+ chars.
    password: `Qa!${faker.string.alphanumeric(10)}7x`,
    dob: faker.date.birthdate({ mode: 'age', min: 21, max: 65 }).toISOString().slice(0, 10),
    phone: faker.string.numeric(10),
    address: {
      street: faker.location.streetAddress(),
      city: faker.location.city(),
      state: faker.location.state({ abbreviated: true }),
      country: 'US',
      postal_code: faker.location.zipCode('#####'),
    },
    ...overrides,
  };
}
