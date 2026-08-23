import { Router } from 'express';
import { prisma } from './index';

const router = Router();

// ==========================================
// CUSTOMER ROUTES
// ==========================================

// Get all customers
router.get('/customers', async (req, res, next) => {
  try {
    const customers = await prisma.customer.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(customers);
  } catch (error) {
    next(error);
  }
});

// Create customer
router.post('/customers', async (req, res, next) => {
  try {
    const { name, phone, address, taxId } = req.body;
    if (!name || !phone || !address) {
      return res.status(400).json({ error: 'Name, phone, and address are required' });
    }
    const customer = await prisma.customer.create({
      data: { name, phone, address, taxId }
    });
    res.status(201).json(customer);
  } catch (error) {
    next(error);
  }
});

// Update customer
router.put('/customers/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { name, phone, address, taxId } = req.body;
    const customer = await prisma.customer.update({
      where: { id },
      data: { name, phone, address, taxId }
    });
    res.json(customer);
  } catch (error) {
    next(error);
  }
});

// Delete customer
router.delete('/customers/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    
    // Check if customer has invoices
    const invoiceCount = await prisma.invoice.count({
      where: { customerId: id }
    });
    if (invoiceCount > 0) {
      return res.status(400).json({ error: 'Cannot delete customer with existing invoices' });
    }
    
    await prisma.customer.delete({
      where: { id }
    });
    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// ==========================================
// PRODUCT (ORANGE) ROUTES
// ==========================================

// Get all products
router.get('/products', async (req, res, next) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { name: 'asc' }
    });
    res.json(products);
  } catch (error) {
    next(error);
  }
});

// Create product
router.post('/products', async (req, res, next) => {
  try {
    const { name, pricePerKg, description } = req.body;
    if (!name || pricePerKg === undefined) {
      return res.status(400).json({ error: 'Name and price per kg are required' });
    }
    const product = await prisma.product.create({
      data: { name, pricePerKg: parseFloat(pricePerKg), description }
    });
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
});

// Update product
router.put('/products/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { name, pricePerKg, description } = req.body;
    const product = await prisma.product.update({
      where: { id },
      data: { 
        name, 
        pricePerKg: pricePerKg !== undefined ? parseFloat(pricePerKg) : undefined, 
        description 
      }
    });
    res.json(product);
  } catch (error) {
    next(error);
  }
});

// Delete product
router.delete('/products/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    await prisma.product.delete({
      where: { id }
    });
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// ==========================================
// INVOICE ROUTES
// ==========================================

// Get all invoices
router.get('/invoices', async (req, res, next) => {
  try {
    const invoices = await prisma.invoice.findMany({
      include: {
        customer: true,
        items: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(invoices);
  } catch (error) {
    next(error);
  }
});

// Get invoice by ID
router.get('/invoices/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        customer: true,
        items: true
      }
    });
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    res.json(invoice);
  } catch (error) {
    next(error);
  }
});

// Helper: Generate Invoice No (INV-YYYYMMDD-XXXX)
async function generateInvoiceNo() {
  const today = new Date();
  const dateStr = today.getFullYear().toString() +
    (today.getMonth() + 1).toString().padStart(2, '0') +
    today.getDate().toString().padStart(2, '0');
  
  const startOfDay = new Date(today.setHours(0, 0, 0, 0));
  const endOfDay = new Date(today.setHours(23, 59, 59, 999));
  
  const count = await prisma.invoice.count({
    where: {
      createdAt: {
        gte: startOfDay,
        lte: endOfDay
      }
    }
  });
  
  const sequence = (count + 1).toString().padStart(4, '0');
  return `INV-${dateStr}-${sequence}`;
}

