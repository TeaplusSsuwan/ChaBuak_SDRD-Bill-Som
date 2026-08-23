import React from 'react';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  FileText, 
  Settings, 
  X,
  Boxes,
  Truck,
  Tractor,
  Sparkles
} from 'lucide-react';
import { OrangeIcon } from '../common/OrangeIcon';

interface SidebarProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  setCurrentPage,
  mobileMenuOpen,
  setMobileMenuOpen,
}) => {
  const menuItems = [
    { id: 'dashboard', label: 'แผงควบคุม (Dashboard)', icon: LayoutDashboard },
    { id: 'stock', label: 'สต็อกส้มในคลัง (Inventory)', icon: Boxes },
    { id: 'stock-intake', label: 'รับซื้อส้มเข้าคลัง (Intake)', icon: Truck },
    { id: 'waxing', label: 'บริการแว็กซ์ส้ม (Waxing)', icon: Sparkles },
    { id: 'suppliers', label: 'สวนส้ม / เกษตรกรผู้ขาย', icon: Tractor },
    { id: 'invoices', label: 'ใบเสร็จรับเงิน (Invoices)', icon: FileText },
    { id: 'customers', label: 'ลูกค้า / ค้าส่ง (Customers)', icon: Users },
    { id: 'products', label: 'สายพันธุ์ส้ม (Varieties)', icon: Package },
    { id: 'settings', label: 'ตั้งค่าร้าน / บริษัท', icon: Settings },
  ];

  return (
    <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <OrangeIcon style={{ width: 32, height: 32 }} />
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: '#ea580c' }}>Bill-Som</h2>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ระบบจัดการสวนส้มชาบวก</span>
          </div>
        </div>
        <button 
          className="mobile-toggle" 
          style={{ display: mobileMenuOpen ? 'block' : 'none' }}
          onClick={() => setMobileMenuOpen(false)}
        >
          <X size={20} />
        </button>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id || 
            (item.id === 'invoices' && (currentPage === 'new-invoice' || currentPage === 'print-view')) ||
            (item.id === 'stock-intake' && currentPage === 'print-intake') ||
            (item.id === 'waxing' && currentPage === 'print-waxing');
          return (
            <button
              key={item.id}
              onClick={() => {
                setCurrentPage(item.id);
                setMobileMenuOpen(false);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                border: 'none',
                background: isActive ? 'var(--primary-light)' : 'transparent',
                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                fontWeight: isActive ? 700 : 500,
                cursor: 'pointer',
                textAlign: 'left',
                width: '100%',
                transition: 'var(--transition)'
              }}
            >
              <Icon size={18} />
              <span style={{ fontSize: '0.9rem' }}>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};
