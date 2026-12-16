import bcrypt from "bcryptjs";
import prisma from "../src/lib/prisma";

async function main() {
  const hashedPassword = await bcrypt.hash(
    process.env.ADMIN_PASSWORD || "Admin@1234",
    10,
  );

  const admin = await prisma.user.upsert({
    where: { email: "admin@safarnama.com" },
    update: {},
    create: {
      name: "Safarnama Admin",
      email: "admin@safarnama.com",
      phone: "9800000011",
      password: hashedPassword,
      role: "ADMIN",
    },
  });
  console.log("Seeded admin:", admin.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
