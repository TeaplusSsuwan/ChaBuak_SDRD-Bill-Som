import React from 'react';
import { PurchaseOrder, CompanySettings } from '../../types';
import { ArrowLeft, Printer } from 'lucide-react';
import { OrangeIcon } from '../common/OrangeIcon';
import { ORANGE_GRADES } from '../../constants/grades';
import { bahtText } from '../../utils/bahttext';

interface PrintPoViewProps {
  selectedPo: PurchaseOrder | null;
  companySettings: CompanySettings;
  setCurrentPage: (page: string) => void;
}

export const PrintPoView: React.FC<PrintPoViewProps> = ({
  selectedPo,
  companySettings,
  setCurrentPage,
}) => {
  if (!selectedPo) return null;

  return (
    <div>
      <div className="no-print" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button className="btn btn-outline" onClick={() => setCurrentPage('purchase-orders')}>
          <ArrowLeft size={16} /> ย้อนกลับไปหน้ารายการใบสั่งซื้อ
        </button>
        <button className="btn btn-primary" onClick={() => window.print()}>
          <Printer size={16} /> สั่งพิมพ์ใบสั่งซื้อ / สั่งของ (Print / PDF)
        </button>
      </div>

      <div className="receipt-paper">
        {/* HEADER SECTION */}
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
            <div className="receipt-title" style={{ color: '#0f172a' }}>ใบสั่งซื้อ / ใบสั่งของ</div>
            <div style={{ fontSize: '0.85rem', color: '#0f172a', fontWeight: 600 }}>PURCHASE ORDER</div>
            <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '0.5rem' }}>
              <p><strong>เลขที่ / PO No.:</strong> {selectedPo.poNo}</p>
              <p><strong>วันที่สั่งซื้อ / Date:</strong> {new Date(selectedPo.orderDate).toLocaleDateString('th-TH')}</p>
              <p><strong>กำหนดส่งมอบ / Delivery:</strong> {selectedPo.deliveryDate ? new Date(selectedPo.deliveryDate).toLocaleDateString('th-TH') : 'ตามตกลง'}</p>
            </div>
          </div>
        </div>

        {/* CUSTOMER & DELIVERY META */}
        <div className="receipt-meta-grid">
          <div className="receipt-meta-block">
            <h3 style={{ fontSize: '0.95rem', borderBottom: '1px solid #cbd5e1', paddingBottom: '0.25rem', marginBottom: '0.5rem', fontWeight: 600 }}>ข้อมูลผู้สั่งซื้อ / ค้าส่ง</h3>
            <p><strong>ชื่อผู้สั่งซื้อ:</strong> {selectedPo.customer?.name}</p>
            <p><strong>เบอร์โทร:</strong> {selectedPo.customer?.phone}</p>
            <p><strong>ที่อยู่:</strong> {selectedPo.customer?.address}</p>
            {selectedPo.customer?.taxId && <p><strong>เลขประจำตัวผู้เสียภาษี:</strong> {selectedPo.customer?.taxId}</p>}
          </div>
          <div className="receipt-meta-block" style={{ textAlign: 'right' }}>
            <h3 style={{ fontSize: '0.95rem', borderBottom: '1px solid #cbd5e1', paddingBottom: '0.25rem', marginBottom: '0.5rem', fontWeight: 600 }}>สถานที่จัดส่งสินค้า</h3>
            <p>{selectedPo.deliveryAddress || selectedPo.customer?.address}</p>
            {selectedPo.remarks && <p style={{ marginTop: '0.25rem', fontStyle: 'italic' }}><strong>หมายเหตุ:</strong> {selectedPo.remarks}</p>}
          </div>
        </div>

        {/* ITEMS TABLE WITH ENHANCED ORANGE GRADE DISPLAY */}
        <table className="receipt-table">
          <thead>
            <tr>
              <th className="center" style={{ width: '40px' }}>#</th>
              <th>รายละเอียดสินค้า / Description</th>
              <th className="center" style={{ width: '130px' }}>เกรดคุณภาพ</th>
              <th className="number" style={{ width: '110px' }}>จำนวน (กก.)</th>
              <th className="number" style={{ width: '130px' }}>ราคา/หน่วย (฿)</th>
              <th className="number" style={{ width: '140px' }}>มูลค่า (บาท)</th>
            </tr>
          </thead>
          <tbody>
            {selectedPo.items.map((item, idx) => {
              const match = item.productName.match(/\[เกรด\s*([A-Z]+)\]/i);
              const gradeCode = match ? match[1].toUpperCase() : null;
              const gradeObj = ORANGE_GRADES.find(g => g.code === gradeCode);
              const cleanName = item.productName.replace(/\[เกรด\s*[A-Z]+\]/i, '').trim();

              return (
                <tr key={idx}>
                  <td className="center">{idx + 1}</td>
                  <td style={{ fontWeight: 600 }}>
                    {cleanName}
                  </td>
                  <td className="center">
                    {gradeObj ? (
                      <span style={{ 
                        background: gradeObj.badgeBg, 
                        color: gradeObj.badgeColor, 
                        padding: '0.15rem 0.5rem', 
                        borderRadius: '4px', 
                        fontWeight: 800, 
                        fontSize: '0.75rem',
                        display: 'inline-block'
                      }}>
                        {gradeObj.code} ({gradeObj.code === 'AAA' ? 'พรีเมียม' : gradeObj.code === 'AA' ? 'ใหญ่' : gradeObj.code === 'A' ? 'มาตรฐาน' : gradeObj.code === 'B' ? 'เล็ก' : 'คัดทิ้ง'})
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

        {/* SUMMARY */}
        <div className="receipt-summary-box">
          <div className="baht-text-container" style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', alignItems: 'center' }}>
            <div>({bahtText(selectedPo.grandTotal)})</div>
            <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.5rem', borderTop: '1px solid #cbd5e1', paddingTop: '0.5rem', width: '100%', fontWeight: 'normal' }}>
              เอกสารนี้เป็นใบสั่งซื้อ/สั่งของตามกฎหมาย ใช้สำหรับยืนยันรายการจัดส่งสินค้า
            </div>
          </div>
          
          <div className="receipt-totals">
            <div className="total-row">
              <span>รวมเป็นเงิน / Subtotal:</span>
              <span>{selectedPo.subTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</span>
            </div>
            <div className="total-row">
              <span>หักส่วนลด / Discount:</span>
              <span>{selectedPo.discount > 0 ? `-${selectedPo.discount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}` : '0.00'} ฿</span>
            </div>
            <div className="total-row">
              <span>ภาษีมูลค่าเพิ่ม / VAT ({selectedPo.vatRate}%):</span>
              <span>{selectedPo.vatAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</span>
            </div>
            <div className="total-row-grand">
              <span>จำนวนเงินรวมทั้งสิ้น / Grand Total:</span>
              <span>{selectedPo.grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</span>
            </div>
          </div>
        </div>

        {/* SIGNATURE SECTION */}
        <div className="signature-grid">
          <div className="signature-box">
            <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>ในนาม: {selectedPo.customer?.name}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>(In name of Buyer)</p>
            <div className="signature-line"></div>
            <p>ผู้สั่งซื้อสินค้า (Authorized Buyer)</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>วันที่ / Date ...../...../.....</p>
          </div>
          <div className="signature-box">
            <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>ในนาม: {companySettings.companyName}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>(In name of Supplier)</p>
            <div className="signature-line"></div>
            <p>ผู้รับสั่งซื้อ / ผู้จัดส่ง (Supplier / Carrier)</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>วันที่ / Date ...../...../.....</p>
          </div>
        </div>
      </div>
    </div>
  );
};
