import React from 'react';
import { Supplier } from '../../types';

interface SupplierModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingSupplier: Supplier | null;
  supplierForm: {
    name: string;
    phone: string;
    address: string;
    taxId: string;
    bankName: string;
    bankAccount: string;
    remarks: string;
  };
  setSupplierForm: React.Dispatch<React.SetStateAction<{
    name: string;
    phone: string;
    address: string;
    taxId: string;
    bankName: string;
    bankAccount: string;
    remarks: string;
  }>>;
  onSave: (e: React.FormEvent) => void;
}

export const SupplierModal: React.FC<SupplierModalProps> = ({
  isOpen,
  onClose,
  editingSupplier,
  supplierForm,
  setSupplierForm,
  onSave,
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '560px' }}>
        <div className="modal-header">
          <h2>{editingSupplier ? 'แก้ไขข้อมูลสวนส้ม / เกษตรกร' : 'เพิ่มสวนส้ม / เกษตรกรคู่ค้าใหม่'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={onSave}>
          <div className="form-group">
            <label className="form-label">ชื่อสวนส้ม / ชื่อเกษตรกรผู้ขาย *</label>
            <input 
              type="text" 
              value={supplierForm.name} 
              onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })} 
              className="form-input" 
              placeholder="เช่น สวนส้มลุงสมชาย ฝาง หรือ นายอนันต์ เกษตรดี"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">เบอร์โทรศัพท์ติดต่อ *</label>
              <input 
                type="text" 
                value={supplierForm.phone} 
                onChange={(e) => setSupplierForm({ ...supplierForm, phone: e.target.value })} 
                className="form-input"
                placeholder="เช่น 081-234-5678" 
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">เลขบัตร ปชช. / ผู้เสียภาษี</label>
              <input 
                type="text" 
                value={supplierForm.taxId} 
                onChange={(e) => setSupplierForm({ ...supplierForm, taxId: e.target.value })} 
                className="form-input"
                placeholder="13 หลัก (ถ้ามี)" 
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">ที่ตั้งสวนส้ม / ที่อยู่แปลงปลูก</label>
            <textarea 
              value={supplierForm.address} 
              onChange={(e) => setSupplierForm({ ...supplierForm, address: e.target.value })} 
              className="form-textarea"
              style={{ minHeight: '70px', resize: 'vertical' }}
              placeholder="เช่น 45 หมู่ 3 ต.ม่อนปิ่น อ.ฝาง จ.เชียงใหม่..." 
            />
          </div>

          <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', marginBottom: '1rem' }}>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>
              💳 ข้อมูลบัญชีธนาคารสำหรับโอนเงินค่าผลผลิตส้ม
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>ธนาคาร</label>
                <input 
                  type="text" 
                  value={supplierForm.bankName} 
                  onChange={(e) => setSupplierForm({ ...supplierForm, bankName: e.target.value })} 
                  className="form-input"
                  placeholder="เช่น กสิกรไทย, ธ.ก.ส., กรุงไทย" 
                />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>เลขที่บัญชี</label>
                <input 
                  type="text" 
                  value={supplierForm.bankAccount} 
                  onChange={(e) => setSupplierForm({ ...supplierForm, bankAccount: e.target.value })} 
                  className="form-input"
                  placeholder="เช่น 123-4-56789-0" 
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">หมายเหตุ / ข้อมูลเพิ่มเติม</label>
            <input 
              type="text" 
              value={supplierForm.remarks} 
              onChange={(e) => setSupplierForm({ ...supplierForm, remarks: e.target.value })} 
              className="form-input"
              placeholder="เช่น สายพันธุ์หลักคือสายน้ำผึ้ง, มาตรฐาน GAP..." 
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>ยกเลิก</button>
            <button type="submit" className="btn btn-primary">บันทึกข้อมูลสวนส้ม</button>
          </div>
        </form>
      </div>
    </div>
  );
};
