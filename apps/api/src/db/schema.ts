import { sql } from 'drizzle-orm';
import { pgTable, uuid, text, varchar, boolean, timestamp, doublePrecision, integer, index, uniqueIndex, check } from 'drizzle-orm/pg-core';
import type { CategoryIcon } from '@everly/shared';

export const users = pgTable(
    'users',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        name: varchar('name', { length: 100 }).notNull(),
        email: varchar('email', { length: 254 }).notNull(),
        passwordHash: text('password_hash').notNull(),
        emailVerified: boolean('email_verified').notNull().default(false),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        // Case-insensitive: "Ale@x.com" and "ale@x.com" are the same account.
        uniqueIndex('users_email_lower_unique').on(sql`lower(${t.email})`),
    ],
);

export const categories = pgTable(
    'categories',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id')
            .notNull()
            .references(() => users.id, { onDelete: 'cascade' }),
        name: varchar('name', { length: 50 }).notNull(),
        color: varchar('color', { length: 7 }).notNull().default('#3b82f6'),
        // One of CATEGORY_ICONS (packages/shared); null = the default icon.
        icon: varchar('icon', { length: 30 }).$type<CategoryIcon>(),
        // True for the starter categories created at signup (several per user), not a single "default".
        isDefault: boolean('is_default').notNull().default(false),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        index('categories_user_id_idx').on(t.userId),
        // A user can't have two categories with the same name, ignoring case.
        uniqueIndex('categories_user_name_lower_unique').on(t.userId, sql`lower(${t.name})`),
        // Same palette as CATEGORY_COLORS in packages/shared; changing it needs a migration.
        check('categories_color_check', sql`${t.color} in ('#ef4444', '#f97316', '#f59e0b', '#22c55e', '#14b8a6', '#3b82f6', '#a855f7', '#ec4899')`),
    ],
);

export const items = pgTable(
    'items',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id')
            .notNull()
            .references(() => users.id, { onDelete: 'cascade' }),
        categoryId: uuid('category_id')
            .notNull()
            .references(() => categories.id, { onDelete: 'restrict' }),
        title: varchar('title', { length: 100 }).notNull(),
        description: varchar('description', { length: 280 }),
        notes: varchar('notes', { length: 2000 }),
        imageUrl: text('image_url'),
        latitude: doublePrecision('latitude'),
        longitude: doublePrecision('longitude'),
        locationLabel: varchar('location_label', { length: 500 }),
        importance: integer('importance').notNull().default(3),
        isArchived: boolean('is_archived').notNull().default(false),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        index('items_user_id_idx').on(t.userId),
        index('items_category_id_idx').on(t.categoryId),
        check('items_importance_check', sql`${t.importance} between 1 and 5`),
        check('items_latitude_check', sql`${t.latitude} between -90 and 90`),
        check('items_longitude_check', sql`${t.longitude} between -180 and 180`),
    ],
);

export const passwordResetTokens = pgTable(
    'password_reset_tokens',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id')
            .notNull()
            .references(() => users.id, { onDelete: 'cascade' }),
        token: text('token').notNull().unique(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [index('password_reset_tokens_user_id_idx').on(t.userId)],
);

export const emailVerificationTokens = pgTable(
    'email_verification_tokens',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id')
            .notNull()
            .references(() => users.id, { onDelete: 'cascade' }),
        token: text('token').notNull().unique(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [index('email_verification_tokens_user_id_idx').on(t.userId)],
);
