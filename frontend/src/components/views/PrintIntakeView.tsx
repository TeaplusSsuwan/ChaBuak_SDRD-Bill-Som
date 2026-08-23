import React from 'react';
import { StockIntake, CompanySettings } from '../../types';
import { ArrowLeft, Printer } from 'lucide-react';
import { OrangeIcon } from '../common/OrangeIcon';
import { getGradeBadge } from '../../constants/grades';
import { bahtText } from '../../utils/bahttext';

interface PrintIntakeViewProps {
  selectedIntake: StockIntake;
  companySettings: CompanySettings;
  setCurrentPage: (page: string) => void;
}

export const PrintIntakeView: React.FC<PrintIntakeViewProps> = ({
  selectedIntake,
  companySettings,
  setCurrentPage,
}) => {
  const totalWeight = selectedIntake.items.reduce((sum, item) => sum + item.weightKg, 0);
  const totalBasketsCounted = selectedIntake.items.reduce((sum, item) => sum + (item.baskets || 0), 0);
  const basketWeightConst = selectedIntake.basketKg || 22;

  // Audit Calculations: น้ำหนักรวม ÷ ชั่ง (น้ำหนัก กก./ตะกร้า) -> จำนวนตะกร้า
  const auditAvgBaskets = basketWeightConst > 0 ? (totalWeight / basketWeightConst) : 0;
  
  const noPadItems = selectedIntake.items.filter(it => it.grade !== 'ปัด' && it.grade !== 'เสีย/ทิ้ง');
  const noPadWeight = noPadItems.reduce((sum, it) => sum + it.weightKg, 0);
  const noPadAmount = noPadItems.reduce((sum, it) => sum + it.amount, 0);

  const auditAvgPriceNoPad = noPadWeight > 0 ? (noPadAmount / noPadWeight) : 0;
  const auditAvgPriceAll = totalWeight > 0 ? (selectedIntake.grandTotal / totalWeight) : 0;

  return (
    <div>
      <div className="no-print" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button className="btn btn-outline" onClick={() => setCurrentPage('stock-intake')}>
          <ArrowLeft size={16} /> ย้อนกลับไปหน้ารับซื้อส้ม
        </button>
        <button className="btn btn-primary" onClick={() => window.print()}>
          <Printer size={16} /> สั่งพิมพ์ใบรับซื้อ / ใบชั่งส้ม (Print Intake Slip)
        </button>
      </div>

      <div className="receipt-paper">
        {/* HEADER */}
        <div className="receipt-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <OrangeIcon style={{ width: 28, height: 28 }} />
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#ea580c', margin: 0 }}>
                {companySettings.companyName}
              </h2>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#475569', maxWidth: '420px', lineHeight: 1.4 }}>
              {companySettings.address}
            </p>
            <p style={{ fontSize: '0.85rem', color: '#475569', marginTop: '0.25rem' }}>
              <strong>โทร:</strong> {companySettings.phone}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="receipt-title" style={{ color: '#0f172a' }}>
              ใบรับซื้อส้ม / ใบชั่งส้ม
            </div>
            <div style={{ fontSize: '0.85rem', color: '#0284c7', fontWeight: 600 }}>
              FRUIT INTAKE & WEIGHING SLIP
            </div>
            <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '0.5rem' }}>
              <p><strong>เลขที่เอกสาร / No.:</strong> {selectedIntake.rcNo}</p>
              <p><strong>วันที่รับซื้อ / Date:</strong> {new Date(selectedIntake.intakeDate).toLocaleDateString('th-TH')}</p>
            </div>
          </div>
        </div>

        {/* SUPPLIER & BASKET SUMMARY INFO */}
        <div className="receipt-meta-grid">
          <div className="receipt-meta-block">
            <h3 style={{ fontSize: '0.95rem', borderBottom: '1px solid #cbd5e1', paddingBottom: '0.25rem', marginBottom: '0.5rem', fontWeight: 600 }}>
              ข้อมูลสวนส้ม / เกษตรกรผู้ขาย (Grower / Supplier)
            </h3>
            <p><strong>ชื่อสวนส้ม / เกษตรกร:</strong> <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0284c7' }}>{selectedIntake.supplierName}</span></p>
            {selectedIntake.phone && <p><strong>เบอร์โทรศัพท์:</strong> {selectedIntake.phone}</p>}
            {selectedIntake.totalBaskets && (
              <p><strong>ส้มเข้าทั้งหมด:</strong> {selectedIntake.totalBaskets} ตะกร้า (ชั่งมาตรฐาน {basketWeightConst} กก./ตะกร้า)</p>
            )}
          </div>
          <div className="receipt-meta-block" style={{ textAlign: 'right' }}>
            <h3 style={{ fontSize: '0.95rem', borderBottom: '1px solid #cbd5e1', paddingBottom: '0.25rem', marginBottom: '0.5rem', fontWeight: 600 }}>
              สรุปการชั่งรับซื้อ (Weighing Summary)
            </h3>
            <p><strong>จำนวนตะกร้าคัดเกรด:</strong> {totalBasketsCounted} ตะกร้า</p>
            <p><strong>น้ำหนักชั่งรวมสุทธิ:</strong> <span style={{ color: '#ea580c', fontWeight: 800, fontSize: '1.1rem' }}>{totalWeight.toFixed(2)} กก.</span></p>
            {selectedIntake.remarks && <p style={{ fontStyle: 'italic', marginTop: '0.25rem' }}><strong>หมายเหตุ:</strong> {selectedIntake.remarks}</p>}
          </div>
        </div>

        {/* ITEMS TABLE WITH BASKET AND REMAINDER DETAILS */}
        <table className="receipt-table">
          <thead>
            <tr>
              <th className="center" style={{ width: '40px' }}>#</th>
              <th>รายการส้มที่รับซื้อ</th>
              <th className="center" style={{ width: '110px' }}>เกรดคุณภาพ</th>
              <th className="center" style={{ width: '100px' }}>จำนวน (ตะกร้า)</th>
              <th className="number" style={{ width: '80px' }}>เศษ (กก.)</th>
              <th className="number" style={{ width: '110px' }}>น้ำหนัก (กก.)</th>
              <th className="number" style={{ width: '110px' }}>ราคาซื้อ (฿)</th>
              <th className="number" style={{ width: '130px' }}>รวมเป็นเงิน (บาท)</th>
            </tr>
          </thead>
          <tbody>
            {selectedIntake.items.map((item, idx) => {
              const badge = getGradeBadge(item.grade);
              const isWaste = item.grade === 'เสีย/ทิ้ง';

              return (
                <tr key={idx} style={{ background: isWaste ? '#fff1f2' : undefined }}>
                  <td className="center">{idx + 1}</td>
                  <td style={{ fontWeight: 600 }}>
                    {item.productName.replace(/\[เกรด\s*[^\]]+\]/i, '').trim()}
                    {isWaste && <span style={{ color: '#991b1b', fontSize: '0.75rem', marginLeft: '0.35rem' }}>(ไม่เข้าสต็อก)</span>}
                  </td>
                  <td className="center">
                    <span style={{ 
                      background: badge.badgeBg, 
                      color: badge.badgeColor, 
                      padding: '0.15rem 0.5rem', 
                      borderRadius: '4px', 
                      fontWeight: 800, 
                      fontSize: '0.75rem',
                      display: 'inline-block'
                    }}>
                      {badge.code === 'ปัด' ? 'เกรดปัด' : isWaste ? 'เสีย/ทิ้ง' : `เบอร์ ${badge.code}`}
                    </span>
                  </td>
                  <td className="center">{item.baskets !== undefined && item.baskets !== null ? item.baskets : '-'}</td>
                  <td className="number">{item.remainderKg ? item.remainderKg.toFixed(1) : '-'}</td>
                  <td className="number" style={{ fontWeight: 700, color: isWaste ? '#991b1b' : '#ea580c' }}>
                    {item.weightKg.toFixed(2)}
                  </td>
                  <td className="number">{item.buyPricePerKg.toFixed(2)}</td>
                  <td className="number" style={{ fontWeight: 700 }}>
                    {item.amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* AUDIT BOX & TOTALS */}
        <div style={{ display: 'grid', gridTemplateColumns: '310px 1fr', gap: '1.5rem', marginTop: '1.5rem', alignItems: 'start' }}>
          {/* AUDIT BOX (ตามภาพ) */}
          <div style={{ border: '2px solid #ef4444', borderRadius: '4px', overflow: 'hidden', background: '#ffffff' }}>
            <div style={{ background: '#ffffff', color: '#1e293b', padding: '0.35rem', textAlign: 'center', fontWeight: 800, fontSize: '0.85rem', borderBottom: '2px solid #ef4444' }}>
              ช่องตรวจสอบ ความถูกต้อง
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <tbody>
                <tr style={{ borderBottom: '1px solid #ef4444' }}>
                  <td style={{ padding: '6px 10px', fontWeight: 600 }}>น้ำหนักรวม</td>
                  <td style={{ padding: '6px 10px', background: '#fef08a', color: '#dc2626', fontWeight: 900, textAlign: 'right', width: '90px' }}>
                    {totalWeight.toFixed(2)}
                  </td>
                  <td style={{ padding: '6px 10px', width: '75px' }}>กิโลกรัม</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #ef4444' }}>
                  <td style={{ padding: '6px 10px', fontWeight: 600 }}>เฉลี่ยน้ำหนัก กี่ตะกร้า</td>
                  <td style={{ padding: '6px 10px', background: '#fef08a', color: '#dc2626', fontWeight: 900, textAlign: 'right' }}>
                    {auditAvgBaskets.toFixed(2)}
                  </td>
                  <td style={{ padding: '6px 10px' }}>ตะกร้า</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #ef4444' }}>
                  <td style={{ padding: '6px 10px', fontWeight: 600 }}>เฉลี่ยราคาไม่รวมส้มปัด</td>
                  <td style={{ padding: '6px 10px', background: '#fef08a', color: '#dc2626', fontWeight: 900, textAlign: 'right' }}>
                    {auditAvgPriceNoPad.toFixed(2)}
                  </td>
                  <td style={{ padding: '6px 10px' }}>บาท</td>
                </tr>
                <tr>
                  <td style={{ padding: '6px 10px', fontWeight: 600 }}>เฉลี่ยราคารวมทั้งหมด</td>
                  <td style={{ padding: '6px 10px', background: '#fef08a', color: '#dc2626', fontWeight: 900, textAlign: 'right' }}>
                    {auditAvgPriceAll.toFixed(2)}
                  </td>
                  <td style={{ padding: '6px 10px' }}>บาท</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <div className="baht-text-container" style={{ marginBottom: '1rem' }}>
              <div>({bahtText(selectedIntake.grandTotal)})</div>
              <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.35rem', borderTop: '1px solid #cbd5e1', paddingTop: '0.35rem', width: '100%', fontWeight: 'normal' }}>
                เอกสารนี้ใช้เป็นหลักฐานการชั่งน้ำหนักและรับซื้อผลผลิตส้มเข้าคลัง
              </div>
            </div>
            
            <div className="receipt-totals" style={{ width: '100%' }}>
              <div className="total-row">
                <span>รวมเป็นเงินทั้งสิ้น:</span>
                <span>{selectedIntake.subTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</span>
              </div>
              {selectedIntake.discount > 0 && (
                <div className="total-row">
                  <span>หักส่วนลด/ค่าใช้จ่าย:</span>
                  <span>-{selectedIntake.discount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</span>
                </div>
              )}
              <div className="total-row-grand">
                <span>ยอดจ่ายเงินสุทธิให้สวน:</span>
                <span>{selectedIntake.grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</span>
              </div>
            </div>
          </div>
        </div>

        {/* SIGNATURES */}
        <div className="signature-grid" style={{ marginTop: '2.5rem' }}>
          <div className="signature-box">
            <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>ผู้ส่งมอบผลผลิตส้ม (Grower / Supplier)</p>
            <div className="signature-line"></div>
            <p>({selectedIntake.supplierName})</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>วันที่ ...../...../.....</p>
          </div>
          <div className="signature-box">
            <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>ผู้รับซื้อและชั่งน้ำหนัก (Receiver / Weigh Master)</p>
            <div className="signature-line"></div>
            <p>({companySettings.companyName})</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>วันที่ ...../...../.....</p>
          </div>
        </div>
      </div>
    </div>
  );
};
