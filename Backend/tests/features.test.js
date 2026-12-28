import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup, png } from './helpers.js';

const t = await setup();
const load = async (name) => (await import(`../src/models/${name}.model.js`)).default;

const upload = (field, fields = {}, blob = png()) => {
    const form = new FormData();
    Object.entries(fields).forEach(([k, v]) => form.set(k, v));
    form.set(field, blob, 'a.png');
    return form;
};

test('post create, edit, delete with file cleanup', async () => {
    await t.createUser('alice');
    const { token } = await t.login('alice');
    const created = await t.request('POST', '/posts', {
        token,
        form: upload('post', { title: 'Hi', tags: 'One', caption: 'c' })
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.post.creator.username, 'alice');
    const { id } = created.body.post;

    const edited = await t.request('PATCH', `/posts/${id}`, { token, body: { caption: '' } });
    assert.equal(edited.body.post.caption, '');
    assert.equal(edited.body.post.title, 'Hi');
    assert.deepEqual(edited.body.post.tags, ['one']);

    await t.request('PATCH', `/posts/${id}`, { token, form: upload('post') });
    await t.request('POST', `/likes/${id}`, { token });
    await t.request('DELETE', `/posts/${id}`, { token });
    assert.equal(t.removed.length, 2);
    assert.equal(await (await load('like')).countDocuments(), 0);

    const fake = new Blob(['<svg onload=alert(1)>'], { type: 'image/png' });
    assert.equal((await t.request('POST', '/posts', { token, form: upload('post', {}, fake) })).status, 400);
});

test('profile photo, username and verified email change', async () => {
    const User = await load('user');
    const user = await t.createUser('alice');
    const { token } = await t.login('alice');

    assert.equal((await t.request('PATCH', '/account/update', { token, form: upload('profilePhoto') })).status, 200);
    await t.request('PATCH', '/account/update', { token, form: upload('profilePhoto') });
    assert.equal(t.removed.length, 1);
    assert.ok((await User.findById(user.id)).profilePhotoId);

    assert.equal((await t.request('PATCH', '/account/update', { token, body: { mail: 'new@test.com' } })).status, 403);
    await t.request('PATCH', '/account/update', { token, body: { mail: 'new@test.com', password: 'password123' } });
    assert.equal((await User.findById(user.id)).email, 'alice@test.com');
    assert.equal(
        (await t.request('POST', '/account/verify-email', { token, body: { otp: t.lastCode() } })).status,
        200
    );
    assert.equal((await User.findById(user.id)).email, 'new@test.com');
});

test('follows, likes and comments keep correct counts', async () => {
    const [User, Post, Like] = [await load('user'), await load('post'), await load('like')];
    const a = await t.createUser('alice');
    const b = await t.createUser('bobby');
    const mine = await Post.create({ creator: a.id, fileUrl: 'u' });
    const other = await Post.create({ creator: b.id, fileUrl: 'u' });
    const { token } = await t.login('alice');

    assert.equal((await t.request('POST', `/follow/${a.id}`, { token })).status, 400);
    await Promise.all(Array.from({ length: 5 }, () => t.request('POST', `/follow/${b.id}`, { token })));
    assert.equal((await User.findById(b.id)).followersCount, 1);

    await Promise.all(Array.from({ length: 8 }, () => t.request('POST', `/likes/${other.id}`, { token })));
    assert.equal(await Like.countDocuments(), 1);
    assert.equal((await Post.findById(other.id)).likeCount, 1);
    assert.equal((await t.request('POST', '/likes/000000000000000000000000', { token })).status, 404);

    const { comment } = (await t.request('POST', `/comments/${mine.id}`, { token, body: { comment: 'hi' } })).body;
    assert.equal((await t.request('DELETE', `/comments/${other.id}/${comment._id}`, { token })).status, 404);
    await t.request('POST', `/comments/${other.id}`, { token, body: { comment: 'yo' } });

    assert.equal((await t.request('DELETE', '/account/delete', { token })).status, 200);
    const [bob, post] = [await User.findById(b.id), await Post.findById(other.id)];
    assert.deepEqual([bob.followersCount, post.likeCount, post.commentCount], [0, 0, 0]);
    assert.equal(await Post.countDocuments(), 1);
});

test('bad input gets clean responses', async () => {
    const user = await t.createUser('alice');
    const Post = await load('post');
    await Post.insertMany(Array.from({ length: 35 }, () => ({ creator: user.id, fileUrl: 'u' })));
    const { token } = await t.login('alice');

    assert.equal((await t.request('POST', '/auth/login')).status, 400);
    assert.equal((await t.request('GET', '/nope', { token })).status, 404);
    for (const [query, expected] of [
        ['limit=0', 10],
        ['limit=abc', 10],
        ['limit=999', 30],
        ['page=abc', 10]
    ]) {
        assert.equal((await t.request('GET', `/posts?${query}`, { token })).body.posts.length, expected, query);
    }
    const found = await t.request('GET', '/search/accounts?query=test.com', { token });
    assert.equal(found.body.users.length, 0);
});
