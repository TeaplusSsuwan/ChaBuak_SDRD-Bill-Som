import React, { useState } from 'react';
import { PurchaseOrder } from '../../types';
import { Search, Plus, Printer, Trash2 } from 'lucide-react';

interface PurchaseOrdersViewProps {
  purchaseOrders: PurchaseOrder[];
  setCurrentPage: (page: string) => void;
  setSelectedPo: (po: PurchaseOrder) => void;
  updatePoStatus: (id: number, status: string) => void;
  deletePurchaseOrder: (id: number) => void;
}

export const PurchaseOrdersView: React.FC<PurchaseOrdersViewProps> = ({
  purchaseOrders,
  setCurrentPage,
  setSelectedPo,
  updatePoStatus,
  deletePurchaseOrder,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filteredPOs = purchaseOrders.filter(po => {
    const matchesSearch = po.poNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      po.customer?.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || po.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', width: '280px' }}>
            <Search size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="ค้นหาเลขใบสั่งซื้อ PO, ชื่อลูกค้า..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              className="form-input" 
              style={{ paddingLeft: '2.5rem' }} 
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-input" style={{ width: '160px' }}>
            <option value="ALL">สถานะทั้งหมด</option>
            <option value="PENDING">รอดำเนินการ (PENDING)</option>
            <option value="APPROVED">อนุมัติแล้ว (APPROVED)</option>
            <option value="DELIVERED">จัดส่งแล้ว (DELIVERED)</option>
            <option value="CANCELLED">ยกเลิก (CANCELLED)</option>
          </select>
        </div>
        <button className="btn btn-primary" onClick={() => setCurrentPage('new-po')}>
          <Plus size={16} /> สร้างใบสั่งของใหม่ (PO)
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '50px' }}>#</th>
              <th>เลขที่ PO</th>
              <th>ชื่อลูกค้า / ค้าส่ง</th>
              <th>วันที่สั่งซื้อ</th>
              <th>กำหนดส่งมอบ</th>
              <th style={{ textAlign: 'right' }}>จำนวนเงินรวม (฿)</th>
              <th style={{ textAlign: 'center' }}>สถานะ PO</th>
              <th style={{ textAlign: 'center', width: '180px' }}>พิมพ์ / จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {filteredPOs.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  ไม่พบรายการใบสั่งซื้อ (PO)
                </td>
              </tr>
            ) : (
              filteredPOs.map((po, idx) => (
                <tr key={po.id}>
                  <td>{idx + 1}</td>
                  <td style={{ fontWeight: 700, color: '#ea580c' }}>{po.poNo}</td>
                  <td style={{ fontWeight: 600 }}>{po.customer?.name}</td>
                  <td>{new Date(po.orderDate).toLocaleDateString('th-TH')}</td>
                  <td>{po.deliveryDate ? new Date(po.deliveryDate).toLocaleDateString('th-TH') : 'ตามตกลง'}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--text-main)' }}>
                    {po.grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <select 
                      value={po.status} 
                      onChange={(e) => updatePoStatus(po.id, e.target.value)}
                      style={{
                        padding: '0.2rem 0.5rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        border: 'none',
                        background: po.status === 'DELIVERED' ? '#dcfce7' : po.status === 'APPROVED' ? '#e0f2fe' : po.status === 'PENDING' ? '#fff7ed' : '#f1f5f9',
                        color: po.status === 'DELIVERED' ? '#15803d' : po.status === 'APPROVED' ? '#0369a1' : po.status === 'PENDING' ? '#c2410c' : '#475569',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="PENDING">🟠 รอดำเนินการ</option>
                      <option value="APPROVED">🔵 อนุมัติแล้ว</option>
                      <option value="DELIVERED">🟢 จัดส่งเรียบร้อย</option>
                      <option value="CANCELLED">⚪ ยกเลิก</option>
                    </select>
                  </td>
                  <td>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.35rem' }}>
                      <button 
                        className="btn btn-outline" 
                        style={{ padding: '0.25rem 0.55rem', fontSize: '0.75rem', gap: '0.25rem' }} 
                        onClick={() => {
                          setSelectedPo(po);
                          setCurrentPage('print-po-view');
                        }}
                        title="พิมพ์ใบสั่งซื้อ/สั่งของ"
                      >
                        <Printer size={14} /> พิมพ์ใบสั่งของ
                      </button>
                      <button 
                        className="btn btn-outline" 
                        style={{ padding: '0.25rem 0.45rem', color: '#dc2626', borderColor: '#fecaca' }} 
                        onClick={() => deletePurchaseOrder(po.id)}
                        title="ลบ"
                      >
                        <Trash2 size={14} />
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
