import { z } from 'zod';

/**
 * Contract schemas for the Toolshop API.
 * Tests parse responses through these, so any breaking change in the response shape
 * (renamed field, wrong type, missing key) fails with a precise, readable error.
 */

export const CategorySchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  slug: z.string().min(1),
});

export const BrandSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
});

export const ProductSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  description: z.string(),
  price: z.number().positive(),
  is_location_offer: z.boolean(),
  is_rental: z.boolean(),
  in_stock: z.boolean(),
});

export const ProductDetailSchema = ProductSchema.extend({
  category: CategorySchema,
  brand: BrandSchema,
  product_image: z.object({ file_name: z.string(), title: z.string() }).loose(),
});

export const PaginatedProductsSchema = z.object({
  current_page: z.number().int().positive(),
  per_page: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  last_page: z.number().int().positive(),
  data: z.array(ProductDetailSchema),
});

export const LoginResponseSchema = z.object({
  access_token: z.string().min(20),
  token_type: z.literal('bearer'),
  expires_in: z.number().positive(),
});

export const AddressSchema = z.object({
  street: z.string().nullable(),
  house_number: z.string().nullable(),
  city: z.string().nullable(),
  state: z.string().nullable(),
  country: z.string().nullable(),
  postal_code: z.string().nullable(),
});

export const UserSchema = z.object({
  id: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  email: z.email(),
  dob: z.string().nullable(),
  phone: z.string().nullable(),
  address: AddressSchema,
});

export const ValidationErrorSchema = z.record(z.string(), z.array(z.string()));

export const CartSchema = z.object({
  id: z.string(),
  cart_items: z.array(
    z.object({
      id: z.string(),
      quantity: z.number().int().positive(),
      product_id: z.string(),
      product: ProductSchema,
    }),
  ),
});

export type Product = z.infer<typeof ProductDetailSchema>;
export type User = z.infer<typeof UserSchema>;
export type Cart = z.infer<typeof CartSchema>;
