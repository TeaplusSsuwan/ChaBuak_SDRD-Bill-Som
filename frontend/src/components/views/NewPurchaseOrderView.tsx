import React from 'react';
import { Customer, OrderItemDraft } from '../../types';
import { Plus, Trash2 } from 'lucide-react';
import { bahtText } from '../../utils/bahttext';

interface NewPurchaseOrderViewProps {
  customers: Customer[];
  poForm: {
    customerId: number | string;
    orderDate: string;
    deliveryDate: string;
    deliveryAddress: string;
    status: string;
    remarks: string;
    discount: number;
    vatRate: number;
  };
  setPoForm: React.Dispatch<React.SetStateAction<any>>;
  poItems: OrderItemDraft[];
  setPoItems: React.Dispatch<React.SetStateAction<OrderItemDraft[]>>;
  openAddOrderItemModal: (target?: string) => void;
  openEditOrderItemModal: (index: number, target?: string) => void;
  handleCreatePurchaseOrder: (e: React.FormEvent) => void;
  setCurrentPage: (page: string) => void;
}

export const NewPurchaseOrderView: React.FC<NewPurchaseOrderViewProps> = ({
  customers,
  poForm,
  setPoForm,
  poItems,
  setPoItems,
  openAddOrderItemModal,
  openEditOrderItemModal,
  handleCreatePurchaseOrder,
  setCurrentPage,
}) => {
  const subTotal = poItems.reduce((sum, item) => sum + (item.amount || 0), 0);
  const discountAmt = Number(poForm.discount) || 0;
  const afterDiscount = Math.max(0, subTotal - discountAmt);
  const vatRate = Number(poForm.vatRate) || 0;
  const vatAmount = vatRate > 0 ? (afterDiscount * vatRate) / 100 : 0;
  const grandTotal = afterDiscount + vatAmount;

  return (
    <div>
      <form onSubmit={handleCreatePurchaseOrder}>
        <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', marginBottom: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ margin: '0 0 1.25rem 0', fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
            1. ข้อมูลการสั่งซื้อสินค้า (Purchase Order Meta)
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">เลือกลูกค้า / ผู้สั่งซื้อ *</label>
              <select 
                value={poForm.customerId} 
                onChange={(e) => setPoForm({ ...poForm, customerId: Number(e.target.value) })}
                className="form-input"
                required
              >
                <option value="">-- กรุณาเลือกลูกค้า --</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">วันที่สั่งซื้อ / ทำรายการ *</label>
              <input 
                type="date" 
                value={poForm.orderDate} 
                onChange={(e) => setPoForm({ ...poForm, orderDate: e.target.value })}
                className="form-input"
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">กำหนดวันส่งมอบส้ม</label>
              <input 
                type="date" 
                value={poForm.deliveryDate} 
                onChange={(e) => setPoForm({ ...poForm, deliveryDate: e.target.value })}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">สถานะใบสั่งซื้อ (PO)</label>
              <select 
                value={poForm.status} 
                onChange={(e) => setPoForm({ ...poForm, status: e.target.value })}
                className="form-input"
              >
                <option value="PENDING">🟠 รอดำเนินการ (Pending)</option>
                <option value="APPROVED">🔵 อนุมัติการสั่งซื้อ (Approved)</option>
                <option value="DELIVERED">🟢 จัดส่งเรียบร้อยแล้ว (Delivered)</option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '1rem' }}>
            <label className="form-label">สถานที่จัดส่งสินค้า (ถ้าต่างจากที่อยู่ลูกค้า)</label>
            <input 
              type="text" 
              value={poForm.deliveryAddress} 
              onChange={(e) => setPoForm({ ...poForm, deliveryAddress: e.target.value })}
              className="form-input"
              placeholder="ระบุสถานที่จัดส่ง หรือคลังสินค้า..." 
            />
          </div>
        </div>

        {/* ORDER ITEMS TABLE */}
        <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', marginBottom: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
              2. รายการส้มสั่งซื้อ (คัดเกรดคุณภาพ C ถึง AAA)
            </h3>
            <button type="button" className="btn btn-primary" onClick={() => openAddOrderItemModal('po')}>
              <Plus size={16} /> เพิ่มรายการส้มคัดเกรด
            </button>
          </div>

          <div className="table-container" style={{ marginBottom: '1.25rem' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>#</th>
                  <th>รายละเอียดเกรดคุณภาพส้ม</th>
                  <th style={{ textAlign: 'right', width: '130px' }}>จำนวน (กก.)</th>
                  <th style={{ textAlign: 'right', width: '140px' }}>ราคา/กก. (฿)</th>
                  <th style={{ textAlign: 'right', width: '160px' }}>รวมเงิน (บาท)</th>
                  <th style={{ textAlign: 'center', width: '110px' }}>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {poItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      ยังไม่มีรายการส้ม กดปุ่ม "เพิ่มรายการส้มคัดเกรด" เพื่อเริ่มระบุน้ำหนักคัดเกรดส้ม
                    </td>
                  </tr>
                ) : (
                  poItems.map((item, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td style={{ fontWeight: 600 }}>{item.productName}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: '#ea580c' }}>
                        {item.weightKg.toLocaleString('th-TH', { minimumFractionDigits: 2 })} กก.
                      </td>
                      <td style={{ textAlign: 'right' }}>{item.pricePerKg.toFixed(2)} ฿</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>
                        {item.amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                      </td>
                      <td>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.35rem' }}>
                          <button type="button" className="btn btn-outline" style={{ padding: '0.25rem 0.45rem' }} onClick={() => openEditOrderItemModal(index, 'po')} title="แก้ไขน้ำหนัก">
                            ✏️
                          </button>
                          <button type="button" className="btn btn-outline" style={{ padding: '0.25rem 0.45rem', color: '#dc2626', borderColor: '#fecaca' }} onClick={() => setPoItems(poItems.filter((_, i) => i !== index))} title="ลบ">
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

          {/* CALCULATIONS & SUMMARY */}
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
            <div style={{ flex: 1, minWidth: '260px' }}>
              <div className="form-group">
                <label className="form-label">หมายเหตุการสั่งซื้อ (Remarks)</label>
                <textarea 
                  value={poForm.remarks} 
                  onChange={(e) => setPoForm({ ...poForm, remarks: e.target.value })}
                  className="form-textarea"
                  style={{ minHeight: '90px' }}
                  placeholder="เช่น ต้องการส้มผิวมัน หรือ ให้จัดส่งช่วงเช้า..." 
                />
              </div>
            </div>

            <div style={{ width: '320px', background: '#f8fafc', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.65rem', fontSize: '0.9rem' }}>
                <span>รวมเป็นเงิน (Subtotal):</span>
                <span style={{ fontWeight: 700 }}>{subTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem', fontSize: '0.9rem' }}>
                <span>ส่วนลด (Discount):</span>
                <input 
                  type="number" 
                  min="0" 
                  step="1" 
                  value={poForm.discount} 
                  onChange={(e) => setPoForm({ ...poForm, discount: parseFloat(e.target.value) || 0 })}
                  className="form-input" 
                  style={{ width: '100px', textAlign: 'right', padding: '0.2rem 0.4rem', fontSize: '0.85rem' }} 
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
                <span>ภาษีมูลค่าเพิ่ม (VAT):</span>
                <select 
                  value={poForm.vatRate} 
                  onChange={(e) => setPoForm({ ...poForm, vatRate: Number(e.target.value) })}
                  className="form-input"
                  style={{ width: '120px', padding: '0.2rem 0.4rem', fontSize: '0.85rem' }}
                >
                  <option value={0}>0% (ไม่คิด VAT)</option>
                  <option value={7}>7% (VAT 7%)</option>
                </select>
              </div>

              {vatRate > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.65rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <span>มูลค่าภาษี VAT ({vatRate}%):</span>
                  <span>{vatAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</span>
                </div>
              )}

              <div style={{ borderTop: '2px solid #cbd5e1', paddingTop: '0.75rem', marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>ยอดเงินสั่งซื้อรวมทั้งสิ้น:</span>
                <span style={{ fontWeight: 900, fontSize: '1.4rem', color: '#ea580c' }}>
                  {grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                </span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'right', marginTop: '0.25rem' }}>
                ({bahtText(grandTotal)})
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <button type="button" className="btn btn-outline" onClick={() => setCurrentPage('purchase-orders')}>
            ยกเลิก
          </button>
          <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.5rem', fontSize: '1rem' }}>
            บันทึกสร้างใบสั่งซื้อ (PO)
          </button>
        </div>
      </form>
    </div>
  );
};
