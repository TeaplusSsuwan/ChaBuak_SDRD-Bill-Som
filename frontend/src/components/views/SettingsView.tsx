import React from 'react';
import { CompanySettings } from '../../types';

interface SettingsViewProps {
  settingsForm: CompanySettings;
  setSettingsForm: React.Dispatch<React.SetStateAction<CompanySettings>>;
  handleSaveSettings: (e: React.FormEvent) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settingsForm,
  setSettingsForm,
  handleSaveSettings,
}) => {
  return (
    <div style={{ maxWidth: '700px' }}>
      <form onSubmit={handleSaveSettings}>
        <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', marginBottom: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ margin: '0 0 1.25rem 0', fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
            ข้อมูลสถานประกอบการ / สวนส้ม (สำหรับพิมพ์หัวบิล)
          </h3>

          <div className="form-group">
            <label className="form-label">ชื่อสวนส้ม / ชื่อบริษัท *</label>
            <input 
              type="text" 
              value={settingsForm.companyName} 
              onChange={(e) => setSettingsForm({ ...settingsForm, companyName: e.target.value })}
              className="form-input" 
              placeholder="เช่น สวนส้มชาบวก สุวรรณ หรือ บริษัท ชาบวก การเกษตร จำกัด"
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">ที่อยู่สวนส้ม / สำนักงาน *</label>
            <textarea 
              value={settingsForm.address} 
              onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
              className="form-textarea" 
              style={{ minHeight: '80px' }}
              placeholder="กรอกที่อยู่ออกเอกสาร..." 
              required 
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">เบอร์โทรศัพท์ติดต่อ *</label>
              <input 
                type="text" 
                value={settingsForm.phone} 
                onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                className="form-input" 
                placeholder="เช่น 081-999-8888"
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">อีเมล (ถ้ามี)</label>
              <input 
                type="email" 
                value={settingsForm.email} 
                onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                className="form-input" 
                placeholder="info@somchabuak.com" 
              />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '0.5rem' }}>
            <label className="form-label">เลขประจำตัวผู้เสียภาษี 13 หลัก</label>
            <input 
              type="text" 
              value={settingsForm.taxId} 
              onChange={(e) => setSettingsForm({ ...settingsForm, taxId: e.target.value })}
              className="form-input" 
              placeholder="เลขผู้เสียภาษี 13 หลัก" 
            />
          </div>

          {/* NON-VAT CALCULATION CONFIGURATION */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem', marginTop: '1.5rem' }}>
            <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>
              ⚙️ ตั้งค่าระบบคำนวณภาษีมูลค่าเพิ่ม (VAT Configuration)
            </h4>

            <div style={{ background: '#fff7ed', border: '1px solid #ffedd5', padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <div style={{ fontWeight: 700, color: '#9a3412', fontSize: '0.9rem' }}>เปิดใช้งานการคำนวณภาษีมูลค่าเพิ่ม (VAT) เป็นค่าเริ่มต้น</div>
                <div style={{ fontSize: '0.8rem', color: '#c2410c', marginTop: '0.25rem' }}>
                  หากปิดไว้ ระบบจะไม่คำนวณ VAT 7% เพิ่มในใบเสร็จและใบสั่งของโดยอัตโนมัติ (เหมาะสำหรับเกษตรกร/ขายผลผลิตการเกษตรยกเว้น VAT)
                </div>
              </div>

              <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px', flexShrink: 0, cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={settingsForm.enableVat} 
                  onChange={(e) => setSettingsForm({ 
                    ...settingsForm, 
                    enableVat: e.target.checked,
                    vatRate: e.target.checked ? 7 : 0
                  })}
                  style={{ opacity: 0, width: 0, height: 0 }} 
                />
                <span style={{ 
                  position: 'absolute', 
                  top: 0, left: 0, right: 0, bottom: 0, 
                  backgroundColor: settingsForm.enableVat ? '#ea580c' : '#cbd5e1',
                  borderRadius: '34px', 
                  transition: '0.3s' 
                }}>
                  <span style={{ 
                    position: 'absolute', 
                    content: '""', 
                    height: '20px', 
                    width: '20px', 
                    left: settingsForm.enableVat ? '26px' : '3px', 
                    bottom: '3px', 
                    backgroundColor: 'white', 
                    borderRadius: '50%', 
                    transition: '0.3s' 
                  }}></span>
                </span>
              </label>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.5rem' }}>
              บันทึกการตั้งค่า
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