// Create Invoice
router.post('/invoices', async (req, res, next) => {
  try {
    const { 
      customerId, 
      items, 
      vatRate, 
      discount,
      invoiceDate,
      status,
      remarks,
      waxBaskets,
      waxRate,
      waxAmount,
      paperRate,
      paperAmount,
      transportFee,
      waxTotal
    } = req.body;
    
    if (!customerId || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'CustomerId and items are required' });
    }

    // Verify customer exists
    const customer = await prisma.customer.findUnique({ where: { id: parseInt(customerId) } });
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    // Calculate items total
    let itemsTotal = 0;
    const formattedItems = [];

    for (const item of items) {
      const { productId, productName, pricePerKg, weightKg, baskets, remainderKg } = item;
      if (!productName || pricePerKg === undefined || weightKg === undefined) {
        return res.status(400).json({ error: 'productName, pricePerKg, and weightKg are required for each item' });
      }
      
      const itemAmount = parseFloat((parseFloat(pricePerKg) * parseFloat(weightKg)).toFixed(2));
      itemsTotal += itemAmount;

      formattedItems.push({
        productId: productId ? parseInt(productId) : null,
        productName,
        baskets: baskets !== undefined ? parseFloat(baskets) : 0,
        remainderKg: remainderKg !== undefined ? parseFloat(remainderKg) : 0,
        pricePerKg: parseFloat(pricePerKg),
        weightKg: parseFloat(weightKg),
        amount: itemAmount
      });
    }

    const finalWaxBaskets = waxBaskets !== undefined ? parseFloat(waxBaskets) : 0;
    const finalWaxRate = waxRate !== undefined ? parseFloat(waxRate) : 0;
    const finalWaxAmount = waxAmount !== undefined ? parseFloat(waxAmount) : parseFloat((finalWaxBaskets * finalWaxRate).toFixed(2));
    const finalPaperRate = paperRate !== undefined ? parseFloat(paperRate) : 0;
    const finalPaperAmount = paperAmount !== undefined ? parseFloat(paperAmount) : parseFloat((finalWaxBaskets * finalPaperRate).toFixed(2));
    const finalTransportFee = transportFee !== undefined ? parseFloat(transportFee) : 0;
    const finalWaxTotal = waxTotal !== undefined ? parseFloat(waxTotal) : parseFloat((finalWaxAmount + finalPaperAmount + finalTransportFee).toFixed(2));

    const calculatedSubTotal = parseFloat((itemsTotal + finalWaxTotal).toFixed(2));
    const finalVatRate = vatRate !== undefined ? parseFloat(vatRate) : 7.0;
    const finalDiscount = discount !== undefined ? parseFloat(discount) : 0.0;
    
    const afterDiscount = Math.max(0, calculatedSubTotal - finalDiscount);
    const vatAmount = parseFloat((afterDiscount * (finalVatRate / 100)).toFixed(2));
    const grandTotal = parseFloat((afterDiscount + vatAmount).toFixed(2));
    
    const invoiceNo = await generateInvoiceNo();

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNo,
        customerId: parseInt(customerId),
        invoiceDate: invoiceDate ? new Date(invoiceDate) : new Date(),
        status: status || 'PENDING',
        subTotal: calculatedSubTotal,
        vatRate: finalVatRate,
        vatAmount,
        discount: finalDiscount,
        waxBaskets: finalWaxBaskets,
        waxRate: finalWaxRate,
        waxAmount: finalWaxAmount,
        paperRate: finalPaperRate,
        paperAmount: finalPaperAmount,
        transportFee: finalTransportFee,
        waxTotal: finalWaxTotal,
        grandTotal,
        remarks: remarks || null,
        items: {
          create: formattedItems
        }
      },
      include: {
        customer: true,
        items: true
      }
    });

    res.status(201).json(invoice);
  } catch (error) {
    next(error);
  }
});

// Update Invoice Status
router.put('/invoices/:id/status', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    
    if (!status || !['PENDING', 'PAID', 'CANCELLED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Must be PENDING, PAID, or CANCELLED' });
    }

    const invoice = await prisma.invoice.update({
      where: { id },
      data: { status },
      include: {
        customer: true,
        items: true
      }
    });

    res.json(invoice);
  } catch (error) {
    next(error);
  }
});

