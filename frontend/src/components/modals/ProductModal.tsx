import React, { useEffect, useState } from 'react';
import { Product, ProductGradeSetting } from '../../types';
import { ORANGE_GRADES } from '../../constants/grades';
import { Sliders } from 'lucide-react';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingProduct: Product | null;
  productForm: { 
    name: string; 
    pricePerKg: string; 
    description: string;
    gradesConfig?: ProductGradeSetting[];
  };
  setProductForm: React.Dispatch<React.SetStateAction<{ 
    name: string; 
    pricePerKg: string; 
    description: string;
    gradesConfig?: ProductGradeSetting[];
  }>>;
  onSave: (e: React.FormEvent) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  editingProduct,
  productForm,
  setProductForm,
  onSave,
}) => {
  const [gradesSettings, setGradesSettings] = useState<ProductGradeSetting[]>([]);

  useEffect(() => {
    if (!isOpen) return;

    const basePrice = parseFloat(productForm.pricePerKg) || 80;

    let initialSettings: ProductGradeSetting[] = [];

    // Parse existing settings if available
    if (editingProduct && editingProduct.gradesConfig) {
      try {
        const parsed = typeof editingProduct.gradesConfig === 'string' 
          ? JSON.parse(editingProduct.gradesConfig) 
          : editingProduct.gradesConfig;
        if (Array.isArray(parsed) && parsed.length > 0) {
          initialSettings = ORANGE_GRADES.map(og => {
            const found = parsed.find((p: any) => p.code === og.code);
            return {
              code: og.code,
              name: og.name,
              price: found ? found.price : parseFloat((basePrice * og.multiplier).toFixed(2)),
              enabled: og.code === 'ปัด' ? true : (found ? found.enabled : true) // เกรดปัด is always default enabled
            };
          });
        }
      } catch (e) {
        console.error('Parse grades error:', e);
      }
    }

    if (initialSettings.length === 0) {
      initialSettings = ORANGE_GRADES.map(og => ({
        code: og.code,
        name: og.name,
        price: parseFloat((basePrice * og.multiplier).toFixed(2)),
        enabled: true // Default enabled, including เกรดปัด
      }));
    }

    setGradesSettings(initialSettings);
  }, [isOpen, editingProduct]);

  // Recalculate default prices when base price changes (if not edited manually)
  const handleBasePriceChange = (newBasePriceStr: string) => {
    setProductForm(prev => ({ ...prev, pricePerKg: newBasePriceStr }));
    const baseP = parseFloat(newBasePriceStr) || 0;
    if (baseP > 0) {
      setGradesSettings(prev => prev.map(g => {
        const og = ORANGE_GRADES.find(o => o.code === g.code);
        return {
          ...g,
          price: og ? parseFloat((baseP * og.multiplier).toFixed(2)) : g.price
        };
      }));
    }
  };

  const handleToggleGrade = (code: string) => {
    if (code === 'ปัด') {
      alert('เกรด "ปัด" (ส้มคัดทิ้ง/ผิวลาย) เป็นเกรดมาตรฐานหลักของสวน จะเปิดใช้งานเป็นค่าเริ่มต้นเสมอ');
      return;
    }
    setGradesSettings(prev => prev.map(g => g.code === code ? { ...g, enabled: !g.enabled } : g));
  };

  const handleGradePriceChange = (code: string, price: number) => {
    setGradesSettings(prev => prev.map(g => g.code === code ? { ...g, price } : g));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Update product form with latest gradesSettings
    productForm.gradesConfig = gradesSettings;
    onSave(e);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '640px' }}>
        <div className="modal-header">
          <h2>{editingProduct ? 'แก้ไขสายพันธุ์ส้มและตั้งค่าเกรด' : 'เพิ่มสายพันธุ์ส้มใหม่'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">ชื่อสายพันธุ์ส้ม *</label>
              <input 
                type="text" 
                value={productForm.name} 
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} 
                className="form-input" 
                placeholder="เช่น ส้มสายน้ำผึ้ง, ส้มโชกุน..."
                required 
              />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">ราคามาตรฐานกลาง (฿/กก.) *</label>
              <input 
                type="number" 
                step="0.5" 
                value={productForm.pricePerKg} 
                onChange={(e) => handleBasePriceChange(e.target.value)} 
                className="form-input" 
                placeholder="80.00"
                required 
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">รายละเอียดสายพันธุ์ / จุดเด่น</label>
            <input 
              type="text" 
              value={productForm.description} 
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} 
              className="form-input" 
              placeholder="เช่น รสชาติหวานฉ่ำ เปลือกล่อน คัดจากต้นอายุ 5 ปีขึ้นไป" 
            />
          </div>

          {/* ORANGE GRADES SETTING SECTION */}
          <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.9rem', color: '#ea580c' }}>
                <Sliders size={16} />
                ตั้งค่าเกรดและราคาขายต่อ กก. ของสายพันธุ์นี้ (ระบบเบอร์ 2 - 7 และ เกรดปัด)
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                *เกรดปัด เป็นเกรดดีฟอลต์เสมอ
              </span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="data-table" style={{ background: 'white', fontSize: '0.85rem' }}>
                <thead>
                  <tr>
                    <th style={{ width: '60px', textAlign: 'center' }}>เปิดใช้</th>
                    <th>เกรดคุณภาพ</th>
                    <th style={{ textAlign: 'right', width: '140px' }}>ราคาขาย (฿/กก.)</th>
                  </tr>
                </thead>
                <tbody>
                  {gradesSettings.map((g) => {
                    const og = ORANGE_GRADES.find(o => o.code === g.code);
                    const isPad = g.code === 'ปัด';

                    return (
                      <tr key={g.code} style={{ opacity: g.enabled ? 1 : 0.45 }}>
                        <td style={{ textAlign: 'center' }}>
                          <input 
                            type="checkbox" 
                            checked={g.enabled} 
                            disabled={isPad}
                            onChange={() => handleToggleGrade(g.code)}
                            style={{ cursor: isPad ? 'not-allowed' : 'pointer', width: '16px', height: '16px' }}
                            title={isPad ? 'เกรดปัดเปิดเป็นค่าเริ่มต้นเสมอ' : 'เปิด/ปิดเกรดนี้'}
                          />
                        </td>
                        <td>
                          <span style={{ 
                            background: og?.badgeBg || '#e2e8f0', 
                            color: og?.badgeColor || '#475569', 
                            padding: '0.15rem 0.45rem', 
                            borderRadius: '4px', 
                            fontWeight: 800, 
                            fontSize: '0.75rem', 
                            marginRight: '0.5rem' 
                          }}>
                            {g.code === 'ปัด' ? 'ปัด' : `เบอร์ ${g.code}`}
                          </span>
                          <span style={{ fontWeight: 600 }}>{g.name}</span>
                          {isPad && <span style={{ marginLeft: '0.5rem', fontSize: '0.7rem', color: '#ea580c', fontWeight: 700 }}>(Default)</span>}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.35rem' }}>
                            <input 
                              type="number" 
                              step="0.5"
                              value={g.price || ''} 
                              disabled={!g.enabled}
                              onChange={(e) => handleGradePriceChange(g.code, parseFloat(e.target.value) || 0)}
                              className="form-input" 
                              style={{ width: '90px', textAlign: 'right', padding: '0.2rem 0.4rem', fontSize: '0.85rem' }} 
                            />
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>฿</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>ยกเลิก</button>
            <button type="submit" className="btn btn-primary">บันทึกสายพันธุ์ส้ม</button>
          </div>
        </form>
      </div>
    </div>
  );
};
