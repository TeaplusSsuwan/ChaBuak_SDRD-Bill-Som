import React, { useState, useEffect } from 'react';
import { Invoice, CompanySettings } from '../../types';
import { ArrowLeft, Printer, FileText, ShoppingBag } from 'lucide-react';
import { OrangeIcon } from '../common/OrangeIcon';
import { getGradeBadge } from '../../constants/grades';
import { bahtText } from '../../utils/bahttext';

interface PrintInvoiceViewProps {
  selectedInvoice: Invoice | null;
  companySettings: CompanySettings;
  setCurrentPage: (page: string) => void;
  initialFormat?: 'RECEIPT' | 'PO';
}

export const PrintInvoiceView: React.FC<PrintInvoiceViewProps> = ({
  selectedInvoice,
  companySettings,
  setCurrentPage,
  initialFormat = 'RECEIPT',
}) => {
  if (!selectedInvoice) return null;

  const isPaid = selectedInvoice.status === 'PAID';

  // If unpaid, strictly enforce PO format
  const [docFormat, setDocFormat] = useState<'RECEIPT' | 'PO'>(
    !isPaid ? 'PO' : initialFormat
  );

  useEffect(() => {
    if (!isPaid) {
      setDocFormat('PO');
    } else if (initialFormat) {
      setDocFormat(initialFormat);
    }
  }, [initialFormat, selectedInvoice, isPaid]);

  const isPo = docFormat === 'PO';

  const formatDate = (dateVal?: string | Date) => {
    if (!dateVal) return '-';
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return String(dateVal);
    return d.toLocaleDateString('th-TH');
  };

  const invAny = selectedInvoice as any;
  const rawIssueDate = selectedInvoice.issueDate || invAny.invoiceDate || invAny.createdAt;
  const rawDueDate = selectedInvoice.dueDate || selectedInvoice.issueDate || invAny.createdAt;

  return (
    <div>
      {/* NO-PRINT CONTROLS BAR */}
      <div className="no-print" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <button className="btn btn-outline" onClick={() => setCurrentPage('invoices')}>
          <ArrowLeft size={16} /> ย้อนกลับไปหน้ารายการใบเสร็จ
        </button>

        {/* DOCUMENT FORMAT TOGGLE SWITCH */}
        <div style={{ display: 'flex', background: '#e2e8f0', padding: '0.25rem', borderRadius: 'var(--radius-md)', gap: '0.25rem' }}>
          {/* RECEIPT FORMAT TAB - DISABLED IF UNPAID */}
          <button
            type="button"
            className={!isPo ? "btn btn-primary" : "btn btn-outline"}
            disabled={!isPaid}
            style={{ 
              padding: '0.35rem 0.85rem', 
              fontSize: '0.85rem', 
              border: 'none',
              opacity: !isPaid ? 0.45 : 1,
              cursor: !isPaid ? 'not-allowed' : 'pointer',
              background: !isPaid ? '#cbd5e1' : undefined,
              color: !isPaid ? '#64748b' : undefined
            }}
            onClick={() => {
              if (isPaid) setDocFormat('RECEIPT');
            }}
            title={!isPaid ? 'ไม่สามารถเลือกรูปแบบใบเสร็จรับเงินได้เนื่องจากยังเป็นสถานะค้างชำระ' : 'รูปแบบใบเสร็จรับเงิน (Receipt)'}
          >
            <FileText size={15} /> 🧾 รูปแบบใบเสร็จรับเงิน (Receipt)
          </button>

          {/* PO FORMAT TAB - ALWAYS ACTIVE */}
          <button
            type="button"
            className={isPo ? "btn btn-primary" : "btn btn-outline"}
            style={{ 
              padding: '0.35rem 0.85rem', 
              fontSize: '0.85rem', 
              border: 'none', 
              background: isPo ? '#0284c7' : 'transparent', 
              borderColor: isPo ? '#0284c7' : 'transparent', 
              color: isPo ? '#ffffff' : 'inherit' 
            }}
            onClick={() => setDocFormat('PO')}
          >
            <ShoppingBag size={15} /> 📄 รูปแบบใบสั่งซื้อ / ใบสั่งของ (PO)
          </button>
        </div>

        <button className="btn btn-primary" onClick={() => window.print()}>
          <Printer size={16} /> {isPo ? 'สั่งพิมพ์ใบสั่งของ (Print PO)' : 'สั่งพิมพ์ใบเสร็จรับเงิน (Print Receipt)'}
        </button>
      </div>

      <div className="receipt-paper">
        {/* RECEIPT / PO HEADER */}
        <div className="receipt-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <OrangeIcon style={{ width: 28, height: 28 }} />
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#ea580c', margin: 0 }}>
                {companySettings.companyName}
              </h2>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#475569', maxWidth: '420px', lineHeight: 1.4 }}>
              {companySettings.address}
            </p>
            <p style={{ fontSize: '0.85rem', color: '#475569', marginTop: '0.25rem' }}>
              <strong>โทร:</strong> {companySettings.phone} {companySettings.email && `| อีเมล: ${companySettings.email}`}
            </p>
            {companySettings.taxId && (
              <p style={{ fontSize: '0.85rem', color: '#475569' }}>
                <strong>เลขประจำตัวผู้เสียภาษี:</strong> {companySettings.taxId}
              </p>
            )}
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="receipt-title" style={{ color: isPo ? '#0f172a' : '#ea580c' }}>
              {isPo ? 'ใบสั่งซื้อ / ใบสั่งของ' : 'ใบเสร็จรับเงิน'}
            </div>
            <div style={{ fontSize: '0.85rem', color: isPo ? '#0369a1' : '#ea580c', fontWeight: 600 }}>
              {isPo ? 'PURCHASE ORDER' : 'RECEIPT'}
            </div>
            <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '0.5rem' }}>
              <p><strong>{isPo ? 'เลขที่ PO:' : 'เลขที่ / No.:'}</strong> {isPo ? selectedInvoice.invoiceNo.replace('INV-', 'PO-') : selectedInvoice.invoiceNo}</p>
              <p><strong>วันที่ / Date:</strong> {formatDate(rawIssueDate)}</p>
              {isPo && <p><strong>กำหนดส่งมอบ / Delivery:</strong> {formatDate(rawDueDate)}</p>}
            </div>
          </div>
        </div>

        {/* CUSTOMER & DOCUMENT META */}
        <div className="receipt-meta-grid">
          <div className="receipt-meta-block">
            <h3 style={{ fontSize: '0.95rem', borderBottom: '1px solid #cbd5e1', paddingBottom: '0.25rem', marginBottom: '0.5rem', fontWeight: 600 }}>
              {isPo ? 'ผู้สั่งซื้อ / ค้าส่ง (Customer)' : 'ได้รับเงินจาก / Customer'}
            </h3>
            <p><strong>ชื่อลูกค้า:</strong> {selectedInvoice.customer?.name}</p>
            <p><strong>เบอร์โทร:</strong> {selectedInvoice.customer?.phone}</p>
            <p><strong>ที่อยู่:</strong> {selectedInvoice.customer?.address}</p>
            {selectedInvoice.customer?.taxId && <p><strong>เลขประจำตัวผู้เสียภาษี:</strong> {selectedInvoice.customer?.taxId}</p>}
          </div>
          <div className="receipt-meta-block" style={{ textAlign: 'right' }}>
            <h3 style={{ fontSize: '0.95rem', borderBottom: '1px solid #cbd5e1', paddingBottom: '0.25rem', marginBottom: '0.5rem', fontWeight: 600 }}>
              {isPo ? 'สถานที่จัดส่ง / เงื่อนไข' : 'รายละเอียดการชำระเงิน'}
            </h3>
            <p>
              <strong>สถานะ:</strong>{' '}
              <span style={{ color: selectedInvoice.status === 'PAID' ? '#16a34a' : '#dc2626', fontWeight: 700 }}>
                {selectedInvoice.status === 'PAID' ? 'ชำระเงินเรียบร้อยแล้ว (PAID)' : 'ค้างชำระ (UNPAID)'}
              </span>
            </p>
            {selectedInvoice.remarks && <p style={{ marginTop: '0.25rem', fontStyle: 'italic' }}><strong>หมายเหตุ:</strong> {selectedInvoice.remarks}</p>}
          </div>
        </div>

        {/* ITEMS TABLE WITH ENHANCED THAI ORANGE GRADE DISPLAY */}
        <table className="receipt-table">
          <thead>
            <tr>
              <th className="center" style={{ width: '40px' }}>#</th>
              <th>รายการสินค้า / Description</th>
              <th className="center" style={{ width: '130px' }}>เกรดคุณภาพ</th>
              <th className="number" style={{ width: '110px' }}>จำนวน (กก.)</th>
              <th className="number" style={{ width: '130px' }}>ราคา/หน่วย (฿)</th>
              <th className="number" style={{ width: '140px' }}>มูลค่า (บาท)</th>
            </tr>
          </thead>
          <tbody>
            {selectedInvoice.items.map((item, idx) => {
              const match = item.productName.match(/\[เกรด\s*([^\]]+)\]/i);
              const gradeCode = match ? match[1].trim() : null;
              const badge = gradeCode ? getGradeBadge(gradeCode) : null;
              const cleanName = item.productName.replace(/\[เกรด\s*[^\]]+\]/i, '').trim();

              return (
                <tr key={idx}>
                  <td className="center">{idx + 1}</td>
                  <td style={{ fontWeight: 600 }}>{cleanName}</td>
                  <td className="center">
                    {badge ? (
                      <span style={{ 
                        background: badge.badgeBg, 
                        color: badge.badgeColor, 
                        padding: '0.15rem 0.5rem', 
                        borderRadius: '4px', 
                        fontWeight: 800, 
                        fontSize: '0.75rem',
                        display: 'inline-block'
                      }}>
                        {badge.code === 'ปัด' ? 'เกรดปัด' : `เบอร์ ${badge.code}`}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>-</span>
                    )}
                  </td>
                  <td className="number" style={{ fontWeight: 700, color: '#ea580c' }}>
                    {item.weightKg.toFixed(2)}
                  </td>
                  <td className="number">{item.pricePerKg.toFixed(2)}</td>
                  <td className="number" style={{ fontWeight: 700 }}>
                    {item.amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* WAXING & SERVICE BREAKDOWN IF APPLICABLE */}
        {selectedInvoice.waxTotal !== undefined && selectedInvoice.waxTotal > 0 && (
          <div style={{ margin: '1rem 0', border: '1px solid #cbd5e1', borderRadius: '4px', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc', textAlign: 'center', fontWeight: 700 }}>
                  <th colSpan={2} style={{ background: '#dcfce7', color: '#166534', padding: '6px', borderRight: '1px solid #cbd5e1' }}>
                    ค่าร่อน/แว๊กซ์ ({selectedInvoice.waxBaskets || 0} ตะกร้า)
                  </th>
                  <th colSpan={2} style={{ background: '#f3e8ff', color: '#6b21a8', padding: '6px', borderRight: '1px solid #cbd5e1' }}>
                    ค่ากระดาษ
                  </th>
                  <th style={{ background: '#ffedd5', color: '#9a3412', padding: '6px', borderRight: '1px solid #cbd5e1', width: '120px' }}>
                    ค่ารถ
                  </th>
                  <th style={{ background: '#fef08a', color: '#854d0e', padding: '6px', width: '140px' }}>
                    รวมเงินค่าแว็กซ์
                  </th>
                </tr>
                <tr style={{ background: '#f1f5f9', fontSize: '0.75rem', color: '#475569', borderBottom: '1px solid #cbd5e1' }}>
                  <th style={{ padding: '4px', textAlign: 'center' }}>อัตรา (฿/ตะกร้า)</th>
                  <th style={{ padding: '4px', textAlign: 'right', borderRight: '1px solid #cbd5e1' }}>จำนวนเงิน (฿)</th>
                  <th style={{ padding: '4px', textAlign: 'center' }}>อัตรา (฿/ตะกร้า)</th>
                  <th style={{ padding: '4px', textAlign: 'right', borderRight: '1px solid #cbd5e1' }}>จำนวนเงิน (฿)</th>
                  <th style={{ padding: '4px', textAlign: 'center', borderRight: '1px solid #cbd5e1' }}>ค่าขนส่ง</th>
                  <th style={{ padding: '4px', textAlign: 'right' }}>ยอดสุทธิ</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ padding: '8px', textAlign: 'center', background: '#f0fdf4' }}>{selectedInvoice.waxRate?.toFixed(2) || '0.00'}</td>
                  <td style={{ padding: '8px', textAlign: 'right', background: '#f0fdf4', fontWeight: 700, color: '#166534', borderRight: '1px solid #cbd5e1' }}>
                    {selectedInvoice.waxAmount?.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                  </td>
                  <td style={{ padding: '8px', textAlign: 'center', background: '#faf5ff' }}>{selectedInvoice.paperRate?.toFixed(2) || '0.00'}</td>
                  <td style={{ padding: '8px', textAlign: 'right', background: '#faf5ff', fontWeight: 700, color: '#6b21a8', borderRight: '1px solid #cbd5e1' }}>
                    {selectedInvoice.paperAmount?.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                  </td>
                  <td style={{ padding: '8px', textAlign: 'center', background: '#fff7ed', fontWeight: 700, color: '#c2410c', borderRight: '1px solid #cbd5e1' }}>
                    {selectedInvoice.transportFee ? `${selectedInvoice.transportFee.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿` : '-'}
                  </td>
                  <td style={{ padding: '8px 12px', textAlign: 'right', background: '#fef08a', fontWeight: 900, color: '#dc2626' }}>
                    {selectedInvoice.waxTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* SUMMARY BOX */}
        <div className="receipt-summary-box">
          <div className="baht-text-container" style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', alignItems: 'center' }}>
            <div>({bahtText(selectedInvoice.grandTotal)})</div>
            <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.5rem', borderTop: '1px solid #cbd5e1', paddingTop: '0.5rem', width: '100%', fontWeight: 'normal' }}>
              {isPo 
                ? 'เอกสารนี้เป็นใบสั่งซื้อ/สั่งของ ใช้สำหรับยืนยันรายการและจัดส่งสินค้า'
                : 'ใบเสร็จรับเงินนี้จะสมบูรณ์ต่อเมื่อได้รับชำระเงินเรียบร้อยแล้ว'}
            </div>
          </div>
          
          <div className="receipt-totals">
            <div className="total-row">
              <span>รวมเป็นเงิน / Subtotal:</span>
              <span>{selectedInvoice.subTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</span>
            </div>
            <div className="total-row">
              <span>หักส่วนลด / Discount:</span>
              <span>{selectedInvoice.discount > 0 ? `-${selectedInvoice.discount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}` : '0.00'} ฿</span>
            </div>
            <div className="total-row">
              <span>ภาษีมูลค่าเพิ่ม / VAT ({selectedInvoice.vatRate}%):</span>
              <span>{selectedInvoice.vatAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</span>
            </div>
            <div className="total-row-grand">
              <span>จำนวนเงินรวมทั้งสิ้น / Grand Total:</span>
              <span>{selectedInvoice.grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</span>
            </div>
          </div>
        </div>

        {/* SIGNATURE SECTION */}
        <div className="signature-grid">
          <div className="signature-box">
            <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>ในนาม: {selectedInvoice.customer?.name}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{isPo ? '(Authorized Buyer)' : '(In name of Buyer)'}</p>
            <div className="signature-line"></div>
            <p>{isPo ? 'ผู้สั่งซื้อสินค้า / ผู้รับมอบ' : 'ผู้จ่ายเงิน / ผู้รับสินค้า (Paid / Received By)'}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>วันที่ / Date ...../...../.....</p>
          </div>
          <div className="signature-box">
            <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>ในนาม: {companySettings.companyName}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{isPo ? '(Supplier / Carrier)' : '(In name of Collector)'}</p>
            <div className="signature-line"></div>
            <p>{isPo ? 'ผู้รับสั่งซื้อ / ผู้จัดส่ง' : 'ผู้รับเงิน / ผู้รับมอบอำนาจ (Collector / Signatory)'}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>วันที่ / Date ...../...../.....</p>
          </div>
        </div>
      </div>
    </div>
  );
};
