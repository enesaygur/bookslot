import request from "supertest";
import app from "../app";
import { prisma } from "../lib/prisma";
import { signAccessToken } from "../lib/jwt";
import { sendEmail } from "../lib/mailer";
import { resetDb, createBusinessFixture } from "../test/helpers";

jest.mock("../lib/mailer", () => ({
  sendEmail: jest.fn().mockResolvedValue(undefined),
}));

const sendEmailMock = sendEmail as jest.Mock;

const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

async function createUser(email: string) {
  const user = await prisma.user.create({
    data: {
      name: email.split("@")[0],
      email,
      passwordHash: "x",
      emailVerifiedAt: new Date(),
    },
  });
  return { user, token: signAccessToken(user.id) };
}

const inviteToken = (): string => {
  const email = sendEmailMock.mock.calls.at(-1)?.[0];
  const match = /accept-invite\?token=([a-f0-9]{64})/.exec(email?.text ?? "");
  if (!match) throw new Error("no invite link found");
  return match[1];
};

describe("staff invitations", () => {
  beforeEach(async () => {
    await resetDb();
    sendEmailMock.mockClear();
  });
  afterAll(() => prisma.$disconnect());

  it("binds the token to the invited email and lets it be used once", async () => {
    const f = await createBusinessFixture();
    const invitee = await createUser("mehmet@test.com");
    const stranger = await createUser("stranger@test.com");

    const sent = await request(app)
      .post(`/businesses/${f.business.id}/invites`)
      .set(bearer(f.token))
      .send({ email: "Mehmet@Test.com" });
    expect(sent.status).toBe(201);
    expect(sent.body.invite.email).toBe("mehmet@test.com");
    expect(JSON.stringify(sent.body)).not.toContain("token");

    const token = inviteToken();
    expect(sendEmailMock.mock.calls.at(-1)?.[0].to).toBe("mehmet@test.com");

    const stored = await prisma.invite.findFirstOrThrow();
    expect(stored.tokenHash).not.toBe(token);

    const accept = (userToken: string) =>
      request(app).post("/invites/accept").set(bearer(userToken)).send({ token });

    const wrongUser = await accept(stranger.token);
    expect(wrongUser.status).toBe(400);
    expect(wrongUser.body.error.code).toBe("INVALID_INVITE");
    expect((await prisma.invite.findFirstOrThrow()).acceptedAt).toBeNull();

    const ok = await accept(invitee.token);
    expect(ok.status).toBe(200);
    expect(ok.body.membership.role).toBe("STAFF");
    expect(
      await prisma.member.count({
        where: { businessId: f.business.id, userId: invitee.user.id, role: "STAFF" },
      }),
    ).toBe(1);

    expect((await accept(invitee.token)).status).toBe(400);
  });

  it("replaces a pending invite when re-inviting and refuses existing members", async () => {
    const f = await createBusinessFixture();
    const invitee = await createUser("mehmet@test.com");

    const send = (email: string) =>
      request(app)
        .post(`/businesses/${f.business.id}/invites`)
        .set(bearer(f.token))
        .send({ email });

    await send("mehmet@test.com");
    const oldToken = inviteToken();
    await send("mehmet@test.com");
    const newToken = inviteToken();

    expect(newToken).not.toBe(oldToken);
    expect(await prisma.invite.count()).toBe(1);

    const accept = (token: string) =>
      request(app).post("/invites/accept").set(bearer(invitee.token)).send({ token });

    expect((await accept(oldToken)).status).toBe(400);
    expect((await accept(newToken)).status).toBe(200);

    const alreadyMember = await send("mehmet@test.com");
    expect(alreadyMember.status).toBe(409);
    expect(alreadyMember.body.error.code).toBe("ALREADY_MEMBER");

    const ownerEmail = await send("owner@test.com");
    expect(ownerEmail.status).toBe(409);
  });

  it("rejects expired invites, invalid emails and anonymous accepts", async () => {
    const f = await createBusinessFixture();
    const invitee = await createUser("mehmet@test.com");

    await request(app)
      .post(`/businesses/${f.business.id}/invites`)
      .set(bearer(f.token))
      .send({ email: "mehmet@test.com" });
    const token = inviteToken();

    await prisma.invite.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });

    const expired = await request(app)
      .post("/invites/accept")
      .set(bearer(invitee.token))
      .send({ token });
    expect(expired.status).toBe(400);
    expect(expired.body.error.code).toBe("INVALID_INVITE");
    expect(await prisma.member.count({ where: { userId: invitee.user.id } })).toBe(0);

    const invalid = await request(app)
      .post(`/businesses/${f.business.id}/invites`)
      .set(bearer(f.token))
      .send({ email: "not-an-email" });
    expect(invalid.status).toBe(400);

    const anonymous = await request(app).post("/invites/accept").send({ token });
    expect(anonymous.status).toBe(401);
  });
});