import { z } from "zod";

export const emailSchema = z.email({ error: "Invalid email address" });

export const passwordSchema = z
  .string()
  .min(8, { error: "Password must be at least 8 characters" })
  .max(128)
  .regex(/[A-Z]/, { error: "Password must contain an uppercase letter" })
  .regex(/[a-z]/, { error: "Password must contain a lowercase letter" })
  .regex(/[0-9]/, { error: "Password must contain a number" })
  .regex(/[^A-Za-z0-9]/, {
    error: "Password must contain a special character",
  });

export const nameSchema = z.string().min(1, { error: "Name is Required" });

export const otpSchema = z
  .string()
  .length(6, { error: "OTP must be 6 digits" })
  .regex(/^\d+$/);

export const userRegistrationSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    name: nameSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    error: "Passwords do not match",
  });

export const userLoginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { error: "Password is required" }),
});

export type UserRegistrationSchemaType = z.infer<typeof userRegistrationSchema>;
export type UserLoginSchemaType = z.infer<typeof userLoginSchema>;
