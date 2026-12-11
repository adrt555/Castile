const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  try {
    const projects = await prisma.project.findMany({
      include: {
        client: true,
        areas: {
          include: { items: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    console.log(`Found ${projects.length} projects in the database.\n`);
    
    projects.forEach((proj, idx) => {
      console.log(`Project #${idx + 1}:`);
      console.log(`- ID: ${proj.id}`);
      console.log(`- Name: ${proj.name}`);
      console.log(`- Project Number: PRJ-${proj.projectNumber}`);
      console.log(`- Client: ${proj.client?.name || 'Unknown'}`);
      console.log(`- Address: ${proj.address}`);
      console.log(`- Status: ${proj.status}`);
      console.log(`- Total: $${proj.total}`);
      console.log(`- Areas Count: ${proj.areas.length}`);
      proj.areas.forEach((area, aIdx) => {
        console.log(`  Area #${aIdx + 1}: ${area.name} (${area.phase})`);
        console.log(`    Items Count: ${area.items.length}`);
        area.items.forEach((item, iIdx) => {
          console.log(`      Item #${iIdx + 1}: ${item.code} | ${item.description} | ${item.quantity} ${item.unit} @ $${item.unitPrice} = $${item.totalPrice}`);
        });
      });
      console.log("--------------------------------------------------\n");
    });
  } catch (err) {
    console.error("Database query failed:", err.message);
  } finally {
    await prisma.$disconnect();
  }
}

run();
