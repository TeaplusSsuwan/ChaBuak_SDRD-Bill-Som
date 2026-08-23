import React from 'react';
import { Menu, Plus } from 'lucide-react';

interface HeaderProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  setMobileMenuOpen: (open: boolean) => void;
  openAddCustomerModal: () => void;
  openAddProductModal: () => void;
  openAddSupplierModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  setCurrentPage,
  setMobileMenuOpen,
  openAddCustomerModal,
  openAddProductModal,
  openAddSupplierModal,
}) => {
  const getPageTitle = () => {
    switch (currentPage) {
      case 'dashboard':
        return 'แผงควบคุมหลัก (Dashboard)';
      case 'stock':
        return 'สต็อกส้มในคลัง (Orange Inventory)';
      case 'stock-intake':
        return 'รับซื้อส้มเข้าคลัง (Stock Intake)';
      case 'print-intake':
        return 'ใบรับซื้อ / ใบชั่งส้ม (Intake Slip)';
      case 'waxing':
        return 'บริการแว็กซ์ส้ม (Orange Waxing & Sorting)';
      case 'print-waxing':
        return 'ใบรับส่งงาน / ใบเสร็จค่าบริการแว็กซ์ส้ม (Waxing Slip)';
      case 'suppliers':
        return 'สวนส้ม / เกษตรกรผู้ขาย (Suppliers & Farmers)';
      case 'invoices':
        return 'รายการใบเสร็จรับเงิน (Invoices)';
      case 'new-invoice':
        return 'ออกใบเสร็จรับเงินใหม่ (Create Invoice)';
      case 'print-view':
        return 'พิมพ์ใบเสร็จรับเงิน (Print Document)';
      case 'customers':
        return 'รายชื่อลูกค้า / ค้าส่ง (Customers)';
      case 'products':
        return 'รายการสายพันธุ์ส้ม (Orange Varieties)';
      case 'settings':
        return 'ตั้งค่าข้อมูลบริษัทและร้านค้า';
      default:
        return '';
    }
  };

  return (
    <header className="header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button 
          className="mobile-toggle" 
          onClick={() => setMobileMenuOpen(true)}
          style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '0.25rem' }}
        >
          <Menu size={24} />
        </button>
        <h1 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
          {getPageTitle()}
        </h1>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {currentPage === 'suppliers' && openAddSupplierModal && (
          <button className="btn btn-primary" onClick={openAddSupplierModal}>
            <Plus size={16} /> เพิ่มสวนส้ม / เกษตรกรใหม่
          </button>
        )}

        {currentPage === 'customers' && (
          <button className="btn btn-primary" onClick={openAddCustomerModal}>
            <Plus size={16} /> เพิ่มลูกค้าใหม่
          </button>
        )}

        {currentPage === 'products' && (
          <button className="btn btn-primary" onClick={openAddProductModal}>
            <Plus size={16} /> เพิ่มสายพันธุ์ส้ม
          </button>
        )}

        {currentPage === 'invoices' && (
          <button className="btn btn-primary" onClick={() => setCurrentPage('new-invoice')}>
            <Plus size={16} /> ออกใบเสร็จใหม่
          </button>
        )}
      </div>
    </header>
  );
};
