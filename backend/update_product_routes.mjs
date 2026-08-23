import fs from 'fs';

const filePath = 'src/routes.ts';
let code = fs.readFileSync(filePath, 'utf8');

// Replace create product
code = code.replace(
  'const { name, pricePerKg, description } = req.body;\n    if (!name || pricePerKg === undefined) {\n      return res.status(400).json({ error: \'Name and price per kg are required\' });\n    }\n    const product = await prisma.product.create({\n      data: {\n        name,\n        pricePerKg: parseFloat(pricePerKg),\n        description\n      }\n    });',
  `const { name, pricePerKg, description, gradesConfig } = req.body;
    if (!name || pricePerKg === undefined) {
      return res.status(400).json({ error: 'Name and price per kg are required' });
    }
    const product = await prisma.product.create({
      data: {
        name,
        pricePerKg: parseFloat(pricePerKg),
        description,
        gradesConfig: typeof gradesConfig === 'object' ? JSON.stringify(gradesConfig) : gradesConfig || null
      }
    });`
);

// Replace update product
code = code.replace(
  'const { name, pricePerKg, description } = req.body;\n    const product = await prisma.product.update({\n      where: { id },\n      data: {\n        name,\n        pricePerKg: parseFloat(pricePerKg),\n        description\n      }\n    });',
  `const { name, pricePerKg, description, gradesConfig } = req.body;
    const product = await prisma.product.update({
      where: { id },
      data: {
        name,
        pricePerKg: parseFloat(pricePerKg),
        description,
        gradesConfig: typeof gradesConfig === 'object' ? JSON.stringify(gradesConfig) : gradesConfig || null
      }
    });`
);

fs.writeFileSync(filePath, code, 'utf8');
console.log('Product routes updated with gradesConfig!');