// Delete Invoice
router.delete('/invoices/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    await prisma.invoice.delete({
      where: { id }
    });
    res.json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Helper: Generate PO No (PO-YYYYMMDD-XXXX)
async function generatePoNo() {
  const today = new Date();
  const dateStr = today.getFullYear().toString() +
    (today.getMonth() + 1).toString().padStart(2, '0') +
    today.getDate().toString().padStart(2, '0');
  
  const startOfDay = new Date(today.setHours(0, 0, 0, 0));
  const endOfDay = new Date(today.setHours(23, 59, 59, 999));
  
  const count = await prisma.purchaseOrder.count({
    where: {
      createdAt: {
        gte: startOfDay,
        lte: endOfDay
      }
    }
  });
  
  const sequence = (count + 1).toString().padStart(4, '0');
  return `PO-${dateStr}-${sequence}`;
}

// Get all Purchase Orders
router.get('/purchase-orders', async (req, res, next) => {
  try {
    const orders = await prisma.purchaseOrder.findMany({
      include: {
        customer: true,
        items: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (error) {
    next(error);
  }
});

// Get Purchase Order by ID
router.get('/purchase-orders/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const order = await prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        customer: true,
        items: true
      }
    });
    if (!order) {
      return res.status(404).json({ error: 'Purchase Order not found' });
    }
    res.json(order);
  } catch (error) {
    next(error);
  }
});

// Create Purchase Order
router.post('/purchase-orders', async (req, res, next) => {
  try {
    const { customerId, items, vatRate, discount, deliveryDate, deliveryAddress, remarks } = req.body;
    
    if (!customerId || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'CustomerId and items are required' });
    }

    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    let calculatedSubTotal = 0;
    const formattedItems = [];

    for (const item of items) {
      let productId = item.productId ? parseInt(item.productId) : null;
      let productName = item.productName;
      let pricePerKg = item.pricePerKg !== undefined ? parseFloat(item.pricePerKg) : undefined;

      if (productId && (!productName || pricePerKg === undefined)) {
        const product = await prisma.product.findUnique({ where: { id: productId } });
        if (product) {
          if (!productName) productName = product.name;
          if (pricePerKg === undefined) pricePerKg = product.pricePerKg;
        }
      }

      if (!productName) productName = 'ส้มทั่วไป';
      if (pricePerKg === undefined) pricePerKg = 0;

      const weightKg = parseFloat(item.weightKg) || 0;
      const amount = pricePerKg * weightKg;
      calculatedSubTotal += amount;

      formattedItems.push({
        productId,
        productName,
        pricePerKg,
        weightKg,
        amount
      });
    }

    const appliedDiscount = parseFloat(discount) || 0.0;
    const afterDiscount = calculatedSubTotal - appliedDiscount;
    const rate = vatRate !== undefined ? parseFloat(vatRate) : 7.0;
    const vatAmount = afterDiscount * (rate / 100);
    const grandTotal = afterDiscount + vatAmount;

    const poNo = await generatePoNo();

    const order = await prisma.purchaseOrder.create({
      data: {
        poNo,
        customerId,
        deliveryDate: deliveryDate ? new Date(deliveryDate) : null,
        deliveryAddress: deliveryAddress || customer.address,
        remarks: remarks || '',
        subTotal: calculatedSubTotal,
        vatRate: rate,
        vatAmount,
        discount: appliedDiscount,
        grandTotal,
        items: {
          create: formattedItems
        }
      },
      include: {
        customer: true,
        items: true
      }
    });

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
});

