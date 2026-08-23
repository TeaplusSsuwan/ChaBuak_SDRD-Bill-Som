import React, { useState } from 'react';
import { Customer, OrderItemDraft } from '../../types';
import { Plus, Trash2, Sparkles } from 'lucide-react';
import { bahtText } from '../../utils/bahttext';

interface NewInvoiceViewProps {
  customers: Customer[];
  invoiceForm: {
    customerId: number | string;
    issueDate: string;
    dueDate: string;
    status: string;
    remarks: string;
    discount: number;
    vatRate: number;
  };
  setInvoiceForm: React.Dispatch<React.SetStateAction<any>>;
  invoiceItems: OrderItemDraft[];
  setInvoiceItems: React.Dispatch<React.SetStateAction<OrderItemDraft[]>>;
  openAddOrderItemModal: (target?: string) => void;
  openEditOrderItemModal: (index: number, target?: string) => void;
  handleCreateInvoice: (e: React.FormEvent, waxingData?: any) => void;
  setCurrentPage: (page: string) => void;
}

export const NewInvoiceView: React.FC<NewInvoiceViewProps> = ({
  customers,
  invoiceForm,
  setInvoiceForm,
  invoiceItems,
  setInvoiceItems,
  openAddOrderItemModal,
  openEditOrderItemModal,
  handleCreateInvoice,
  setCurrentPage,
}) => {
  // Count total baskets from all invoice items
  const totalBasketsInBill = invoiceItems.reduce((sum, item) => sum + (item.baskets || 0), 0);

  // Waxing calculation state for basket orders
  const [includeWaxFee, setIncludeWaxFee] = useState<boolean>(totalBasketsInBill > 0);
  const [waxRate, setWaxRate] = useState<string>('2');
  const [paperRate, setPaperRate] = useState<string>('2');
  const [transportFee, setTransportFee] = useState<string>('500');

  // Calculations
  const itemsSubTotal = invoiceItems.reduce((sum, item) => sum + (item.amount || 0), 0);

  const wRate = parseFloat(waxRate) || 0;
  const pRate = parseFloat(paperRate) || 0;
  const tFee = parseFloat(transportFee) || 0;

  const waxAmount = includeWaxFee ? parseFloat((totalBasketsInBill * wRate).toFixed(2)) : 0;
  const paperAmount = includeWaxFee ? parseFloat((totalBasketsInBill * pRate).toFixed(2)) : 0;
  const finalTransportFee = includeWaxFee ? tFee : 0;
  const waxTotal = parseFloat((waxAmount + paperAmount + finalTransportFee).toFixed(2));

  const subTotal = parseFloat((itemsSubTotal + waxTotal).toFixed(2));
  const discountAmt = Number(invoiceForm.discount) || 0;
  const afterDiscount = Math.max(0, subTotal - discountAmt);
  const vatRate = Number(invoiceForm.vatRate) || 0;
  const vatAmount = vatRate > 0 ? (afterDiscount * vatRate) / 100 : 0;
  const grandTotal = parseFloat((afterDiscount + vatAmount).toFixed(2));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const waxingData = includeWaxFee ? {
      waxBaskets: totalBasketsInBill,
      waxRate: wRate,
      waxAmount,
      paperRate: pRate,
      paperAmount,
      transportFee: finalTransportFee,
      waxTotal,
    } : undefined;

    handleCreateInvoice(e, waxingData);
  };

  return (
    <div>
      <form onSubmit={onSubmit}>
        <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', marginBottom: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ margin: '0 0 1.25rem 0', fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
            1. ข้อมูลทั่วไปของใบเสร็จรับเงิน
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">เลือกลูกค้า / ผู้สั่งซื้อ *</label>
              <select 
                value={invoiceForm.customerId} 
                onChange={(e) => setInvoiceForm({ ...invoiceForm, customerId: Number(e.target.value) })}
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
              <label className="form-label">วันที่ออกเอกสาร *</label>
              <input 
                type="date" 
                value={invoiceForm.issueDate} 
                onChange={(e) => setInvoiceForm({ ...invoiceForm, issueDate: e.target.value })}
                className="form-input"
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">กำหนดชำระเงิน / ครบกำหนด *</label>
              <input 
                type="date" 
                value={invoiceForm.dueDate} 
                onChange={(e) => setInvoiceForm({ ...invoiceForm, dueDate: e.target.value })}
                className="form-input"
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">สถานะการชำระเงิน</label>
              <select 
                value={invoiceForm.status} 
                onChange={(e) => setInvoiceForm({ ...invoiceForm, status: e.target.value })}
                className="form-input"
              >
                <option value="UNPAID">🔴 ค้างชำระ (Unpaid)</option>
                <option value="PAID">🟢 ชำระเงินแล้ว (Paid)</option>
              </select>
            </div>
          </div>
        </div>

        {/* ORDER ITEMS TABLE */}
        <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', marginBottom: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
                2. รายการขายส้ม (คิดตามเกรดคุณภาพ เบอร์ 2-7 และ ปัด)
              </h3>
              {totalBasketsInBill > 0 && (
                <span style={{ fontSize: '0.85rem', color: '#0369a1', fontWeight: 700 }}>
                  🧺 จำนวนตะกร้ารวมในบิลนี้: {totalBasketsInBill} ตะกร้า
                </span>
              )}
            </div>
            <button type="button" className="btn btn-primary" onClick={() => openAddOrderItemModal('invoice')}>
              <Plus size={16} /> เพิ่มรายการส้มคัดเกรด
            </button>
          </div>

          <div className="table-container" style={{ marginBottom: '1.25rem' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>#</th>
                  <th>รายละเอียดเกรดคุณภาพส้ม</th>
                  <th style={{ textAlign: 'center', width: '130px' }}>จำนวนตะกร้า</th>
                  <th style={{ textAlign: 'right', width: '130px' }}>น้ำหนัก (กก.)</th>
                  <th style={{ textAlign: 'right', width: '130px' }}>ราคา/กก. (฿)</th>
                  <th style={{ textAlign: 'right', width: '150px' }}>รวมเงิน (บาท)</th>
                  <th style={{ textAlign: 'center', width: '90px' }}>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {invoiceItems.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      ยังไม่มีรายการส้ม กดปุ่ม "เพิ่มรายการส้มคัดเกรด" เพื่อเริ่มระบุน้ำหนักคัดเกรดส้ม
                    </td>
                  </tr>
                ) : (
                  invoiceItems.map((item, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td style={{ fontWeight: 600 }}>{item.productName}</td>
                      <td style={{ textAlign: 'center' }}>
                        {item.baskets && item.baskets > 0 ? (
                          <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '0.2rem 0.5rem', borderRadius: '4px', fontWeight: 700, fontSize: '0.85rem' }}>
                            {item.baskets} ตะกร้า {item.remainderKg && item.remainderKg > 0 ? `+ ${item.remainderKg} กก.` : ''}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>-</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: '#ea580c' }}>
                        {item.weightKg.toLocaleString('th-TH', { minimumFractionDigits: 2 })} กก.
                      </td>
                      <td style={{ textAlign: 'right' }}>{item.pricePerKg.toFixed(2)} ฿</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>
                        {item.amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                      </td>
                      <td>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.35rem' }}>
                          <button type="button" className="btn btn-outline" style={{ padding: '0.25rem 0.45rem' }} onClick={() => openEditOrderItemModal(index, 'invoice')} title="แก้ไขน้ำหนัก">
                            ✏️
                          </button>
                          <button type="button" className="btn btn-outline" style={{ padding: '0.25rem 0.45rem', color: '#dc2626', borderColor: '#fecaca' }} onClick={() => setInvoiceItems(invoiceItems.filter((_, i) => i !== index))} title="ลบ">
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

          {/* WAXING & TRANSPORT FEE CARD FOR BASKET PURCHASES */}
          <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 'var(--radius-md)', padding: '1.25rem', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: includeWaxFee ? '1rem' : '0', flexWrap: 'wrap', gap: '0.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', margin: 0 }}>
                <input 
                  type="checkbox" 
                  checked={includeWaxFee} 
                  onChange={(e) => setIncludeWaxFee(e.target.checked)} 
                  style={{ width: '18px', height: '18px', accentColor: '#ea580c' }}
                />
                <span style={{ fontWeight: 800, color: '#ea580c', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Sparkles size={18} /> คิดค่าบริการแว็กซ์ส้ม / ค่ากระดาษ / ค่ารถ (สำหรับระบบตะกร้า)
                </span>
              </label>
              {includeWaxFee && (
                <span style={{ fontSize: '0.85rem', color: '#166534', fontWeight: 700, background: '#dcfce7', padding: '0.2rem 0.6rem', borderRadius: '4px' }}>
                  คำนวณจาก {totalBasketsInBill} ตะกร้า
                </span>
              )}
            </div>

            {includeWaxFee && (
              <div style={{ overflowX: 'auto', marginTop: '0.75rem' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', background: '#ffffff', border: '1px solid #cbd5e1' }}>
                  <thead>
                    <tr style={{ textAlign: 'center', fontWeight: 700, fontSize: '0.9rem' }}>
                      <th colSpan={2} style={{ background: '#dcfce7', color: '#166534', padding: '8px', borderRight: '1px solid #cbd5e1', borderBottom: '1px solid #cbd5e1' }}>
                        ค่าร่อน/แว๊กซ์
                      </th>
                      <th colSpan={2} style={{ background: '#f3e8ff', color: '#6b21a8', padding: '8px', borderRight: '1px solid #cbd5e1', borderBottom: '1px solid #cbd5e1' }}>
                        ค่ากระดาษ
                      </th>
                      <th style={{ background: '#ffedd5', color: '#9a3412', padding: '8px', borderRight: '1px solid #cbd5e1', borderBottom: '1px solid #cbd5e1', width: '130px' }}>
                        ค่ารถ
                      </th>
                      <th style={{ background: '#fef08a', color: '#854d0e', padding: '8px', borderBottom: '1px solid #cbd5e1', width: '150px' }}>
                        รวมเงินค่าแว๊กซ์
                      </th>
                    </tr>
                    <tr style={{ background: '#f8fafc', fontSize: '0.75rem', color: 'var(--text-muted)', borderBottom: '1px solid #cbd5e1' }}>
                      <th style={{ padding: '4px', textAlign: 'center', width: '110px' }}>อัตรา/ตะกร้า (฿)</th>
                      <th style={{ padding: '4px', textAlign: 'right', width: '130px', borderRight: '1px solid #cbd5e1' }}>จำนวนเงิน (฿)</th>
                      <th style={{ padding: '4px', textAlign: 'center', width: '110px' }}>อัตรา/ตะกร้า (฿)</th>
                      <th style={{ padding: '4px', textAlign: 'right', width: '130px', borderRight: '1px solid #cbd5e1' }}>จำนวนเงิน (฿)</th>
                      <th style={{ padding: '4px', textAlign: 'center', borderRight: '1px solid #cbd5e1' }}>กรอกตามจริง</th>
                      <th style={{ padding: '4px', textAlign: 'right' }}>ยอดสุทธิ</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      {/* WAXING RATE & AMOUNT */}
                      <td style={{ padding: '8px', textAlign: 'center', background: '#f0fdf4' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.2rem' }}>
                          <input 
                            type="number" 
                            step="0.5" 
                            value={waxRate} 
                            onChange={(e) => setWaxRate(e.target.value)} 
                            className="form-input" 
                            style={{ width: '60px', textAlign: 'center', fontWeight: 700, padding: '0.25rem' }} 
                          />
                          <span style={{ fontSize: '0.8rem' }}>฿</span>
                        </div>
                      </td>
                      <td style={{ padding: '8px', textAlign: 'right', background: '#f0fdf4', fontWeight: 800, fontSize: '1rem', color: '#166534', borderRight: '1px solid #cbd5e1' }}>
                        {waxAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </td>

                      {/* PAPER RATE & AMOUNT */}
                      <td style={{ padding: '8px', textAlign: 'center', background: '#faf5ff' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.2rem' }}>
                          <input 
                            type="number" 
                            step="0.5" 
                            value={paperRate} 
                            onChange={(e) => setPaperRate(e.target.value)} 
                            className="form-input" 
                            style={{ width: '60px', textAlign: 'center', fontWeight: 700, padding: '0.25rem' }} 
                          />
                          <span style={{ fontSize: '0.8rem' }}>฿</span>
                        </div>
                      </td>
                      <td style={{ padding: '8px', textAlign: 'right', background: '#faf5ff', fontWeight: 800, fontSize: '1rem', color: '#6b21a8', borderRight: '1px solid #cbd5e1' }}>
                        {paperAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </td>

                      {/* TRANSPORT FEE */}
                      <td style={{ padding: '8px', textAlign: 'center', background: '#fff7ed', borderRight: '1px solid #cbd5e1' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.2rem' }}>
                          <input 
                            type="number" 
                            step="10" 
                            value={transportFee} 
                            onChange={(e) => setTransportFee(e.target.value)} 
                            className="form-input" 
                            style={{ width: '75px', textAlign: 'center', fontWeight: 800, color: '#c2410c', padding: '0.25rem' }} 
                          />
                          <span style={{ fontSize: '0.8rem' }}>฿</span>
                        </div>
                      </td>

                      {/* GRAND TOTAL */}
                      <td style={{ padding: '8px 12px', textAlign: 'right', background: '#fef08a', fontWeight: 900, fontSize: '1.25rem', color: '#dc2626' }}>
                        {waxTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* CALCULATIONS & SUMMARY */}
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
            <div style={{ flex: 1, minWidth: '260px' }}>
              <div className="form-group">
                <label className="form-label">หมายเหตุการสั่งซื้อ / เงื่อนไขชำระเงิน</label>
                <textarea 
                  value={invoiceForm.remarks} 
                  onChange={(e) => setInvoiceForm({ ...invoiceForm, remarks: e.target.value })}
                  className="form-textarea"
                  style={{ minHeight: '90px' }}
                  placeholder="เช่น มารับส้มเองที่หน้าสวน หรือ ชำระสดทันที..." 
                />
              </div>
            </div>

            <div style={{ width: '340px', background: '#f8fafc', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                <span>ค่าส้มรวม (Fruit Subtotal):</span>
                <span style={{ fontWeight: 600 }}>{itemsSubTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</span>
              </div>

              {includeWaxFee && waxTotal > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem', color: '#b45309' }}>
                  <span>ค่าบริการแว็กซ์/รถ (Wax & Transport):</span>
                  <span style={{ fontWeight: 700 }}>+{waxTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.65rem', fontSize: '0.9rem', borderTop: '1px dashed #cbd5e1', paddingTop: '0.4rem' }}>
                <span style={{ fontWeight: 700 }}>รวมเป็นเงิน (Subtotal):</span>
                <span style={{ fontWeight: 700 }}>{subTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem', fontSize: '0.9rem' }}>
                <span>ส่วนลด (Discount):</span>
                <input 
                  type="number" 
                  min="0" 
                  step="1" 
                  value={invoiceForm.discount} 
                  onChange={(e) => setInvoiceForm({ ...invoiceForm, discount: parseFloat(e.target.value) || 0 })}
                  className="form-input" 
                  style={{ width: '100px', textAlign: 'right', padding: '0.2rem 0.4rem', fontSize: '0.85rem' }} 
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
                <span>ภาษีมูลค่าเพิ่ม (VAT):</span>
                <select 
                  value={invoiceForm.vatRate} 
                  onChange={(e) => setInvoiceForm({ ...invoiceForm, vatRate: Number(e.target.value) })}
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
                <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-main)' }}>ยอดเงินสุทธิ:</span>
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
          <button type="button" className="btn btn-outline" onClick={() => setCurrentPage('invoices')}>
            ยกเลิก
          </button>
          <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.5rem', fontSize: '1rem' }}>
            บันทึกออกใบเสร็จรับเงิน
          </button>
        </div>
      </form>
    </div>
  );
};
