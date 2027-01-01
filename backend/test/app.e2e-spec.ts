import { Test } from '@nestjs/testing';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { CONFIG, readConfig } from '../src/config.js';
import { Database } from '../src/database.js';
import { setup } from '../src/setup.js';

const PASSWORD = 'test password';
const WEBP = Buffer.concat([
  Buffer.from('RIFF\0\0\0\0WEBPVP8 '),
  Buffer.alloc(40),
]);
const MISSING = '00000000-0000-4000-8000-000000000000';
const ada = {
  fullName: '  Ada <b>Obi</b> ',
  phone: '0803 123 4567',
  email: 'ada@example.com',
  invitedBy: 'Oluwaferanmi',
  relationship: 'Friend',
  message: '',
};

describe('API', () => {
  let app: NestExpressApplication;
  let cookie: string;
  const sent = vi.fn<typeof fetch>();
  const api = () => request(app.getHttpServer());
  const admin = (
    method: 'get' | 'post' | 'put' | 'patch' | 'delete',
    path: string,
  ) => api()[method](`/api/admin/${path}`).set('Cookie', cookie);
  const guests = async () =>
    (await admin('get', 'guests').expect(200)).body.guests;
  const register = (changes = {}) =>
    api()
      .post('/api/registrations')
      .send({ ...ada, ...changes });

  beforeAll(async () => {
    const env = {
      ADMIN_PASSWORD: PASSWORD,
      RESEND_API_KEY: 'key',
      MAIL_FROM: 'Us <us@example.com>',
      DATA_DIR: 'memory',
      DATABASE_URL: process.env.TEST_DATABASE_URL,
    };
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(CONFIG)
      .useValue(readConfig(env))
      .compile();
    app = setup(module.createNestApplication<NestExpressApplication>());
    await app.init();
    vi.stubGlobal('fetch', sent);
    const login = await api()
      .post('/api/admin/login')
      .send({ password: PASSWORD })
      .expect(204);
    expect(login.headers['set-cookie'][0]).toMatch(/HttpOnly; SameSite=Strict/);
    cookie = login.headers['set-cookie'][0].split(';')[0];
  }, 60_000);

  beforeEach(async () => {
    await app.get(Database).query('DELETE FROM guests');
    sent.mockReset().mockResolvedValue(new Response('{"id":"1"}'));
  });

  afterAll(async () => {
    vi.unstubAllGlobals();
    await app?.close();
  });

  it('starts with the first story and photos, and reports its health', async () => {
    await api().get('/api/health').expect(200, { ok: true });
    const { body } = await api().get('/api/site').expect(200);
    expect(body.story.reference).toBe('Colossians 2:7 (KJV)');
    expect(body.photos).toHaveLength(18);
    expect(body.photos[0]).toMatchObject({
      src: '/photos/traditional.webp',
      width: 1100,
    });
  });

  it('keeps every admin address shut without a valid login', async () => {
    const [expires, signature] = cookie.split('=')[1].split('.');
    const forged = [
      undefined,
      'rooted_admin=',
      `rooted_admin=${Number(expires) + 1}.${signature}`,
      `rooted_admin=${expires}.x`,
    ];
    for (const value of forged) {
      await api()
        .get('/api/admin/guests')
        .set('Cookie', value ?? '')
        .expect(401);
    }
    const addresses = [
      ['patch', `guests/${MISSING}`],
      ['post', `guests/${MISSING}/invitation`],
      ['post', 'check-in'],
      ['put', 'story'],
      ['post', 'photos'],
      ['patch', `photos/${MISSING}`],
      ['post', `photos/${MISSING}/move`],
      ['delete', `photos/${MISSING}`],
    ] as const;
    for (const [method, path] of addresses)
      await api()[method](`/api/admin/${path}`).expect(401);
  });

  it('limits password guesses from one visitor', async () => {
    const guess = () =>
      api()
        .post('/api/admin/login')
        .set('X-Forwarded-For', '9.9.9.9')
        .send({ password: 'wrong' });
    for (let i = 0; i < 10; i++) await guess().expect(401);
    await guess().expect(429);
    await api()
      .post('/api/admin/login')
      .set('X-Forwarded-For', '8.8.8.8')
      .send({ password: PASSWORD })
      .expect(204);
  });

  it('registers a guest without revealing anything, once per email', async () => {
    await register().expect(201, { registered: true });
    await register({
      fullName: 'Someone Else',
      phone: '0805 765 4321',
      email: ' ADA@Example.com ',
    }).expect(409);
    expect(await guests()).toEqual([
      expect.objectContaining({
        fullName: 'Ada <b>Obi</b>',
        status: 'pending',
        code: null,
        invitationSentAt: null,
      }),
    ]);
  });

  it('lets one phone register several guests, each with their own email', async () => {
    await register().expect(201);
    await register({ fullName: 'Ben Obi', email: 'ben@example.com' }).expect(
      201,
    );
    expect(await guests()).toHaveLength(2);
  });

  it.each([
    { fullName: 'A' },
    { email: '' },
    { email: undefined },
    { phone: '12345' },
    { phone: '0803 123 4567 call me' },
    { email: 'ada@' },
    { invitedBy: ' ' },
    { relationship: '' },
    { message: 'x'.repeat(501) },
    { message: null },
    { fullName: { a: 1 } },
  ])('refuses a registration with %j', async (change) => {
    await register(change).expect(400);
    expect(await guests()).toHaveLength(0);
  });

  it('ignores extra fields, so nobody can approve themselves', async () => {
    await register({
      status: 'approved',
      code: 'REL27-AAAAAA',
    }).expect(201);
    expect((await guests())[0]).toMatchObject({
      status: 'pending',
      code: null,
    });
  });

  it('lets an admin add a guest, by the same rules', async () => {
    await api().post('/api/admin/guests').send(ada).expect(401);
    const { body } = await admin('post', 'guests').send(ada).expect(201);
    expect(body).toMatchObject({ status: 'pending', code: null });
    expect(await guests()).toEqual([body]);
    await admin('post', 'guests').send(ada).expect(409);
    await admin('post', 'guests')
      .send({ ...ada, email: '' })
      .expect(400);
  });

  it('gives a code on approval and keeps the same one afterwards', async () => {
    await register();
    const [{ id }] = await guests();
    const change = (status: string) =>
      admin('patch', `guests/${id}`).send({ status });
    const { code } = (await change('approved').expect(200)).body;
    expect(code).toMatch(/^REL27-[A-HJKMNP-Z2-9]{6}$/);
    expect((await change('declined').expect(200)).body.code).toBe(code);
    expect((await change('approved').expect(200)).body.code).toBe(code);
    await change('vip').expect(400);
    await admin('patch', `guests/${MISSING}`)
      .send({ status: 'approved' })
      .expect(404);
    await admin('patch', 'guests/1').send({ status: 'approved' }).expect(400);
  });

  it('emails the card only to approved guests with an address', async () => {
    await register();
    const [{ id }] = await guests();
    const send = (image = WEBP) =>
      admin('post', `guests/${id}/invitation`).attach(
        'image',
        image,
        'card.webp',
      );
    await send().expect(400);
    const { code } = (
      await admin('patch', `guests/${id}`).send({ status: 'approved' })
    ).body;
    await send(Buffer.from('<script>')).expect(400);
    expect(sent).not.toHaveBeenCalled();

    expect((await send().expect(200)).body.invitationSentAt).toEqual(
      expect.any(String),
    );
    const [url, options] = sent.mock.calls[0];
    const mail = JSON.parse(options!.body as string);
    expect(url).toBe('https://api.resend.com/emails');
    expect(mail).toMatchObject({
      from: 'Us <us@example.com>',
      to: ['ada@example.com'],
    });
    expect(mail.html).toContain(code);
    expect(mail.html).not.toContain('<b>Obi');
    expect(
      Buffer.from(mail.attachments[0].content, 'base64').equals(WEBP),
    ).toBe(true);
  });

  it("doesn't mark an invitation as sent when the email fails", async () => {
    await register();
    const [{ id }] = await guests();
    await admin('patch', `guests/${id}`).send({ status: 'approved' });
    sent.mockResolvedValue(new Response('no', { status: 403 }));
    await admin('post', `guests/${id}/invitation`)
      .attach('image', WEBP, 'card.webp')
      .expect(502);
    expect((await guests())[0].invitationSentAt).toBeNull();
  });

  it('admits each approved code once, even at two doors together', async () => {
    await register();
    const [{ id }] = await guests();
    const { code } = (
      await admin('patch', `guests/${id}`).send({ status: 'approved' })
    ).body;
    const enter = async (value: string) =>
      (await admin('post', 'check-in').send({ code: value }).expect(200)).body
        .result;
    const short = code.slice(6).toLowerCase();
    const results = await Promise.all([
      enter(code),
      enter(` ${short} `),
      enter(code),
    ]);
    expect(results.filter((result) => result === 'admitted')).toHaveLength(1);
    expect(results.filter((result) => result === 'already-used')).toHaveLength(
      2,
    );
    expect(await enter('REL27-NOPE22')).toBe('not-valid');
    await admin('patch', `guests/${id}`)
      .send({ status: 'declined' })
      .expect(409);
  });

  it('refuses the code of a guest who was declined later', async () => {
    await register();
    const [{ id }] = await guests();
    const { code } = (
      await admin('patch', `guests/${id}`).send({ status: 'approved' })
    ).body;
    await admin('patch', `guests/${id}`).send({ status: 'declined' });
    expect((await admin('post', 'check-in').send({ code })).body).toEqual({
      result: 'not-valid',
    });
  });

  it('saves the story', async () => {
    await admin('put', 'story').send({ text: ' ', reference: '' }).expect(400);
    await admin('put', 'story')
      .send({ text: 'How we met\n\nAt church.', reference: '' })
      .expect(200);
    expect((await api().get('/api/site')).body.story).toEqual({
      text: 'How we met\n\nAt church.',
      reference: '',
    });
  });

  it('adds, describes, moves and removes photos', async () => {
    const add = (image: Buffer) =>
      admin('post', 'photos')
        .field({ alt: 'Us', width: '600', height: '900' })
        .attach('image', image, 'a.webp');
    await add(Buffer.from('<svg onload="alert(1)">')).expect(400);
    const added = (await add(WEBP).expect(201)).body;
    const photo = added.at(-1);
    expect(added).toHaveLength(19);
    expect(photo).toMatchObject({ alt: 'Us', width: 600, height: 900 });
    await api().get(photo.src).expect(200).expect('Content-Type', 'image/webp');

    expect(
      (
        await admin('patch', `photos/${photo.id}`)
          .send({ alt: 'Dancing' })
          .expect(200)
      ).body.at(-1).alt,
    ).toBe('Dancing');
    const ids = (
      await admin('post', `photos/${photo.id}/move`)
        .send({ by: -1 })
        .expect(200)
    ).body.map((p: { id: string }) => p.id);
    expect(ids.indexOf(photo.id)).toBe(17);
    await admin('post', `photos/${ids[0]}/move`).send({ by: -1 }).expect(200);
    await admin('post', `photos/${ids[0]}/move`).send({ by: 5 }).expect(400);

    expect(
      (await admin('delete', `photos/${photo.id}`).expect(200)).body,
    ).toHaveLength(18);
    await api().get(photo.src).expect(404);
    await admin('delete', `photos/${photo.id}`).expect(404);
  });
});
