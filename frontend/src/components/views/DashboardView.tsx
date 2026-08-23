import React from 'react';
import { Customer, Product, Invoice } from '../../types';
import { FileText, Users, Plus } from 'lucide-react';

interface DashboardViewProps {
  customers: Customer[];
  products: Product[];
  invoices: Invoice[];
  setCurrentPage: (page: string) => void;
  openAddCustomerModal: () => void;
  openAddProductModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  customers,
  products,
  invoices,
  setCurrentPage,
  openAddCustomerModal,
  openAddProductModal,
}) => {
  const paidInvoices = invoices.filter(inv => inv.status === 'PAID');
  const totalSalesRevenue = paidInvoices.reduce((sum, inv) => sum + (inv.grandTotal || 0), 0);
  const pendingInvoices = invoices.filter(inv => inv.status === 'UNPAID');
  const pendingTotal = pendingInvoices.reduce((sum, inv) => sum + (inv.grandTotal || 0), 0);

  return (
    <div>
      {/* STAT CARDS GRID */}
      <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #ffffff 0%, #fff7ed 100%)', border: '1px solid #fed7aa', padding: '1.25rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>ยอดขายรับชำระแล้ว</p>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ea580c', margin: '0.25rem 0 0 0' }}>
                {totalSalesRevenue.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
              </h3>
            </div>
            <div style={{ background: '#ffedd5', padding: '0.75rem', borderRadius: '50%', color: '#ea580c' }}>
              <FileText size={24} />
            </div>
          </div>
          <p style={{ fontSize: '0.75rem', color: '#c2410c', margin: '0.5rem 0 0 0' }}>
            จากใบเสร็จรับเงินที่ชำระแล้ว {paidInvoices.length} รายการ
          </p>
        </div>

        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #ffffff 0%, #fef2f2 100%)', border: '1px solid #fecaca', padding: '1.25rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>ยอดรอดำเนินการชำระ</p>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#dc2626', margin: '0.25rem 0 0 0' }}>
                {pendingTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
              </h3>
            </div>
            <div style={{ background: '#fee2e2', padding: '0.75rem', borderRadius: '50%', color: '#dc2626' }}>
              <FileText size={24} />
            </div>
          </div>
          <p style={{ fontSize: '0.75rem', color: '#991b1b', margin: '0.5rem 0 0 0' }}>
            ค้างชำระ {pendingInvoices.length} รายการ
          </p>
        </div>

        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%)', border: '1px solid #bae6fd', padding: '1.25rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>ลูกค้า & สายพันธุ์ส้ม</p>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0284c7', margin: '0.25rem 0 0 0' }}>
                {customers.length} / {products.length}
              </h3>
            </div>
            <div style={{ background: '#e0f2fe', padding: '0.75rem', borderRadius: '50%', color: '#0284c7' }}>
              <Users size={24} />
            </div>
          </div>
          <p style={{ fontSize: '0.75rem', color: '#0369a1', margin: '0.5rem 0 0 0' }}>
            ลูกค้าในระบบ / ชนิดส้ม
          </p>
        </div>
      </div>

      {/* QUICK ACTIONS BANNER */}
      <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', marginBottom: '2rem', boxShadow: 'var(--shadow-sm)' }}>
        <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
          ⚡ ทางลัดการทำรายการด่วน
        </h3>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => setCurrentPage('new-invoice')}>
            <Plus size={16} /> ออกใบเสร็จรับเงินใหม่
          </button>
          <button className="btn btn-outline" onClick={openAddCustomerModal}>
            <Plus size={16} /> เพิ่มลูกค้าใหม่
          </button>
          <button className="btn btn-outline" onClick={openAddProductModal}>
            <Plus size={16} /> เพิ่มสายพันธุ์ส้ม
          </button>
        </div>
      </div>
    </div>
  );
};