// Convert Purchase Order to Invoice
router.post('/purchase-orders/:id/convert-to-invoice', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const order = await prisma.purchaseOrder.findUnique({
      where: { id },
      include: { customer: true, items: true }
    });

    if (!order) {
      return res.status(404).json({ error: 'Purchase Order not found' });
    }

    const invoiceNo = await generateInvoiceNo();

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNo,
        customerId: order.customerId,
        subTotal: order.subTotal,
        vatRate: order.vatRate,
        vatAmount: order.vatAmount,
        discount: order.discount,
        grandTotal: order.grandTotal,
        status: 'PENDING',
        items: {
          create: order.items.map(item => ({
            productId: item.productId,
            productName: item.productName,
            pricePerKg: item.pricePerKg,
            weightKg: item.weightKg,
            amount: item.amount
          }))
        }
      },
      include: {
        customer: true,
        items: true
      }
    });

    // Update PO status to DELIVERED
    await prisma.purchaseOrder.update({
      where: { id },
      data: { status: 'DELIVERED' }
    });

    res.status(201).json(invoice);
  } catch (error) {
    next(error);
  }
});

// Delete Purchase Order
router.delete('/purchase-orders/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    await prisma.purchaseOrder.delete({
      where: { id }
    });
    res.json({ message: 'Purchase Order deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// ==========================================
// COMPANY SETTINGS ROUTES
// ==========================================

// Get company settings
router.get('/settings', async (req, res, next) => {
  try {
    let settings = await prisma.companySettings.findUnique({
      where: { id: 1 }
    });
    if (!settings) {
      settings = await prisma.companySettings.create({
        data: {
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
    }
    res.json(settings);
  } catch (error) {
    next(error);
  }
});

// Update company settings
router.put('/settings', async (req, res, next) => {
  try {
    const { companyName, address, phone, taxId, bookNo, bankName, bankAccountName, bankAccountNumber, email, enableVat } = req.body;
    const settings = await prisma.companySettings.upsert({
      where: { id: 1 },
      update: { 
        companyName, 
        address, 
        phone, 
        taxId, 
        bookNo, 
        bankName, 
        bankAccountName, 
        bankAccountNumber, 
        email, 
        enableVat: enableVat !== undefined ? Boolean(enableVat) : true 
      },
      create: {
        id: 1,
        companyName: companyName || 'บิลส้ม (Bill-Som)',
        address: address || '',
        phone: phone || '',
        taxId: taxId || '',
        bookNo: bookNo || '01',
        bankName: bankName || '',
        bankAccountName: bankAccountName || '',
        bankAccountNumber: bankAccountNumber || '',
        email: email || '',
        enableVat: enableVat !== undefined ? Boolean(enableVat) : true
      }
    });
    res.json(settings);
  } catch (error) {
    next(error);
  }
});


// ==========================================
// STOCK & STOCK INTAKE ROUTES (รับซื้อส้มเข้าคลัง)
// ==========================================

// Get stock summary
router.get('/stock', async (req, res, next) => {
  try {
    const stocks = await prisma.stock.findMany({
      include: { product: true },
      orderBy: [{ productId: 'asc' }, { grade: 'asc' }]
    });
    res.json(stocks);
  } catch (error) {
    next(error);
  }
});

// Get all stock intakes (ใบรับซื้อส้ม)
router.get('/stock-intakes', async (req, res, next) => {
  try {
    const intakes = await prisma.stockIntake.findMany({
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(intakes);
  } catch (error) {
    next(error);
  }
});

// Create stock intake (บันทึกรับซื้อส้มเข้าคลัง)
router.post('/stock-intakes', async (req, res, next) => {
  try {
    const { supplierId, supplierName, phone, intakeDate, remarks, discount, items } = req.body;

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const count = await prisma.stockIntake.count();
    const rcNo = `RC-${dateStr}-${String(count + 1).padStart(3, '0')}`;

    let subTotal = 0;
    const formattedItems = (items || []).map((item: any) => {
      const lineAmt = (Number(item.weightKg) || 0) * (Number(item.buyPricePerKg) || 0);
      subTotal += lineAmt;
      return {
        productId: item.productId ? Number(item.productId) : null,
        productName: item.productName || 'ส้มไม่ระบุชนิด',
        grade: item.grade || 'A',
        buyPricePerKg: Number(item.buyPricePerKg) || 0,
        weightKg: Number(item.weightKg) || 0,
        amount: lineAmt
      };
    });

    const discountAmt = Number(discount) || 0;
    const grandTotal = Math.max(0, subTotal - discountAmt);

    const intake = await prisma.stockIntake.create({
      data: {
        rcNo,
        supplierId: supplierId ? Number(supplierId) : null,
        supplierName: supplierName || 'สวนส้มไม่ระบุชื่อ',
        phone: phone || null,
        intakeDate: intakeDate ? new Date(intakeDate) : new Date(),
        subTotal,
        discount: discountAmt,
        grandTotal,
        remarks: remarks || null,
        items: {
          create: formattedItems
        }
      },
      include: { items: true }
    });

    // Update stock levels & movements
    for (const item of formattedItems) {
      if (item.productId && item.weightKg > 0) {
        await prisma.stock.upsert({
          where: {
            productId_grade: {
              productId: item.productId,
              grade: item.grade
            }
          },
          update: {
            quantityKg: { increment: item.weightKg }
          },
          create: {
            productId: item.productId,
            grade: item.grade,
            quantityKg: item.weightKg
          }
        });

        await prisma.stockMovement.create({
          data: {
            productId: item.productId,
            grade: item.grade,
            changeKg: item.weightKg,
            refType: 'INTAKE',
            refNo: rcNo,
            remarks: `รับซื้อส้มเข้าคลังจาก ${supplierName}`
          }
        });
      }
    }

    res.status(201).json(intake);
  } catch (error) {
    next(error);
  }
});

// Delete / Cancel stock intake
router.delete('/stock-intakes/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const intake = await prisma.stockIntake.findUnique({
      where: { id },
      include: { items: true }
    });

    if (!intake) {
      return res.status(404).json({ error: 'Stock intake record not found' });
    }

    // Deduct stock levels
    for (const item of intake.items) {
      if (item.productId && item.weightKg > 0) {
        await prisma.stock.updateMany({
          where: {
            productId: item.productId,
            grade: item.grade
          },
          data: {
            quantityKg: { decrement: item.weightKg }
          }
        });

        await prisma.stockMovement.create({
          data: {
            productId: item.productId,
            grade: item.grade,
            changeKg: -item.weightKg,
            refType: 'CANCEL_INTAKE',
            refNo: intake.rcNo,
            remarks: `ยกเลิกใบรับซื้อส้ม ${intake.rcNo}`
          }
        });
      }
    }

    await prisma.stockIntake.delete({ where: { id } });
    res.json({ message: 'Stock intake deleted successfully' });
  } catch (error) {
    next(error);
  }
});


// ==========================================
// SUPPLIER ROUTES (บริหารจัดการสวนส้ม / เกษตรกร)
// ==========================================

// Get all suppliers
router.get('/suppliers', async (req, res, next) => {
  try {
    const suppliers = await prisma.supplier.findMany({
      include: {
        intakes: {
          select: {
            id: true,
            grandTotal: true,
            createdAt: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = suppliers.map((s: any) => {
      const intakeCount = s.intakes.length;
      const totalPurchased = s.intakes.reduce((sum: number, it: any) => sum + (it.grandTotal || 0), 0);
      return {
        ...s,
        intakeCount,
        totalPurchased
      };
    });

    res.json(formatted);
  } catch (error) {
    next(error);
  }
});

// Create supplier
router.post('/suppliers', async (req, res, next) => {
  try {
    const { name, phone, address, taxId, bankName, bankAccount, remarks } = req.body;
    const supplier = await prisma.supplier.create({
      data: {
        name,
        phone,
        address: address || null,
        taxId: taxId || null,
        bankName: bankName || null,
        bankAccount: bankAccount || null,
        remarks: remarks || null
      }
    });
    res.status(201).json(supplier);
  } catch (error) {
    next(error);
  }
});

// Update supplier
router.put('/suppliers/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { name, phone, address, taxId, bankName, bankAccount, remarks } = req.body;
    const supplier = await prisma.supplier.update({
      where: { id },
      data: {
        name,
        phone,
        address: address || null,
        taxId: taxId || null,
        bankName: bankName || null,
        bankAccount: bankAccount || null,
        remarks: remarks || null
      }
    });
    res.json(supplier);
  } catch (error) {
    next(error);
  }
});

// Delete supplier
router.delete('/suppliers/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.supplier.delete({ where: { id } });
    res.json({ message: 'Supplier deleted successfully' });
  } catch (error) {
    next(error);
  }
});


// ==========================================
// ORANGE WAXING SERVICES (ระบบบริการแว็กซ์ส้ม)
// ==========================================

// Get all waxing jobs
router.get('/waxing-jobs', async (req, res, next) => {
  try {
    const jobs = await prisma.waxingJob.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(jobs);
  } catch (error) {
    next(error);
  }
});

// Create waxing job
router.post('/waxing-jobs', async (req, res, next) => {
  try {
    const { 
      jobType, 
      customerName, 
      phone, 
      varietyName, 
      totalBaskets, 
      waxRatePerBasket, 
      paperBaskets, 
      paperRatePerBasket, 
      transportFee, 
      remarks,
      jobDate,
      productId,
      deductStockKg
    } = req.body;

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const count = await prisma.waxingJob.count();
    const jobNo = `WX-${dateStr}-${String(count + 1).padStart(3, '0')}`;

    const bCount = Number(totalBaskets) || 0;
    const wRate = Number(waxRatePerBasket) !== undefined ? Number(waxRatePerBasket) : 2.0;
    const waxAmount = parseFloat((bCount * wRate).toFixed(2));

    const pBaskets = Number(paperBaskets) || 0;
    const pRate = Number(paperRatePerBasket) !== undefined ? Number(paperRatePerBasket) : 2.0;
    const paperAmount = parseFloat((pBaskets * pRate).toFixed(2));

    const tFee = Number(transportFee) || 0;
    const grandTotal = parseFloat((waxAmount + paperAmount + tFee).toFixed(2));

    const job = await prisma.waxingJob.create({
      data: {
        jobNo,
        jobType: jobType || 'EXTERNAL_SERVICE',
        customerName: customerName || (jobType === 'INTERNAL_STOCK' ? 'ส้มคลังชาบวก (สต็อกภายใน)' : 'ลูกค้าภายนอก'),
        phone: phone || null,
        varietyName: varietyName || 'ส้มสายน้ำผึ้ง',
        totalBaskets: bCount,
        waxRatePerBasket: wRate,
        waxAmount,
        paperBaskets: pBaskets,
        paperRatePerBasket: pRate,
        paperAmount,
        transportFee: tFee,
        grandTotal,
        status: 'COMPLETED',
        remarks: remarks || null,
        jobDate: jobDate ? new Date(jobDate) : new Date()
      }
    });

    // If internal stock deduction requested
    if (jobType === 'INTERNAL_STOCK' && productId && deductStockKg > 0) {
      await prisma.stockMovement.create({
        data: {
          productId: Number(productId),
          grade: 'ALL',
          changeKg: -Number(deductStockKg),
          refType: 'WAXING',
          refNo: jobNo,
          remarks: `นำส้มเข้าแว็กซ์ ${bCount} ตะกร้า`
        }
      });
    }

    res.status(201).json(job);
  } catch (error) {
    next(error);
  }
});

// Update waxing job status
router.put('/waxing-jobs/:id/status', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    const job = await prisma.waxingJob.update({
      where: { id },
      data: { status }
    });
    res.json(job);
  } catch (error) {
    next(error);
  }
});

// Delete waxing job
router.delete('/waxing-jobs/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.waxingJob.delete({ where: { id } });
    res.json({ message: 'Waxing job deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;

