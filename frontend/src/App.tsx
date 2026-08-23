import { useState, useEffect } from 'react';
import { 
  Customer, 
  Product, 
  Invoice, 
  CompanySettings, 
  OrderItemDraft,
  Stock,
  StockIntake,
  Supplier,
  ProductGradeSetting,
  WaxingJob
} from './types';
import { ORANGE_GRADES } from './constants/grades';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';

import { DashboardView } from './components/views/DashboardView';
import { StockInventoryView } from './components/views/StockInventoryView';
import { StockIntakeView } from './components/views/StockIntakeView';
import { PrintIntakeView } from './components/views/PrintIntakeView';
import { WaxingView } from './components/views/WaxingView';
import { PrintWaxingView } from './components/views/PrintWaxingView';
import { SuppliersView } from './components/views/SuppliersView';
import { CustomersView } from './components/views/CustomersView';
import { ProductsView } from './components/views/ProductsView';
import { InvoicesView } from './components/views/InvoicesView';
import { NewInvoiceView } from './components/views/NewInvoiceView';
import { PrintInvoiceView } from './components/views/PrintInvoiceView';
import { SettingsView } from './components/views/SettingsView';

import { CustomerModal } from './components/modals/CustomerModal';
import { ProductModal } from './components/modals/ProductModal';
import { SupplierModal } from './components/modals/SupplierModal';
import { OrderItemModal } from './components/modals/OrderItemModal';

const API_BASE = '/api';

