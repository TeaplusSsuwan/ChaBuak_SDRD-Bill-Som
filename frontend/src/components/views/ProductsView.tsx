import React, { useState } from 'react';
import { Product, ProductGradeSetting } from '../../types';
import { ORANGE_GRADES, getGradeBadge } from '../../constants/grades';
import { Search, Plus, Edit3, Trash2 } from 'lucide-react';
import { OrangeIcon } from '../common/OrangeIcon';

interface ProductsViewProps {
  products: Product[];
  openAddProductModal: () => void;
  openEditProductModal: (product: Product) => void;
  deleteProduct: (id: number) => void;
}

export const ProductsView: React.FC<ProductsViewProps> = ({
  products,
  openAddProductModal,
  openEditProductModal,
  deleteProduct,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ position: 'relative', width: '280px' }}>
          <Search size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="ค้นหาชื่อสายพันธุ์ส้ม..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
            className="form-input" 
            style={{ paddingLeft: '2.5rem' }} 
          />
        </div>
        <button className="btn btn-primary" onClick={openAddProductModal}>
          <Plus size={16} /> เพิ่มสายพันธุ์ส้ม
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>#</th>
              <th>สายพันธุ์ส้ม</th>
              <th style={{ textAlign: 'right' }}>ราคากลาง (฿/กก.)</th>
              <th>เกรดคุณภาพที่เปิดใช้งาน (เบอร์ 2-7 และ ปัด)</th>
              <th>รายละเอียด / จุดเด่น</th>
              <th style={{ textAlign: 'center', width: '100px' }}>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  ไม่พบรายการสายพันธุ์ส้ม
                </td>
              </tr>
            ) : (
              filteredProducts.map((prod, idx) => {
                let enabledGrades: ProductGradeSetting[] = [];
                if (prod.gradesConfig) {
                  try {
                    const parsed = typeof prod.gradesConfig === 'string' ? JSON.parse(prod.gradesConfig) : prod.gradesConfig;
                    if (Array.isArray(parsed)) {
                      enabledGrades = parsed.filter(p => p.enabled || p.code === 'ปัด');
                    }
                  } catch (e) {
                    console.error('Parse err:', e);
                  }
                }
                if (enabledGrades.length === 0) {
                  enabledGrades = ORANGE_GRADES.map(og => ({
                    code: og.code,
                    name: og.name,
                    price: parseFloat((prod.pricePerKg * og.multiplier).toFixed(2)),
                    enabled: true
                  }));
                }

                return (
                  <tr key={prod.id}>
                    <td>{idx + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <OrangeIcon style={{ width: 20, height: 20 }} />
                        <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{prod.name}</span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 800, color: '#ea580c', fontSize: '1rem' }}>
                      {prod.pricePerKg.toFixed(2)} ฿
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', maxWidth: '360px' }}>
                        {enabledGrades.map(g => {
                          const badge = getGradeBadge(g.code);
                          return (
                            <span 
                              key={g.code}
                              style={{ 
                                background: badge.badgeBg, 
                                color: badge.badgeColor, 
                                padding: '0.15rem 0.45rem', 
                                borderRadius: '4px', 
                                fontWeight: 700, 
                                fontSize: '0.75rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.2rem'
                              }}
                              title={`${g.name} - ราคา: ${g.price ? g.price.toFixed(2) : '-'} ฿/กก.`}
                            >
                              {g.code === 'ปัด' ? 'ปัด' : `เบอร์ ${g.code}`}
                              {g.price ? <span style={{ fontSize: '0.7rem', opacity: 0.85 }}>({g.price.toFixed(0)}฿)</span> : null}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{prod.description || '-'}</td>
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.35rem' }}>
                        <button 
                          className="btn btn-outline" 
                          style={{ padding: '0.25rem 0.45rem' }} 
                          onClick={() => openEditProductModal(prod)} 
                          title="แก้ไขและตั้งค่าเกรด"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button 
                          className="btn btn-outline" 
                          style={{ padding: '0.25rem 0.45rem', color: '#dc2626', borderColor: '#fecaca' }} 
                          onClick={() => deleteProduct(prod.id)} 
                          title="ลบ"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
