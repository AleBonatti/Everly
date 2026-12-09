import { z } from 'zod';

export const CATEGORY_COLORS = [
    { label: 'Red', value: '#ef4444' },
    { label: 'Orange', value: '#f97316' },
    { label: 'Amber', value: '#f59e0b' },
    { label: 'Green', value: '#22c55e' },
    { label: 'Teal', value: '#14b8a6' },
    { label: 'Blue', value: '#3b82f6' },
    { label: 'Purple', value: '#a855f7' },
    { label: 'Pink', value: '#ec4899' },
] as const;

const colorValues = CATEGORY_COLORS.map((c) => c.value) as [string, ...string[]];

export const categoryColorSchema = z.enum(colorValues);
export type CategoryColor = z.infer<typeof categoryColorSchema>;

// Icon keys, drawn by each app (Ionicons on mobile, react-icons/io5 on web). null/missing = the default icon.
export const CATEGORY_ICONS = ['sport', 'food', 'landscape', 'camera', 'car', 'sun', 'star', 'instagram', 'world', 'calendar', 'music', 'film', 'travel', 'book'] as const;

export const categoryIconSchema = z.enum(CATEGORY_ICONS);
export type CategoryIcon = z.infer<typeof categoryIconSchema>;

export const createCategoryInputSchema = z.object({
    name: z.string().min(1, 'Name is required').max(50),
    color: categoryColorSchema,
    icon: categoryIconSchema.nullish(),
});
export type CreateCategoryInput = z.infer<typeof createCategoryInputSchema>;

export const updateCategoryInputSchema = createCategoryInputSchema.partial();
export type UpdateCategoryInput = z.infer<typeof updateCategoryInputSchema>;

export const categorySchema = z.object({
    id: z.uuid(),
    name: z.string(),
    color: categoryColorSchema,
    icon: categoryIconSchema.nullable(),
    isDefault: z.boolean(),
});
export type Category = z.infer<typeof categorySchema>;
