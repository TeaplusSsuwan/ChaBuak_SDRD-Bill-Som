import React from 'react';
import { WaxingJob, CompanySettings } from '../../types';
import { ArrowLeft, Printer } from 'lucide-react';
import { OrangeIcon } from '../common/OrangeIcon';
import { bahtText } from '../../utils/bahttext';

interface PrintWaxingViewProps {
  selectedWaxingJob: WaxingJob;
  companySettings: CompanySettings;
  setCurrentPage: (page: string) => void;
}

export const PrintWaxingView: React.FC<PrintWaxingViewProps> = ({
  selectedWaxingJob,
  companySettings,
  setCurrentPage,
}) => {
  return (
    <div>
      <div className="no-print" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button className="btn btn-outline" onClick={() => setCurrentPage('waxing')}>
          <ArrowLeft size={16} /> ย้อนกลับไปหน้าบริการแว็กซ์ส้ม
        </button>
        <button className="btn btn-primary" onClick={() => window.print()}>
          <Printer size={16} /> สั่งพิมพ์ใบงาน / ใบเสร็จค่าแว็กซ์ส้ม (Print Slip)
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
              ใบรับส่งงาน / ใบเสร็จค่าบริการแว็กซ์ส้ม
            </div>
            <div style={{ fontSize: '0.85rem', color: '#0284c7', fontWeight: 600 }}>
              ORANGE WAXING & SERVICE SLIP
            </div>
            <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '0.5rem' }}>
              <p><strong>เลขที่เอกสาร / Job No.:</strong> {selectedWaxingJob.jobNo}</p>
              <p><strong>วันที่บริการ / Date:</strong> {new Date(selectedWaxingJob.jobDate).toLocaleDateString('th-TH')}</p>
            </div>
          </div>
        </div>

        {/* CUSTOMER & JOB DETAILS */}
        <div className="receipt-meta-grid">
          <div className="receipt-meta-block">
            <h3 style={{ fontSize: '0.95rem', borderBottom: '1px solid #cbd5e1', paddingBottom: '0.25rem', marginBottom: '0.5rem', fontWeight: 600 }}>
              ข้อมูลลูกค้า / สวนผู้ส่งส้มแว็กซ์ (Client / Orchard)
            </h3>
            <p><strong>ชื่อลูกค้า / สวน:</strong> <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0284c7' }}>{selectedWaxingJob.customerName}</span></p>
            {selectedWaxingJob.phone && <p><strong>เบอร์โทรศัพท์:</strong> {selectedWaxingJob.phone}</p>}
            <p><strong>ประเภทงาน:</strong> {selectedWaxingJob.jobType === 'INTERNAL_STOCK' ? 'ส้มในคลังของสวน (Internal Stock)' : 'รับจ้างบริการแว็กซ์ภายนอก'}</p>
          </div>
          <div className="receipt-meta-block" style={{ textAlign: 'right' }}>
            <h3 style={{ fontSize: '0.95rem', borderBottom: '1px solid #cbd5e1', paddingBottom: '0.25rem', marginBottom: '0.5rem', fontWeight: 600 }}>
              สรุปรายละเอียดส้ม (Orange Summary)
            </h3>
            <p><strong>ชนิดส้ม / สายพันธุ์:</strong> <span style={{ fontWeight: 700 }}>{selectedWaxingJob.varietyName}</span></p>
            <p><strong>จำนวนส้มเข้าแว็กซ์:</strong> <span style={{ color: '#ea580c', fontWeight: 800, fontSize: '1.1rem' }}>{selectedWaxingJob.totalBaskets} ตะกร้า</span></p>
            {selectedWaxingJob.remarks && <p style={{ fontStyle: 'italic', marginTop: '0.25rem' }}><strong>หมายเหตุ:</strong> {selectedWaxingJob.remarks}</p>}
          </div>
        </div>

        {/* WAXING CALCULATION TABLE (EXACTLY MATCHING SPREADSHEET LAYOUT) */}
        <div style={{ margin: '1.5rem 0' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #94a3b8' }}>
            <thead>
              <tr style={{ textAlign: 'center', fontWeight: 700, fontSize: '0.95rem' }}>
                <th colSpan={2} style={{ background: '#dcfce7', color: '#166534', padding: '10px', borderRight: '1px solid #94a3b8', borderBottom: '1px solid #94a3b8' }}>
                  ค่าร่อน/แว๊กซ์
                </th>
                <th colSpan={2} style={{ background: '#f3e8ff', color: '#6b21a8', padding: '10px', borderRight: '1px solid #94a3b8', borderBottom: '1px solid #94a3b8' }}>
                  ค่ากระดาษ
                </th>
                <th style={{ background: '#ffedd5', color: '#9a3412', padding: '10px', borderRight: '1px solid #94a3b8', borderBottom: '1px solid #94a3b8', width: '140px' }}>
                  ค่ารถ
                </th>
                <th style={{ background: '#fef08a', color: '#854d0e', padding: '10px', borderBottom: '1px solid #94a3b8', width: '180px' }}>
                  รวมเงินค่าแว๊กซ์
                </th>
              </tr>
              <tr style={{ background: '#f1f5f9', fontSize: '0.8rem', color: '#475569', borderBottom: '1px solid #94a3b8' }}>
                <th style={{ padding: '6px', textAlign: 'center', width: '110px' }}>อัตรา (฿/ตะกร้า)</th>
                <th style={{ padding: '6px', textAlign: 'right', width: '140px', borderRight: '1px solid #94a3b8' }}>จำนวนเงิน (บาท)</th>
                <th style={{ padding: '6px', textAlign: 'center', width: '110px' }}>อัตรา (฿/ตะกร้า)</th>
                <th style={{ padding: '6px', textAlign: 'right', width: '140px', borderRight: '1px solid #94a3b8' }}>จำนวนเงิน (บาท)</th>
                <th style={{ padding: '6px', textAlign: 'center', borderRight: '1px solid #94a3b8' }}>ค่าขนส่ง</th>
                <th style={{ padding: '6px', textAlign: 'right' }}>ยอดเงินสุทธิ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: '12px', textAlign: 'center', background: '#f0fdf4', fontWeight: 600 }}>
                  {selectedWaxingJob.waxRatePerBasket.toFixed(2)}
                </td>
                <td style={{ padding: '12px', textAlign: 'right', background: '#f0fdf4', fontWeight: 700, fontSize: '1.05rem', color: '#166534', borderRight: '1px solid #94a3b8' }}>
                  {selectedWaxingJob.waxAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                </td>
                <td style={{ padding: '12px', textAlign: 'center', background: '#faf5ff', fontWeight: 600 }}>
                  {selectedWaxingJob.paperRatePerBasket ? selectedWaxingJob.paperRatePerBasket.toFixed(2) : '-'}
                </td>
                <td style={{ padding: '12px', textAlign: 'right', background: '#faf5ff', fontWeight: 700, fontSize: '1.05rem', color: '#6b21a8', borderRight: '1px solid #94a3b8' }}>
                  {selectedWaxingJob.paperAmount ? selectedWaxingJob.paperAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 }) : '-'}
                </td>
                <td style={{ padding: '12px', textAlign: 'center', background: '#fff7ed', fontWeight: 700, color: '#c2410c', borderRight: '1px solid #94a3b8' }}>
                  {selectedWaxingJob.transportFee ? selectedWaxingJob.transportFee.toLocaleString('th-TH', { minimumFractionDigits: 2 }) : '-'}
                </td>
                <td style={{ padding: '12px 14px', textAlign: 'right', background: '#fef08a', fontWeight: 900, fontSize: '1.35rem', color: '#dc2626' }}>
                  {selectedWaxingJob.grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* SUMMARY WITH BAHT TEXT */}
        <div className="receipt-summary-box" style={{ marginTop: '1.5rem' }}>
          <div className="baht-text-container">
            <div>({bahtText(selectedWaxingJob.grandTotal)})</div>
            <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.5rem', borderTop: '1px solid #cbd5e1', paddingTop: '0.5rem', width: '100%', fontWeight: 'normal' }}>
              เอกสารนี้ใช้เป็นหลักฐานการส่งมอบส้มและคิดค่าบริการแว็กซ์/คัดร่อนส้ม
            </div>
          </div>
          
          <div className="receipt-totals">
            <div className="total-row-grand">
              <span>ยอดชำระสุทธิ:</span>
              <span>{selectedWaxingJob.grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</span>
            </div>
          </div>
        </div>

        {/* SIGNATURES */}
        <div className="signature-grid" style={{ marginTop: '3rem' }}>
          <div className="signature-box">
            <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>ผู้ส่งส้ม / ผู้จ้างแว็กซ์ (Customer / Client)</p>
            <div className="signature-line"></div>
            <p>({selectedWaxingJob.customerName})</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>วันที่ ...../...../.....</p>
          </div>
          <div className="signature-box">
            <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>ผู้รับงาน / ผู้ให้บริการแว็กซ์ (Operator / Cashier)</p>
            <div className="signature-line"></div>
            <p>({companySettings.companyName})</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>วันที่ ...../...../.....</p>
          </div>
        </div>
      </div>
    </div>
  );
};
