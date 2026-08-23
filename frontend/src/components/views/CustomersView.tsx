import React, { useState } from 'react';
import { Customer } from '../../types';
import { Search, Plus, Edit3, Trash2 } from 'lucide-react';

interface CustomersViewProps {
  customers: Customer[];
  openAddCustomerModal: () => void;
  openEditCustomerModal: (customer: Customer) => void;
  deleteCustomer: (id: number) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  openAddCustomerModal,
  openEditCustomerModal,
  deleteCustomer,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm) ||
    c.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ position: 'relative', width: '320px' }}>
          <Search size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="ค้นหาชื่อลูกค้า, เบอร์โทร..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
            className="form-input" 
            style={{ paddingLeft: '2.5rem' }} 
          />
        </div>
        <button className="btn btn-primary" onClick={openAddCustomerModal}>
          <Plus size={16} /> เพิ่มลูกค้าใหม่
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '50px' }}>#</th>
              <th>ชื่อลูกค้า / ค้าส่ง</th>
              <th>เบอร์โทรศัพท์</th>
              <th>ที่อยู่จัดส่ง / ออกบิล</th>
              <th>เลขผู้เสียภาษี</th>
              <th style={{ textAlign: 'center', width: '120px' }}>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  ไม่พบข้อมูลลูกค้าในระบบ
                </td>
              </tr>
            ) : (
              filteredCustomers.map((c, idx) => (
                <tr key={c.id}>
                  <td>{idx + 1}</td>
                  <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>{c.name}</td>
                  <td>{c.phone}</td>
                  <td style={{ maxWidth: '300px' }}>{c.address}</td>
                  <td>{c.taxId || '-'}</td>
                  <td>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.35rem' }}>
                      <button className="btn btn-outline" style={{ padding: '0.25rem 0.45rem' }} onClick={() => openEditCustomerModal(c)} title="แก้ไข">
                        <Edit3 size={15} />
                      </button>
                      <button className="btn btn-outline" style={{ padding: '0.25rem 0.45rem', color: '#dc2626', borderColor: '#fecaca' }} onClick={() => deleteCustomer(c.id)} title="ลบ">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
