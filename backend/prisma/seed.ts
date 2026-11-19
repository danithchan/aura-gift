import "dotenv/config";
import { PrismaClient } from "../src/generated/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const adapter = new PrismaPg({
  connectionString,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  const categories = [
    {
      name: "Birthday Gifts",
      description: "Gifts for birthday celebrations",
    },
    {
      name: "Anniversary Gifts",
      description: "Special gifts for anniversary celebrations",
    },
    {
      name: "Personalized Gifts",
      description: "Custom gifts made especially for someone special",
    },
    {
      name: "Holiday Gift",
      description: "Special gifts for holidays and celebrations",
    },
    {
      name: "Gifts for Her",
      description: "Thoughtful gift ideas for women",
    },
    {
      name: "Gifts for Him",
      description: "Thoughtful gift ideas for men",
    },
    {
      name: "Jewelry & Accessories",
      description: "Beautiful jewelry and stylish accessories",
    },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: {
        name: category.name,
      },
      update: {
        description: category.description,
      },
      create: {
        name: category.name,
        description: category.description,
      },
    });
  }

  console.log("✅ 7 categories are ready!");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
