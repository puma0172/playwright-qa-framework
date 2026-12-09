import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const trimSlash = (url: string) => url.replace(/\/+$/, '');

/** Single source of truth for environment config. Override any value via .env or CI variables. */
export const env = {
  webUrl: trimSlash(process.env.WEB_URL ?? 'https://practicesoftwaretesting.com'),
  apiUrl: trimSlash(process.env.API_URL ?? 'https://api.practicesoftwaretesting.com'),
  customer: {
    email: process.env.CUSTOMER_EMAIL ?? 'customer@practicesoftwaretesting.com',
    password: process.env.CUSTOMER_PASSWORD ?? 'welcome01',
  },
  allBrowsers: process.env.ALL_BROWSERS === '1',
  isCI: !!process.env.CI,
} as const;
