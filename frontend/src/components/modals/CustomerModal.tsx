import React from 'react';
import { Customer } from '../../types';

interface CustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCustomer: Customer | null;
  customerForm: { name: string; phone: string; address: string; taxId: string };
  setCustomerForm: React.Dispatch<React.SetStateAction<{ name: string; phone: string; address: string; taxId: string }>>;
  onSave: (e: React.FormEvent) => void;
}

export const CustomerModal: React.FC<CustomerModalProps> = ({
  isOpen,
  onClose,
  editingCustomer,
  customerForm,
  setCustomerForm,
  onSave,
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{editingCustomer ? 'แก้ไขข้อมูลลูกค้า' : 'เพิ่มลูกค้าใหม่'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={onSave}>
          <div className="form-group">
            <label className="form-label">ชื่อลูกค้า / ชื่อบริษัท *</label>
            <input 
              type="text" 
              value={customerForm.name} 
              onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })} 
              className="form-input" 
              placeholder="เช่น สมหญิง สุขดี หรือ บริษัท ส้มหวาน จำกัด"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">เบอร์โทรศัพท์ *</label>
            <input 
              type="text" 
              value={customerForm.phone} 
              onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })} 
              className="form-input"
              placeholder="เช่น 081-234-5678" 
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">ที่อยู่ (จัดส่ง / ออกบิล) *</label>
            <textarea 
              value={customerForm.address} 
              onChange={(e) => setCustomerForm({ ...customerForm, address: e.target.value })} 
              className="form-textarea"
              style={{ minHeight: '80px', resize: 'vertical' }}
              placeholder="กรอกที่อยู่โดยละเอียด..." 
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">เลขผู้เสียภาษี (ถ้ามี)</label>
            <input 
              type="text" 
              value={customerForm.taxId} 
              onChange={(e) => setCustomerForm({ ...customerForm, taxId: e.target.value })} 
              className="form-input"
              placeholder="เลขผู้เสียภาษี 13 หลัก" 
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>ยกเลิก</button>
            <button type="submit" className="btn btn-primary">บันทึกข้อมูล</button>
          </div>
        </form>
      </div>
    </div>
  );
};
