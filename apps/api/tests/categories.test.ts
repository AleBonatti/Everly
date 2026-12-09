import { beforeEach, describe, expect, it } from 'vitest';
import { createTestApp } from './helpers/app.js';
import { resetDatabase } from './helpers/db.js';
import { registerAndLogin } from './helpers/auth.js';
import { createCategory } from './helpers/categories.js';

describe('categories', () => {
    beforeEach(async () => {
        await resetDatabase();
    });

    it('creates a category', async () => {
        const app = createTestApp();
        await app.ready();
        const { cookieHeader } = await registerAndLogin(app);

        const response = await app.inject({
            method: 'POST',
            url: '/categories',
            headers: { cookie: cookieHeader },
            payload: { name: 'Restaurants', color: '#ef4444' },
        });

        expect(response.statusCode).toBe(201);
        expect(response.json()).toMatchObject({ name: 'Restaurants', color: '#ef4444', icon: null, isDefault: false });

        await app.close();
    });

    it('rejects a duplicate category name, ignoring case', async () => {
        const app = createTestApp();
        await app.ready();
        const { cookieHeader } = await registerAndLogin(app);
        await createCategory(app, cookieHeader, { name: 'Restaurants' });
        const other = await createCategory(app, cookieHeader, { name: 'Museums' });

        const duplicate = await app.inject({
            method: 'POST',
            url: '/categories',
            headers: { cookie: cookieHeader },
            payload: { name: 'restaurants', color: '#3b82f6' },
        });
        expect(duplicate.statusCode).toBe(409);
        expect(duplicate.json()).toMatchObject({ message: 'A category with this name already exists' });

        const renameToDuplicate = await app.inject({
            method: 'PATCH',
            url: `/categories/${other.id}`,
            headers: { cookie: cookieHeader },
            payload: { name: 'RESTAURANTS' },
        });
        expect(renameToDuplicate.statusCode).toBe(409);

        await app.close();
    });

    it('rejects a color outside the fixed palette', async () => {
        const app = createTestApp();
        await app.ready();
        const { cookieHeader } = await registerAndLogin(app);

        const response = await app.inject({
            method: 'POST',
            url: '/categories',
            headers: { cookie: cookieHeader },
            payload: { name: 'Bad', color: '#000000' },
        });

        expect(response.statusCode).toBe(400);

        await app.close();
    });

    it('updates a category', async () => {
        const app = createTestApp();
        await app.ready();
        const { cookieHeader } = await registerAndLogin(app);
        const category = await createCategory(app, cookieHeader);

        const response = await app.inject({
            method: 'PATCH',
            url: `/categories/${category.id}`,
            headers: { cookie: cookieHeader },
            payload: { name: 'Renamed' },
        });

        expect(response.statusCode).toBe(200);
        expect(response.json().name).toBe('Renamed');

        await app.close();
    });

    it('sets, changes and clears a category icon', async () => {
        const app = createTestApp();
        await app.ready();
        const { cookieHeader } = await registerAndLogin(app);

        const created = await app.inject({
            method: 'POST',
            url: '/categories',
            headers: { cookie: cookieHeader },
            payload: { name: 'Gigs', color: '#a855f7', icon: 'music' },
        });
        expect(created.statusCode).toBe(201);
        expect(created.json().icon).toBe('music');
        const id = created.json().id;

        const changed = await app.inject({ method: 'PATCH', url: `/categories/${id}`, headers: { cookie: cookieHeader }, payload: { icon: 'star' } });
        expect(changed.json().icon).toBe('star');

        const cleared = await app.inject({ method: 'PATCH', url: `/categories/${id}`, headers: { cookie: cookieHeader }, payload: { icon: null } });
        expect(cleared.json().icon).toBeNull();

        const invalid = await app.inject({ method: 'PATCH', url: `/categories/${id}`, headers: { cookie: cookieHeader }, payload: { icon: 'rocket' } });
        expect(invalid.statusCode).toBe(400);

        await app.close();
    });

    it('gives the starter categories an icon', async () => {
        const app = createTestApp();
        await app.ready();
        const { cookieHeader } = await registerAndLogin(app);

        const response = await app.inject({ method: 'GET', url: '/categories', headers: { cookie: cookieHeader } });
        const icons = response.json().map((category: { icon: string | null }) => category.icon);
        expect(icons).toEqual(expect.arrayContaining(['food', 'travel', 'landscape']));

        await app.close();
    });

    it('deletes an empty category', async () => {
        const app = createTestApp();
        await app.ready();
        const { cookieHeader } = await registerAndLogin(app);
        const category = await createCategory(app, cookieHeader);

        const response = await app.inject({
            method: 'DELETE',
            url: `/categories/${category.id}`,
            headers: { cookie: cookieHeader },
        });

        expect(response.statusCode).toBe(200);

        await app.close();
    });

    it('blocks deleting a category that still has items', async () => {
        const app = createTestApp();
        await app.ready();
        const { cookieHeader } = await registerAndLogin(app);
        const category = await createCategory(app, cookieHeader);

        await app.inject({
            method: 'POST',
            url: '/items',
            headers: { cookie: cookieHeader },
            payload: { categoryId: category.id, title: 'Something worth doing' },
        });

        const response = await app.inject({
            method: 'DELETE',
            url: `/categories/${category.id}`,
            headers: { cookie: cookieHeader },
        });

        expect(response.statusCode).toBe(409);

        await app.close();
    });

    it("can't access another user's category", async () => {
        const app = createTestApp();
        await app.ready();
        const owner = await registerAndLogin(app, { email: 'owner@example.com' });
        const intruder = await registerAndLogin(app, { email: 'intruder@example.com' });
        const category = await createCategory(app, owner.cookieHeader);

        const response = await app.inject({
            method: 'DELETE',
            url: `/categories/${category.id}`,
            headers: { cookie: intruder.cookieHeader },
        });

        expect(response.statusCode).toBe(404);

        await app.close();
    });
});
