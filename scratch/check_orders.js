const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const orders = await prisma.order.findMany({
    take: 5,
    select: {
      id: true,
      orderNumber: true,
      total: true,
      status: true,
      client: { select: { name: true } }
    },
    orderBy: { createdAt: 'desc' }
  });
  console.log("Recent Orders:", JSON.stringify(orders, null, 2));

  const projects = await prisma.project.findMany({
    take: 5,
    select: {
      id: true,
      projectNumber: true,
      name: true,
      total: true,
      status: true,
      client: { select: { name: true } }
    },
    orderBy: { createdAt: 'desc' }
  });
  console.log("Recent Projects:", JSON.stringify(projects, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
