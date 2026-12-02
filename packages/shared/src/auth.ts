import { z } from 'zod';

export const registerInputSchema = z.object({
    name: z.string().min(1, 'Name is required').max(100),
    email: z.email().max(254).toLowerCase(),
    password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});
export type RegisterInput = z.infer<typeof registerInputSchema>;

export const loginInputSchema = z.object({
    email: z.email().max(254).toLowerCase(),
    password: z.string().min(1, 'Password is required').max(128),
});
export type LoginInput = z.infer<typeof loginInputSchema>;

export const authUserSchema = z.object({
    id: z.uuid(),
    name: z.string(),
    email: z.email(),
    emailVerified: z.boolean(),
});
export type AuthUser = z.infer<typeof authUserSchema>;

// Auth with token, used for mobile app

export const authUserWithTokenSchema = authUserSchema.extend({
    token: z.string().optional(),
});
export type AuthUserWithToken = z.infer<typeof authUserWithTokenSchema>;

// Email varie

export const forgotPasswordInputSchema = z.object({
    email: z.email().max(254).toLowerCase(),
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordInputSchema>;

export const resetPasswordInputSchema = z.object({
    token: z.string().min(1, 'Token is required'),
    password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});
export type ResetPasswordInput = z.infer<typeof resetPasswordInputSchema>;

export const verifyEmailInputSchema = z.object({
    token: z.string().min(1, 'Token is required'),
});
export type VerifyEmailInput = z.infer<typeof verifyEmailInputSchema>;

export const resendVerificationInputSchema = z.object({
    email: z.email().max(254).toLowerCase(),
});
export type ResendVerificationInput = z.infer<typeof resendVerificationInputSchema>;

// Profile update

export const updateProfileInputSchema = z.object({
    name: z.string().min(1, 'Name is required').max(100),
});
export type UpdateProfileInput = z.infer<typeof updateProfileInputSchema>;

export const changePasswordInputSchema = z.object({
    currentPassword: z.string().min(1, 'Current password is required').max(128),
    password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});
export type ChangePasswordInput = z.infer<typeof changePasswordInputSchema>;

export const deleteAccountInputSchema = z.object({
    password: z.string().min(1, 'Password is required').max(128),
});
export type DeleteAccountInput = z.infer<typeof deleteAccountInputSchema>;
