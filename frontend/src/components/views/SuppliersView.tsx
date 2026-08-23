import React, { useState } from 'react';
import { Supplier } from '../../types';
import { Search, Plus, Edit3, Trash2, Tractor, CreditCard, MapPin } from 'lucide-react';

interface SuppliersViewProps {
  suppliers: Supplier[];
  openAddSupplierModal: () => void;
  openEditSupplierModal: (supplier: Supplier) => void;
  deleteSupplier: (id: number) => void;
  setCurrentPage: (page: string) => void;
}

export const SuppliersView: React.FC<SuppliersViewProps> = ({
  suppliers,
  openAddSupplierModal,
  openEditSupplierModal,
  deleteSupplier,
  setCurrentPage,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.phone.includes(searchTerm) ||
    (s.address && s.address.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (s.bankName && s.bankName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (s.remarks && s.remarks.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalSuppliers = suppliers.length;
  const totalPurchasedAll = suppliers.reduce((sum, s) => sum + (s.totalPurchased || 0), 0);

  return (
    <div>
      {/* SUMMARY STATS BAR */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ background: 'linear-gradient(135deg, #ffffff 0%, #fff7ed 100%)', border: '1px solid #fed7aa', padding: '1.25rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>สวนส้ม / เกษตรกรคู่ค้าทั้งหมด</p>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ea580c', margin: '0.25rem 0 0 0' }}>
              {totalSuppliers} สวน
            </h3>
          </div>
          <div style={{ background: '#ffedd5', padding: '0.75rem', borderRadius: '50%', color: '#ea580c' }}>
            <Tractor size={24} />
          </div>
        </div>

        <div style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)', border: '1px solid #bbf7d0', padding: '1.25rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>ยอดรับซื้อส้มสะสมจากเกษตรกร</p>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#16a34a', margin: '0.25rem 0 0 0' }}>
              {totalPurchasedAll.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
            </h3>
          </div>
          <div style={{ background: '#dcfce7', padding: '0.75rem', borderRadius: '50%', color: '#16a34a' }}>
            <CreditCard size={24} />
          </div>
        </div>
      </div>

      {/* SEARCH AND ACTION BAR */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ position: 'relative', width: '320px' }}>
          <Search size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="ค้นหาชื่อสวน, เบอร์โทร, ธนาคาร..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
            className="form-input" 
            style={{ paddingLeft: '2.5rem' }} 
          />
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-outline" onClick={() => setCurrentPage('stock-intake')}>
            🚜 ไปหน้ารับซื้อส้ม (Intake)
          </button>
          <button className="btn btn-primary" onClick={openAddSupplierModal}>
            <Plus size={16} /> เพิ่มสวนส้ม / เกษตรกรใหม่
          </button>
        </div>
      </div>

      {/* SUPPLIERS DATA TABLE */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>#</th>
              <th>ชื่อสวนส้ม / เกษตรกรผู้ขาย</th>
              <th>เบอร์โทรศัพท์</th>
              <th>ที่ตั้งแปลงปลูก / ที่อยู่</th>
              <th>บัญชีรับโอนเงิน</th>
              <th style={{ textAlign: 'right' }}>รับซื้อสะสม (฿)</th>
              <th style={{ textAlign: 'center', width: '120px' }}>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {filteredSuppliers.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                  {searchTerm ? 'ไม่พบข้อมูลสวนส้มที่ตรงกับคำค้นหา' : 'ยังไม่มีข้อมูลสวนส้ม/เกษตรกรคู่ค้าในระบบ กดปุ่ม "เพิ่มสวนส้ม / เกษตรกรใหม่" เพื่อเริ่มต้น'}
                </td>
              </tr>
            ) : (
              filteredSuppliers.map((s, idx) => (
                <tr key={s.id}>
                  <td>{idx + 1}</td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{s.name}</div>
                    {s.remarks && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                        📌 {s.remarks}
                      </div>
                    )}
                  </td>
                  <td style={{ fontWeight: 600 }}>{s.phone}</td>
                  <td style={{ maxWidth: '240px' }}>
                    {s.address ? (
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.35rem', fontSize: '0.85rem' }}>
                        <MapPin size={14} style={{ color: 'var(--text-muted)', flexShrink: 0, marginTop: '0.2rem' }} />
                        <span>{s.address}</span>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>-</span>
                    )}
                  </td>
                  <td>
                    {s.bankAccount ? (
                      <div style={{ fontSize: '0.85rem' }}>
                        <span style={{ fontWeight: 600, color: '#0369a1' }}>{s.bankName || 'ธนาคาร'}</span>
                        <div style={{ color: '#475569', fontSize: '0.8rem' }}>{s.bankAccount}</div>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>ไม่ได้ระบุ</span>
                    )}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, color: (s.totalPurchased || 0) > 0 ? '#16a34a' : 'var(--text-muted)' }}>
                      {(s.totalPurchased || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                    </div>
                    {(s.intakeCount || 0) > 0 && (
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {s.intakeCount} รายการรับซื้อ
                      </div>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.35rem' }}>
                      <button 
                        className="btn btn-outline" 
                        style={{ padding: '0.25rem 0.45rem' }} 
                        onClick={() => openEditSupplierModal(s)} 
                        title="แก้ไขข้อมูลสวนส้ม"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button 
                        className="btn btn-outline" 
                        style={{ padding: '0.25rem 0.45rem', color: '#dc2626', borderColor: '#fecaca' }} 
                        onClick={() => deleteSupplier(s.id)} 
                        title="ลบข้อมูล"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