export default function App() {
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Entities Data State
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [stockIntakes, setStockIntakes] = useState<StockIntake[]>([]);
  const [waxingJobs, setWaxingJobs] = useState<WaxingJob[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [selectedIntake, setSelectedIntake] = useState<StockIntake | null>(null);
  const [selectedWaxingJob, setSelectedWaxingJob] = useState<WaxingJob | null>(null);

  // Target Print Format ('RECEIPT' | 'PO')
  const [printDocFormat, setPrintDocFormat] = useState<'RECEIPT' | 'PO'>('RECEIPT');

  // Company Settings State
  const [companySettings, setCompanySettings] = useState<CompanySettings>({
    companyName: 'สวนส้มชาบวก สุวรรณ',
    address: '123 หมู่ 4 ต.แม่ก๊า อ.สันป่าตอง จ.เชียงใหม่ 50120',
    phone: '081-234-5678',
    taxId: '1509900123456',
    email: 'info@somchabuak.com',
    vatRate: 0,
    enableVat: false,
  });

  // Customer Form Modal State
  const [customerModalOpen, setCustomerModalOpen] = useState<boolean>(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [customerForm, setCustomerForm] = useState({ name: '', phone: '', address: '', taxId: '' });

  // Supplier Form Modal State
  const [supplierModalOpen, setSupplierModalOpen] = useState<boolean>(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [supplierForm, setSupplierForm] = useState({
    name: '',
    phone: '',
    address: '',
    taxId: '',
    bankName: '',
    bankAccount: '',
    remarks: '',
  });

  // Product Form Modal State
  const [productModalOpen, setProductModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState<{
    name: string;
    pricePerKg: string;
    description: string;
    gradesConfig?: ProductGradeSetting[];
  }>({ name: '', pricePerKg: '', description: '', gradesConfig: undefined });

  // Invoice Creation Draft State
  const [invoiceForm, setInvoiceForm] = useState({
    customerId: '' as number | string,
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'UNPAID',
    remarks: '',
    discount: 0,
    vatRate: 0,
  });
  const [invoiceItems, setInvoiceItems] = useState<OrderItemDraft[]>([]);

  // Order Item Selection Modal State
  const [orderModalOpen, setOrderModalOpen] = useState<boolean>(false);
  const [orderModalStep, setOrderModalStep] = useState<'SELECT_PRODUCT' | 'SELECT_QUANTITY'>('SELECT_PRODUCT');
  const [orderSelectedProduct, setOrderSelectedProduct] = useState<Product | null>(null);
  const [gradeWeights, setGradeWeights] = useState<Record<string, number>>({});
  const [gradePrices, setGradePrices] = useState<Record<string, number>>({});

  // FETCH DATA ON MOUNT
  useEffect(() => {
    fetchCustomers();
    fetchSuppliers();
    fetchProducts();
    fetchInvoices();
    fetchStock();
    fetchStockIntakes();
    fetchWaxingJobs();
    fetchCompanySettings();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await fetch(`${API_BASE}/customers`);
      if (res.ok) setCustomers(await res.json());
    } catch (err) {
      console.error('Fetch customers error:', err);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const res = await fetch(`${API_BASE}/suppliers`);
      if (res.ok) setSuppliers(await res.json());
    } catch (err) {
      console.error('Fetch suppliers error:', err);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_BASE}/products`);
      if (res.ok) setProducts(await res.json());
    } catch (err) {
      console.error('Fetch products error:', err);
    }
  };

  const fetchInvoices = async () => {
    try {
      const res = await fetch(`${API_BASE}/invoices`);
      if (res.ok) setInvoices(await res.json());
    } catch (err) {
      console.error('Fetch invoices error:', err);
    }
  };

  const fetchStock = async () => {
    try {
      const res = await fetch(`${API_BASE}/stock`);
      if (res.ok) setStocks(await res.json());
    } catch (err) {
      console.error('Fetch stock error:', err);
    }
  };

  const fetchStockIntakes = async () => {
    try {
      const res = await fetch(`${API_BASE}/stock-intakes`);
      if (res.ok) setStockIntakes(await res.json());
    } catch (err) {
      console.error('Fetch stock intakes error:', err);
    }
  };

  const fetchWaxingJobs = async () => {
    try {
      const res = await fetch(`${API_BASE}/waxing-jobs`);
      if (res.ok) setWaxingJobs(await res.json());
    } catch (err) {
      console.error('Fetch waxing jobs error:', err);
    }
  };

  const fetchCompanySettings = async () => {
    try {
      const res = await fetch(`${API_BASE}/settings`);
      if (res.ok) {
        const data = await res.json();
        setCompanySettings(data);
        setInvoiceForm(prev => ({ ...prev, vatRate: data.enableVat ? data.vatRate : 0 }));
      }
    } catch (err) {
      console.error('Fetch settings error:', err);
    }
  };

  // CUSTOMER HANDLERS
  const openAddCustomerModal = () => {
    setEditingCustomer(null);
    setCustomerForm({ name: '', phone: '', address: '', taxId: '' });
    setCustomerModalOpen(true);
  };

  const openEditCustomerModal = (customer: Customer) => {
    setEditingCustomer(customer);
    setCustomerForm({
      name: customer.name,
      phone: customer.phone,
      address: customer.address,
      taxId: customer.taxId || '',
    });
    setCustomerModalOpen(true);
  };

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingCustomer ? `${API_BASE}/customers/${editingCustomer.id}` : `${API_BASE}/customers`;
      const method = editingCustomer ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customerForm),
      });
      if (res.ok) {
        setCustomerModalOpen(false);
        fetchCustomers();
      }
    } catch (err) {
      console.error('Save customer error:', err);
    }
  };

  const deleteCustomer = async (id: number) => {
    if (!window.confirm('คุณต้องการลบข้อมูลลูกค้ารายนี้ใช่หรือไม่?')) return;
    try {
      const res = await fetch(`${API_BASE}/customers/${id}`, { method: 'DELETE' });
      if (res.ok) fetchCustomers();
    } catch (err) {
      console.error('Delete customer error:', err);
    }
  };

  // SUPPLIER HANDLERS
  const openAddSupplierModal = () => {
    setEditingSupplier(null);
    setSupplierForm({
      name: '',
      phone: '',
      address: '',
      taxId: '',
      bankName: '',
      bankAccount: '',
      remarks: '',
    });
    setSupplierModalOpen(true);
  };

  const openEditSupplierModal = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setSupplierForm({
      name: supplier.name,
      phone: supplier.phone,
      address: supplier.address || '',
      taxId: supplier.taxId || '',
      bankName: supplier.bankName || '',
      bankAccount: supplier.bankAccount || '',
      remarks: supplier.remarks || '',
    });
    setSupplierModalOpen(true);
  };

  const handleSaveSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingSupplier ? `${API_BASE}/suppliers/${editingSupplier.id}` : `${API_BASE}/suppliers`;
      const method = editingSupplier ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(supplierForm),
      });
      if (res.ok) {
        setSupplierModalOpen(false);
        fetchSuppliers();
      }
    } catch (err) {
      console.error('Save supplier error:', err);
    }
  };

  const deleteSupplier = async (id: number) => {
    if (!window.confirm('คุณต้องการลบข้อมูลสวนส้ม/เกษตรกรรายนี้ใช่หรือไม่?')) return;
    try {
      const res = await fetch(`${API_BASE}/suppliers/${id}`, { method: 'DELETE' });
      if (res.ok) fetchSuppliers();
    } catch (err) {
      console.error('Delete supplier error:', err);
    }
  };

  // PRODUCT HANDLERS
  const openAddProductModal = () => {
    setEditingProduct(null);
    setProductForm({ name: '', pricePerKg: '', description: '', gradesConfig: undefined });
    setProductModalOpen(true);
  };

  const openEditProductModal = (product: Product) => {
    setEditingProduct(product);
    let parsedGradesConfig: ProductGradeSetting[] | undefined = undefined;
    if (product.gradesConfig) {
      try {
        parsedGradesConfig = typeof product.gradesConfig === 'string' 
          ? JSON.parse(product.gradesConfig) 
          : product.gradesConfig;
      } catch (e) {
        console.error('Failed to parse gradesConfig', e);
      }
    }

    setProductForm({
      name: product.name,
      pricePerKg: product.pricePerKg.toString(),
      description: product.description || '',
      gradesConfig: parsedGradesConfig,
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingProduct ? `${API_BASE}/products/${editingProduct.id}` : `${API_BASE}/products`;
      const method = editingProduct ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: productForm.name,
          pricePerKg: parseFloat(productForm.pricePerKg),
          description: productForm.description,
          gradesConfig: productForm.gradesConfig ? JSON.stringify(productForm.gradesConfig) : null,
        }),
      });
      if (res.ok) {
        setProductModalOpen(false);
        fetchProducts();
        fetchStock();
      }
    } catch (err) {
      console.error('Save product error:', err);
    }
  };

  const deleteProduct = async (id: number) => {
    if (!window.confirm('คุณต้องการลบสายพันธุ์ส้มนี้ใช่หรือไม่?')) return;
    try {
      const res = await fetch(`${API_BASE}/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchProducts();
        fetchStock();
      }
    } catch (err) {
      console.error('Delete product error:', err);
    }
  };

  // ORDER ITEM MODAL HANDLERS
  const openAddOrderItemModal = () => {
    setOrderSelectedProduct(null);
    const initialWeights: Record<string, number> = {};
    const initialPrices: Record<string, number> = {};
    ORANGE_GRADES.forEach(g => {
      initialWeights[g.code] = 0;
    });
    setGradeWeights(initialWeights);
    setGradePrices(initialPrices);
    setOrderModalStep('SELECT_PRODUCT');
    setOrderModalOpen(true);
  };

  const openEditOrderItemModal = (index: number) => {
    const itemToEdit = invoiceItems[index];
    if (!itemToEdit) return;

    const baseProduct = products.find(p => p.id === itemToEdit.productId) || {
      id: itemToEdit.productId,
      name: itemToEdit.productName.split(' ')[0],
      pricePerKg: itemToEdit.pricePerKg,
    };
    setOrderSelectedProduct(baseProduct as Product);

    const initialWeights: Record<string, number> = {};
    const initialPrices: Record<string, number> = {};
    ORANGE_GRADES.forEach(g => {
      if (itemToEdit.productName.includes(`[เกรด ${g.code}]`)) {
        initialWeights[g.code] = itemToEdit.weightKg;
        initialPrices[g.code] = itemToEdit.pricePerKg;
      } else {
        initialWeights[g.code] = 0;
      }
    });
    setGradeWeights(initialWeights);
    setGradePrices(initialPrices);

    setOrderModalStep('SELECT_QUANTITY');
    setOrderModalOpen(true);
  };

  const selectProductForOrder = (product: Product) => {
    setOrderSelectedProduct(product);
    const defaultPrices: Record<string, number> = {};
    
    let activeGradeConfigs: ProductGradeSetting[] = [];
    if (product.gradesConfig) {
      try {
        const parsed = typeof product.gradesConfig === 'string' ? JSON.parse(product.gradesConfig) : product.gradesConfig;
        if (Array.isArray(parsed)) activeGradeConfigs = parsed;
      } catch (e) {
        console.error('Parse product grades error:', e);
      }
    }

    ORANGE_GRADES.forEach(g => {
      const custom = activeGradeConfigs.find(c => c.code === g.code);
      if (custom && custom.price) {
        defaultPrices[g.code] = custom.price;
      } else {
        defaultPrices[g.code] = parseFloat((product.pricePerKg * g.multiplier).toFixed(2));
      }
    });

    setGradePrices(defaultPrices);
    setOrderModalStep('SELECT_QUANTITY');
  };

  const handleConfirmOrderItem = (basketsMap?: Record<string, number>, remaindersMap?: Record<string, number>) => {
    if (!orderSelectedProduct) return;

    const newItems: OrderItemDraft[] = [];
    ORANGE_GRADES.forEach(g => {
      const weight = gradeWeights[g.code] || 0;
      if (weight > 0) {
        const price = gradePrices[g.code] !== undefined ? gradePrices[g.code] : (orderSelectedProduct.pricePerKg * g.multiplier);
        const lineAmount = parseFloat((weight * price).toFixed(2));
        const b = basketsMap ? (basketsMap[g.code] || 0) : 0;
        const r = remaindersMap ? (remaindersMap[g.code] || 0) : 0;
        newItems.push({
          productId: orderSelectedProduct.id,
          productName: `${orderSelectedProduct.name} [เกรด ${g.code}]`,
          baskets: b,
          remainderKg: r,
          pricePerKg: price,
          weightKg: weight,
          amount: lineAmount,
        });
      }
    });

    if (newItems.length === 0) {
      alert('กรุณาระบุน้ำหนักส้มอย่างน้อย 1 เกรด');
      return;
    }

    const filteredExisting = invoiceItems.filter(item => !item.productName.startsWith(orderSelectedProduct.name));
    setInvoiceItems([...filteredExisting, ...newItems]);
    setOrderModalOpen(false);
  };

  // INVOICE CREATION HANDLERS
  const handleCreateInvoice = async (e: React.FormEvent, waxingData?: {
    waxBaskets: number;
    waxRate: number;
    waxAmount: number;
    paperRate: number;
    paperAmount: number;
    transportFee: number;
    waxTotal: number;
  }) => {
    e.preventDefault();
    if (!invoiceForm.customerId) {
      alert('กรุณาเลือกลูกค้า');
      return;
    }
    if (invoiceItems.length === 0) {
      alert('กรุณาเพิ่มรายการส้มอย่างน้อย 1 รายการ');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/invoices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: Number(invoiceForm.customerId),
          invoiceDate: invoiceForm.issueDate,
          dueDate: invoiceForm.dueDate,
          status: invoiceForm.status,
          remarks: invoiceForm.remarks,
          discount: Number(invoiceForm.discount) || 0,
          vatRate: Number(invoiceForm.vatRate) || 0,
          waxBaskets: waxingData?.waxBaskets || 0,
          waxRate: waxingData?.waxRate || 0,
          waxAmount: waxingData?.waxAmount || 0,
          paperRate: waxingData?.paperRate || 0,
          paperAmount: waxingData?.paperAmount || 0,
          transportFee: waxingData?.transportFee || 0,
          waxTotal: waxingData?.waxTotal || 0,
          items: invoiceItems.map(item => ({
            productId: item.productId,
            productName: item.productName,
            baskets: item.baskets || 0,
            remainderKg: item.remainderKg || 0,
            pricePerKg: item.pricePerKg,
            weightKg: item.weightKg,
          })),
        }),
      });

      if (res.ok) {
        const createdInvoice = await res.json();
        setInvoiceItems([]);
        setInvoiceForm({
          customerId: '',
          issueDate: new Date().toISOString().split('T')[0],
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          status: 'UNPAID',
          remarks: '',
          discount: 0,
          vatRate: companySettings.enableVat ? companySettings.vatRate : 0,
        });
        fetchInvoices();
        fetchStock();
        setSelectedInvoice(createdInvoice);
        setCurrentPage('print-view');
      }
    } catch (err) {
      console.error('Create invoice error:', err);
    }
  };

  const updateInvoiceStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`${API_BASE}/invoices/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) fetchInvoices();
    } catch (err) {
      console.error('Update invoice status error:', err);
    }
  };

  const deleteInvoice = async (id: number) => {
    if (!window.confirm('คุณต้องการลบใบเสร็จรับเงินนี้ใช่หรือไม่?')) return;
    try {
      const res = await fetch(`${API_BASE}/invoices/${id}`, { method: 'DELETE' });
      if (res.ok) fetchInvoices();
    } catch (err) {
      console.error('Delete invoice error:', err);
    }
  };

  // SETTINGS HANDLER
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(companySettings),
      });
      if (res.ok) {
        alert('บันทึกการตั้งค่าสำเร็จ');
        fetchCompanySettings();
      }
    } catch (err) {
      console.error('Save settings error:', err);
    }
  };

  return (
    <div className="app-container">
      <Sidebar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />

      <div className="main-wrapper">
        <Header 
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          setMobileMenuOpen={setMobileMenuOpen}
          openAddCustomerModal={openAddCustomerModal}
          openAddProductModal={openAddProductModal}
          openAddSupplierModal={openAddSupplierModal}
        />

        <main className="main-content">
        {currentPage === 'dashboard' && (
          <DashboardView 
            invoices={invoices}
            products={products}
            customers={customers}
            setCurrentPage={setCurrentPage}
            openAddCustomerModal={openAddCustomerModal}
            openAddProductModal={openAddProductModal}
          />
        )}

        {currentPage === 'stock' && (
          <StockInventoryView 
            stocks={stocks}
            products={products}
            setCurrentPage={setCurrentPage}
          />
        )}

        {currentPage === 'stock-intake' && (
          <StockIntakeView 
            stockIntakes={stockIntakes}
            products={products}
            suppliers={suppliers}
            fetchStockIntakes={fetchStockIntakes}
            fetchStock={fetchStock}
            setSelectedIntake={setSelectedIntake}
            setCurrentPage={setCurrentPage}
          />
        )}

        {currentPage === 'print-intake' && selectedIntake && (
          <PrintIntakeView 
            selectedIntake={selectedIntake}
            companySettings={companySettings}
            setCurrentPage={setCurrentPage}
          />
        )}

        {currentPage === 'waxing' && (
          <WaxingView 
            waxingJobs={waxingJobs}
            products={products}
            customers={customers}
            suppliers={suppliers}
            fetchWaxingJobs={fetchWaxingJobs}
            setSelectedWaxingJob={setSelectedWaxingJob}
            setCurrentPage={setCurrentPage}
          />
        )}

        {currentPage === 'print-waxing' && selectedWaxingJob && (
          <PrintWaxingView 
            selectedWaxingJob={selectedWaxingJob}
            companySettings={companySettings}
            setCurrentPage={setCurrentPage}
          />
        )}

        {currentPage === 'suppliers' && (
          <SuppliersView 
            suppliers={suppliers}
            openAddSupplierModal={openAddSupplierModal}
            openEditSupplierModal={openEditSupplierModal}
            deleteSupplier={deleteSupplier}
            setCurrentPage={setCurrentPage}
          />
        )}

        {currentPage === 'customers' && (
          <CustomersView 
            customers={customers}
            openAddCustomerModal={openAddCustomerModal}
            openEditCustomerModal={openEditCustomerModal}
            deleteCustomer={deleteCustomer}
          />
        )}

        {currentPage === 'products' && (
          <ProductsView 
            products={products}
            openAddProductModal={openAddProductModal}
            openEditProductModal={openEditProductModal}
            deleteProduct={deleteProduct}
          />
        )}

        {currentPage === 'invoices' && (
          <InvoicesView 
            invoices={invoices}
            setCurrentPage={setCurrentPage}
            setSelectedInvoice={setSelectedInvoice}
            updateInvoiceStatus={updateInvoiceStatus}
            deleteInvoice={deleteInvoice}
            setPrintDocFormat={setPrintDocFormat}
          />
        )}

        {currentPage === 'new-invoice' && (
          <NewInvoiceView 
            customers={customers}
            invoiceForm={invoiceForm}
            setInvoiceForm={setInvoiceForm}
            invoiceItems={invoiceItems}
            setInvoiceItems={setInvoiceItems}
            openAddOrderItemModal={openAddOrderItemModal}
            openEditOrderItemModal={openEditOrderItemModal}
            handleCreateInvoice={handleCreateInvoice}
            setCurrentPage={setCurrentPage}
          />
        )}

        {currentPage === 'print-view' && selectedInvoice && (
          <PrintInvoiceView 
            selectedInvoice={selectedInvoice}
            companySettings={companySettings}
            setCurrentPage={setCurrentPage}
            initialFormat={printDocFormat}
          />
        )}

        {currentPage === 'settings' && (
          <SettingsView 
            settingsForm={companySettings}
            setSettingsForm={setCompanySettings}
            handleSaveSettings={handleSaveSettings}
          />
        )}
      </main>
      </div>

      {/* MODALS */}
      <CustomerModal 
        isOpen={customerModalOpen}
        onClose={() => setCustomerModalOpen(false)}
        editingCustomer={editingCustomer}
        customerForm={customerForm}
        setCustomerForm={setCustomerForm}
        onSave={handleSaveCustomer}
      />

      <SupplierModal 
        isOpen={supplierModalOpen}
        onClose={() => setSupplierModalOpen(false)}
        editingSupplier={editingSupplier}
        supplierForm={supplierForm}
        setSupplierForm={setSupplierForm}
        onSave={handleSaveSupplier}
      />

      <ProductModal 
        isOpen={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        editingProduct={editingProduct}
        productForm={productForm}
        setProductForm={setProductForm}
        onSave={handleSaveProduct}
      />

      <OrderItemModal 
        isOpen={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        products={products}
        orderModalStep={orderModalStep}
        setOrderModalStep={setOrderModalStep}
        orderSelectedProduct={orderSelectedProduct}
        selectProductForOrder={selectProductForOrder}
        gradeWeights={gradeWeights}
        setGradeWeights={setGradeWeights}
        gradePrices={gradePrices}
        setGradePrices={setGradePrices}
        handleConfirmOrderItem={handleConfirmOrderItem}
      />
    </div>
  );
}
