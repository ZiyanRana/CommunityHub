import { before, after, beforeEach } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

Object.assign(process.env, {
    NODE_ENV: 'test',
    MONGODB_URI: 'mongodb://placeholder',
    JWT_SECRET: 'test-secret',
    GOOGLE_EMAIL: 'test@example.com',
    GOOGLE_APP_PASSWORD: 'x',
    IMAGE_KIT_KEY: 'private_test'
});

export const setup = async () => {
    const { default: app } = await import('../src/app.js');
    const { storage } = await import('../src/services/imageKit.service.js');
    const { outbox } = await import('../src/services/nodemailer.service.js');
    const ctx = { outbox, removed: [] };
    let replica,
        server,
        n = 0;

    storage.upload = async () => ({ url: `https://files.test/${++n}`, fileId: `file-${n}` });
    storage.remove = async (id) => id && ctx.removed.push(id);

    before(async () => {
        replica = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
        await mongoose.connect(replica.getUri());
        await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
        server = app.listen(0);
        ctx.base = `http://127.0.0.1:${server.address().port}/api/v1`;
    });
    beforeEach(async () => {
        await Promise.all(Object.values(mongoose.models).map((m) => m.deleteMany({})));
        outbox.length = 0;
        ctx.removed.length = 0;
    });
    after(async () => {
        server.close();
        await mongoose.disconnect();
        await replica.stop();
    });

    ctx.request = async (method, path, { body, form, token, cookie } = {}) => {
        const res = await fetch(ctx.base + path, {
            method,
            headers: {
                ...(body && { 'content-type': 'application/json' }),
                ...(token && { authorization: `Bearer ${token}` }),
                ...(cookie && { cookie })
            },
            body: form ?? (body && JSON.stringify(body))
        });
        return { status: res.status, body: await res.json(), cookie: res.headers.get('set-cookie')?.split(';')[0] };
    };

    ctx.createUser = async (name, extra = {}) => {
        const { default: User } = await import('../src/models/user.model.js');
        const { default: bcrypt } = await import('bcryptjs');
        return User.create({
            username: name,
            email: `${name}@test.com`,
            password: await bcrypt.hash('password123', 4),
            verified: true,
            ...extra
        });
    };

    ctx.login = async (name, password = 'password123') => {
        const res = await ctx.request('POST', '/auth/login', { body: { email: `${name}@test.com`, password } });
        return { ...res, token: res.body.accessToken };
    };

    ctx.lastCode = () => outbox.findLast((m) => /\b\d{6}\b/.test(m.text)).text.match(/\b\d{6}\b/)[0];
    ctx.waitForMail = async (count = 1) => {
        for (let i = 0; i < 100 && outbox.length < count; i++) await new Promise((r) => setTimeout(r, 20));
    };

    return ctx;
};

export const png = () =>
    new Blob(
        [
            Buffer.from(
                'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
                'base64'
            )
        ],
        { type: 'image/png' }
    );
