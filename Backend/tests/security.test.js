import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './helpers.js';

const t = await setup();

test('operator injection is rejected', async () => {
    await t.createUser('victim');
    for (const email of [{ $ne: null }, { $in: ['victim@test.com'] }]) {
        for (const path of ['/auth/forgot-password', '/auth/reset-password', '/auth/login']) {
            const res = await t.request('POST', path, {
                body: { email, otp: '111111', newPassword: 'password999', password: 'x' }
            });
            assert.equal(res.status, 400, path);
        }
    }
});

test('token types are separate, rotation detects reuse, logout is immediate', async () => {
    const user = await t.createUser('alice');
    const first = await t.login('alice');
    const refreshAsAccess = await t.request('GET', `/account/${user.id}`, { token: first.cookie.split('=')[1] });
    assert.equal(refreshAsAccess.status, 401);

    const rotated = await t.request('GET', '/auth/refresh-token', { cookie: first.cookie });
    assert.equal(rotated.status, 200);
    assert.equal((await t.request('GET', '/auth/refresh-token', { cookie: first.cookie })).status, 401);
    assert.equal((await t.request('GET', '/auth/refresh-token', { cookie: rotated.cookie })).status, 401);

    const second = await t.login('alice');
    await t.request('POST', '/auth/logout', { token: second.token });
    assert.equal((await t.request('GET', `/account/${user.id}`, { token: second.token })).status, 401);
});

test('private and deactivated content stays hidden', async () => {
    const { default: Post } = await import('../src/models/post.model.js');
    const owner = await t.createUser('owner', { isPrivate: true });
    await t.createUser('stranger');
    const post = await Post.create({
        creator: owner.id,
        fileUrl: 'u',
        caption: 'secretword',
        tags: ['hidden'],
        location: 'paris'
    });
    const { token } = await t.login('stranger');

    for (const path of [
        '/posts',
        '/search/posts?query=secretword',
        '/search/posts/tags?query=hidden',
        '/search/posts/location?query=paris'
    ]) {
        assert.equal((await t.request('GET', path, { token })).body.posts.length, 0, path);
    }
    for (const path of [
        `/posts/${post.id}`,
        `/posts/user/${owner.id}`,
        `/comments/${post.id}`,
        `/follow/followers/${owner.id}`
    ]) {
        assert.equal((await t.request('GET', path, { token })).status, 403, path);
    }
    assert.equal((await t.request('POST', `/likes/${post.id}`, { token })).status, 403);

    await t.request('POST', `/follow/${owner.id}`, { token });
    const ownerSession = await t.login('owner');
    const stranger = (await t.request('GET', '/follow/requests', { token: ownerSession.token })).body.followRequests[0]
        .follower;
    await t.request('PATCH', `/follow/accept/${stranger._id}`, { token: ownerSession.token });
    assert.equal((await t.request('GET', '/posts', { token })).body.posts.length, 1);

    await t.request('POST', '/account/deactivate', { token: ownerSession.token });
    assert.equal((await t.request('GET', '/posts', { token })).body.posts.length, 0);
});

test('OTP allows only five guesses', async () => {
    await t.createUser('bob');
    await t.request('POST', '/auth/forgot-password', { body: { email: 'bob@test.com' } });
    await t.waitForMail();
    const code = t.lastCode();
    const wrong = code === '100000' ? '100001' : '100000';

    for (let i = 0; i < 5; i++)
        await t.request('POST', '/auth/reset-password', {
            body: { email: 'bob@test.com', otp: wrong, newPassword: 'newpassword1' }
        });
    const res = await t.request('POST', '/auth/reset-password', {
        body: { email: 'bob@test.com', otp: code, newPassword: 'newpassword1' }
    });
    assert.equal(res.status, 400);
});

test('login is rate limited', async () => {
    process.env.TEST_RATE_LIMIT = '1';
    const statuses = [];
    for (let i = 0; i < 12; i++) statuses.push((await t.login('nobody', 'wrong')).status);
    delete process.env.TEST_RATE_LIMIT;
    assert.ok(statuses.includes(429));
});

test('register, verify, reset password', async () => {
    const form = new FormData();
    Object.entries({ username: 'Carol', email: 'Carol@Test.com', password: 'password123', isPrivate: 'false' }).forEach(
        ([k, v]) => form.set(k, v)
    );
    assert.equal((await t.request('POST', '/auth/register', { form })).status, 201);
    await t.request('POST', '/otp/verify', { body: { email: 'CAROL@test.com', otp: t.lastCode() } });
    const session = await t.login('carol');
    assert.equal(session.status, 200);
    assert.equal(
        (await t.request('POST', '/auth/register', { body: { username: 'dave', email: 'd@test.com', password: 'a' } }))
            .status,
        400
    );

    const { default: OTP } = await import('../src/models/otp.model.js');
    await OTP.deleteMany({});
    t.outbox.length = 0;
    await t.request('POST', '/auth/forgot-password', { body: { email: 'carol@test.com' } });
    await t.waitForMail();
    const code = t.lastCode();
    const reset = (newPassword) =>
        t.request('POST', '/auth/reset-password', { body: { email: 'carol@test.com', otp: code, newPassword } });
    assert.match((await reset('password123')).body.message, /same/);
    assert.equal((await reset('brandnewpass')).status, 200);
    assert.equal((await t.request('GET', '/auth/refresh-token', { cookie: session.cookie })).status, 401);
});
