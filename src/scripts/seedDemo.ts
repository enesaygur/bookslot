import { MemberRole } from "@prisma/client";
import { hash } from "bcryptjs";
import { env } from "../config/env";
import { prisma } from "../lib/prisma";

const SLUG = "demo-berber";
const PASSWORD = "Demo-2026-bookslot";

const OWNER = { email: "demo.sahip@example.com", name: "Ayşe Demir" };
const STAFF = { email: "demo.personel@example.com", name: "Mehmet Kaya" };

type Block = [day: number, start: string, end: string];

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const OWNER_HOURS: Block[] = [
  ...[1, 2, 3, 4, 5].flatMap((day): Block[] => [
    [day, "09:00", "12:00"],
    [day, "13:00", "18:00"],
  ]),
  [6, "10:00", "16:00"],
];

const STAFF_HOURS: Block[] = [2, 3, 4, 5, 6].map(
  (day): Block => [day, "10:00", "19:00"],
);

async function upsertUser(
  user: { email: string; name: string },
  passwordHash: string,
) {
  return prisma.user.upsert({
    where: { email: user.email },
    update: { name: user.name, passwordHash, emailVerifiedAt: new Date() },
    create: { ...user, passwordHash, emailVerifiedAt: new Date() },
  });
}

async function saveHours(memberId: string, blocks: Block[]) {
  await prisma.workingInterval.createMany({
    data: blocks.map(([dayOfWeek, start, end]) => ({
      memberId,
      dayOfWeek,
      startMinute: toMinutes(start),
      endMinute: toMinutes(end),
    })),
  });
}

async function main() {
  console.log(`Hedef veritabanı: ${new URL(env.DATABASE_URL).host}`);

  // Önce eski demo işletmeyi temizle (sırası önemli, aşağıda anlatıyorum).
  const existing = await prisma.business.findUnique({ where: { slug: SLUG } });
  if (existing) {
    await prisma.payment.deleteMany({
      where: { appointment: { businessId: existing.id } },
    });
    await prisma.appointment.deleteMany({ where: { businessId: existing.id } });
    await prisma.business.delete({ where: { id: existing.id } });
  }

  const passwordHash = await hash(PASSWORD, 12);
  const owner = await upsertUser(OWNER, passwordHash);
  const staff = await upsertUser(STAFF, passwordHash);

  const business = await prisma.business.create({
    data: { name: "Demo Berber", slug: SLUG },
  });

  const ownerMember = await prisma.member.create({
    data: { businessId: business.id, userId: owner.id, role: MemberRole.OWNER },
  });
  const staffMember = await prisma.member.create({
    data: { businessId: business.id, userId: staff.id, role: MemberRole.STAFF },
  });

  await prisma.service.createMany({
    data: [
      {
        name: "Saç Kesimi",
        description: "Yıkama ve şekillendirme dahil",
        durationMinutes: 30,
        priceCents: 30000,
        depositCents: 0,
      },
      {
        name: "Sakal Tıraşı",
        durationMinutes: 20,
        priceCents: 15000,
        depositCents: 0,
      },
      {
        name: "Saç + Sakal",
        durationMinutes: 45,
        priceCents: 40000,
        depositCents: 0,
      },
      {
        name: "Saç Boyama",
        description: "Ön ödemeli: 200 ₺ online alınır",
        durationMinutes: 90,
        priceCents: 90000,
        depositCents: 20000,
      },
    ].map((service) => ({ ...service, businessId: business.id })),
  });

  await saveHours(ownerMember.id, OWNER_HOURS);
  await saveHours(staffMember.id, STAFF_HOURS);

  await prisma.timeOff.create({
    data: {
      memberId: ownerMember.id,
      startDate: new Date("2026-12-31T00:00:00Z"),
      endDate: new Date("2027-01-01T00:00:00Z"),
      reason: "Yılbaşı tatili",
    },
  });

  console.log("\nDemo hazır.");
  console.log(`  Sahip:   ${OWNER.email}`);
  console.log(`  Personel: ${STAFF.email}`);
  console.log(`  Şifre:   ${PASSWORD}`);
  console.log(`  Sayfa:   /b/${SLUG}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
