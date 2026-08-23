import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Seed Products (Orange Varieties)
  const products = [
    { name: 'ส้มสายน้ำผึ้ง', pricePerKg: 80.0, description: 'หวานอมเปรี้ยว รสชาติเข้มข้น ยอดนิยม' },
    { name: 'ส้มโชกุน', pricePerKg: 120.0, description: 'เปลือกล่อนง่าย รสหวานฉ่ำ เกรดพรีเมียม' },
    { name: 'ส้มฟรีมอนต์', pricePerKg: 95.0, description: 'ส้มนำเข้าสายพันธุ์ต่างประเทศ รสชาติกลมกล่อม' },
    { name: 'ส้มเขียวหวาน', pricePerKg: 60.0, description: 'ส้มไทยดั้งเดิม คัดสรรพิเศษ เหมาะทำน้ำส้มคั้น' }
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { name: product.name },
      update: {},
      create: product
    });
  }
  console.log('Products seeded.');

  // Seed Customers
  const customers = [
    {
      name: 'สมชาย รักสวนส้ม',
      phone: '081-234-5678',
      address: '123 ม.4 ต.แม่สิน อ.ศรีสัชนาลัย จ.สุโขทัย 64130',
      taxId: '1234567890123'
    },
    {
      name: 'บริษัท ส้มหวานเจี๊ยบ จำกัด',
      phone: '02-987-6543',
      address: '99/9 ถ.พหลโยธิน แขวงจตุจักร เขตจตุจักร กรุงเทพฯ 10900',
      taxId: '0105563000999'
    },
    {
      name: 'คุณวิภาวรรณ สดใส',
      phone: '099-888-7777',
      address: '456 ซ.สุขุมวิท 23 แขวงคลองเตยเหนือ เขตวัฒนา กรุงเทพฯ 10110'
    }
  ];

  for (const customer of customers) {
    const existing = await prisma.customer.findFirst({
      where: { name: customer.name }
    });
    if (!existing) {
      await prisma.customer.create({
        data: customer
      });
    }
  }
  console.log('Customers seeded.');

  // Seed Company Settings
  await prisma.companySettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      companyName: 'บิลส้ม (Bill-Som)',
      address: '456 หมู่ 2 ต.ดงคู่ อ.ศรีสัชนาลัย จ.สุโขทัย 64130',
      phone: '088-999-8888',
      taxId: '0994000165432',
      bookNo: '01',
      bankName: 'ธนาคารกสิกรไทย',
      bankAccountName: 'บิลส้ม โดย นายสมศักดิ์',
      bankAccountNumber: '123-4-56789-0',
      email: 'contact@bill-som.com'
    }
  });
  console.log('Company settings seeded.');

  console.log('Database seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
