import React, { useState } from 'react';
import { Invoice } from '../../types';
import { Search, Plus, Printer, Trash2, ShoppingBag } from 'lucide-react';

interface InvoicesViewProps {
  invoices: Invoice[];
  setCurrentPage: (page: string) => void;
  setSelectedInvoice: (invoice: Invoice) => void;
  updateInvoiceStatus: (id: number, status: string) => void;
  deleteInvoice: (id: number) => void;
  setPrintDocFormat?: (format: 'RECEIPT' | 'PO') => void;
}

export const InvoicesView: React.FC<InvoicesViewProps> = ({
  invoices,
  setCurrentPage,
  setSelectedInvoice,
  updateInvoiceStatus,
  deleteInvoice,
  setPrintDocFormat,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = inv.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.customer?.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateVal?: string | Date) => {
    if (!dateVal) return '-';
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return String(dateVal);
    return d.toLocaleDateString('th-TH');
  };

  const handlePrint = (inv: Invoice, format: 'RECEIPT' | 'PO') => {
    if (setPrintDocFormat) {
      setPrintDocFormat(format);
    }
    setSelectedInvoice(inv);
    setCurrentPage('print-view');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', width: '280px' }}>
            <Search size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="ค้นหาเลขบิล, ชื่อลูกค้า..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              className="form-input" 
              style={{ paddingLeft: '2.5rem' }} 
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-input" style={{ width: '160px' }}>
            <option value="ALL">สถานะทั้งหมด</option>
            <option value="UNPAID">ค้างชำระ</option>
            <option value="PAID">ชำระเงินแล้ว</option>
            <option value="CANCELLED">ยกเลิก</option>
          </select>
        </div>
        <button className="btn btn-primary" onClick={() => setCurrentPage('new-invoice')}>
          <Plus size={16} /> ออกใบเสร็จรับเงินใหม่
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>#</th>
              <th>เลขที่ใบเสร็จ</th>
              <th>ลูกค้า / ค้าส่ง</th>
              <th>วันที่ออกเอกสาร</th>
              <th style={{ textAlign: 'right' }}>จำนวนเงินรวม (฿)</th>
              <th style={{ textAlign: 'center' }}>สถานะการชำระเงิน</th>
              <th style={{ textAlign: 'center', width: '250px' }}>พิมพ์ / จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {filteredInvoices.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  ไม่พบรายการใบเสร็จรับเงิน
                </td>
              </tr>
            ) : (
              filteredInvoices.map((inv, idx) => {
                const isPaid = inv.status === 'PAID';
                const rawDate = inv.issueDate || (inv as any).invoiceDate || (inv as any).createdAt;

                return (
                  <tr key={inv.id}>
                    <td>{idx + 1}</td>
                    <td style={{ fontWeight: 700, color: '#ea580c' }}>{inv.invoiceNo}</td>
                    <td style={{ fontWeight: 600 }}>{inv.customer?.name}</td>
                    <td>{formatDate(rawDate)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--text-main)' }}>
                      {inv.grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <select 
                        value={inv.status} 
                        onChange={(e) => updateInvoiceStatus(inv.id, e.target.value)}
                        style={{
                          padding: '0.2rem 0.5rem',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          border: 'none',
                          background: inv.status === 'PAID' ? '#dcfce7' : inv.status === 'UNPAID' ? '#fee2e2' : '#f1f5f9',
                          color: inv.status === 'PAID' ? '#15803d' : inv.status === 'UNPAID' ? '#b91c1c' : '#475569',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="UNPAID">🔴 ค้างชำระ</option>
                        <option value="PAID">🟢 ชำระเงินแล้ว</option>
                        <option value="CANCELLED">⚪ ยกเลิก</option>
                      </select>
                    </td>
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.35rem', flexWrap: 'nowrap', alignItems: 'center' }}>
                        {/* RECEIPT PRINT BUTTON (DISABLED IF UNPAID, ACTIVE GREEN IF PAID) */}
                        <button 
                          className="btn btn-outline" 
                          disabled={!isPaid}
                          style={{ 
                            padding: '0.25rem 0.45rem', 
                            fontSize: '0.75rem', 
                            gap: '0.2rem',
                            background: isPaid ? '#f0fdf4' : '#f1f5f9',
                            color: isPaid ? '#15803d' : '#94a3b8',
                            borderColor: isPaid ? '#bbf7d0' : '#cbd5e1',
                            cursor: isPaid ? 'pointer' : 'not-allowed',
                            opacity: isPaid ? 1 : 0.5,
                            fontWeight: isPaid ? 600 : 400
                          }} 
                          onClick={() => {
                            if (isPaid) {
                              handlePrint(inv, 'RECEIPT');
                            }
                          }}
                          title={!isPaid ? 'ยังกดพิมพ์ใบเสร็จไม่ได้เนื่องจากค้างชำระ' : 'พิมพ์ใบเสร็จรับเงิน (Receipt)'}
                        >
                          <Printer size={13} /> พิมพ์ใบเสร็จ
                        </button>

                        {/* PO PRINT BUTTON (ALWAYS ACTIVE BLUE - OPENS DIRECTLY IN PO MODE) */}
                        <button 
                          className="btn btn-outline" 
                          style={{ 
                            padding: '0.25rem 0.5rem', 
                            fontSize: '0.75rem', 
                            gap: '0.2rem',
                            background: '#eff6ff',
                            color: '#0284c7',
                            borderColor: '#bae6fd',
                            cursor: 'pointer',
                            fontWeight: 700
                          }} 
                          onClick={() => {
                            handlePrint(inv, 'PO');
                          }}
                          title="พิมพ์ใบสั่งซื้อ / ใบสั่งของ (PO)"
                        >
                          <ShoppingBag size={13} /> พิมพ์ใบสั่งของ
                        </button>

                        {/* DELETE BUTTON */}
                        <button 
                          className="btn btn-outline" 
                          style={{ padding: '0.25rem 0.45rem', color: '#dc2626', borderColor: '#fecaca' }} 
                          onClick={() => deleteInvoice(inv.id)}
                          title="ลบ"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
