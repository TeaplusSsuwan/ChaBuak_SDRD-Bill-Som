export interface Customer {
  id: number;
  name: string;
  phone: string;
  address: string;
  taxId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Supplier {
  id: number;
  name: string;
  phone: string;
  address?: string;
  taxId?: string;
  bankName?: string;
  bankAccount?: string;
  remarks?: string;
  intakeCount?: number;
  totalPurchased?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductGradeSetting {
  code: string;
  name: string;
  price: number;
  enabled: boolean;
}

export interface Product {
  id: number;
  name: string;
  pricePerKg: number;
  description?: string;
  gradesConfig?: string | ProductGradeSetting[];
  createdAt?: string;
  updatedAt?: string;
}

export interface InvoiceItem {
  id?: number;
  productId?: number;
  productName: string;
  baskets?: number;
  remainderKg?: number;
  pricePerKg: number;
  weightKg: number;
  amount: number;
}

export interface Invoice {
  id: number;
  invoiceNo: string;
  customerId: number;
  customer: Customer;
  issueDate?: string;
  invoiceDate?: string;
  dueDate: string;
  status: string; // UNPAID, PAID, CANCELLED
  remarks?: string;
  subTotal: number;
  vatRate: number;
  vatAmount: number;
  discount: number;
  waxBaskets?: number;
  waxRate?: number;
  waxAmount?: number;
  paperRate?: number;
  paperAmount?: number;
  transportFee?: number;
  waxTotal?: number;
  grandTotal: number;
  items: InvoiceItem[];
}

export interface PurchaseOrderItem {
  id?: number;
  productId?: number;
  productName: string;
  pricePerKg: number;
  weightKg: number;
  amount: number;
}

export interface PurchaseOrder {
  id: number;
  poNo: string;
  customerId: number;
  customer: Customer;
  orderDate: string;
  deliveryDate?: string;
  deliveryAddress?: string;
  status: string; // PENDING, APPROVED, DELIVERED, CANCELLED
  remarks?: string;
  subTotal: number;
  vatRate: number;
  vatAmount: number;
  discount: number;
  grandTotal: number;
  items: PurchaseOrderItem[];
}

export interface CompanySettings {
  companyName: string;
  address: string;
  phone: string;
  taxId: string;
  email: string;
  vatRate: number;
  enableVat: boolean;
}

export interface GradeOption {
  code: string;
  name: string;
  desc: string;
  multiplier: number;
  badgeBg: string;
  badgeColor: string;
}

export interface OrderItemDraft {
  productId: number;
  productName: string;
  baskets?: number;
  remainderKg?: number;
  pricePerKg: number;
  weightKg: number;
  amount: number;
}

export interface Stock {
  id: number;
  productId: number;
  product: Product;
  grade: string;
  quantityKg: number;
  updatedAt: string;
}

export interface StockIntakeItem {
  id?: number;
  productId?: number;
  productName: string;
  grade: string;
  baskets?: number;
  remainderKg?: number;
  buyPricePerKg: number;
  weightKg: number;
  amount: number;
}

export interface StockIntake {
  id: number;
  rcNo: string;
  supplierId?: number;
  supplierName: string;
  phone?: string;
  intakeDate: string;
  totalBaskets?: number;
  basketKg?: number;
  subTotal: number;
  discount: number;
  grandTotal: number;
  remarks?: string;
  createdAt: string;
  items: StockIntakeItem[];
}

export interface WaxingJob {
  id: number;
  jobNo: string;
  jobType: 'INTERNAL_STOCK' | 'EXTERNAL_SERVICE';
  customerName: string;
  phone?: string;
  varietyName: string;
  totalBaskets: number;
  waxRatePerBasket: number;
  waxAmount: number;
  paperBaskets?: number;
  paperRatePerBasket?: number;
  paperAmount?: number;
  transportFee: number;
  grandTotal: number;
  status: string; // PENDING, COMPLETED, DELIVERED
  remarks?: string;
  jobDate: string;
  createdAt: string;
}
