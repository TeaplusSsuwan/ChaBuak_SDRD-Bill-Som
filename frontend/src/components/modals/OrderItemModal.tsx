import React, { useState } from 'react';
import { Product, ProductGradeSetting } from '../../types';
import { ORANGE_GRADES, getGradeBadge } from '../../constants/grades';
import { ArrowLeft, Check, Package, Calculator } from 'lucide-react';

interface OrderItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  orderModalStep: 'SELECT_PRODUCT' | 'SELECT_QUANTITY';
  setOrderModalStep: (step: 'SELECT_PRODUCT' | 'SELECT_QUANTITY') => void;
  orderSelectedProduct: Product | null;
  selectProductForOrder: (product: Product) => void;
  gradeWeights: Record<string, number>;
  setGradeWeights: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  gradePrices: Record<string, number>;
  setGradePrices: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  handleConfirmOrderItem: (basketsMap?: Record<string, number>, remaindersMap?: Record<string, number>) => void;
}

export const OrderItemModal: React.FC<OrderItemModalProps> = ({
  isOpen,
  onClose,
  products,
  orderModalStep,
  setOrderModalStep,
  orderSelectedProduct,
  selectProductForOrder,
  gradeWeights,
  setGradeWeights,
  gradePrices,
  setGradePrices,
  handleConfirmOrderItem,
}) => {
  // Calculation mode: BASKET or DIRECT
  const [calcMode, setCalcMode] = useState<'BASKET' | 'DIRECT'>('BASKET');
  const [basketKgInput, setBasketKgInput] = useState<string>('22');
  const [gradeBaskets, setGradeBaskets] = useState<Record<string, number>>({});
  const [gradeRemainders, setGradeRemainders] = useState<Record<string, number>>({});

  if (!isOpen) return null;

  const basketWeightConst = parseFloat(basketKgInput) || 22;

  // Handle basket/remainder changes and sync to gradeWeights
  const handleBasketChange = (gradeCode: string, basketsVal: number) => {
    const newBaskets = { ...gradeBaskets, [gradeCode]: basketsVal };
    setGradeBaskets(newBaskets);

    const r = gradeRemainders[gradeCode] || 0;
    const computedWeight = parseFloat(((basketsVal * basketWeightConst) + r).toFixed(2));
    setGradeWeights(prev => ({ ...prev, [gradeCode]: computedWeight }));
  };

  const handleRemainderChange = (gradeCode: string, remainderVal: number) => {
    const newRemainders = { ...gradeRemainders, [gradeCode]: remainderVal };
    setGradeRemainders(newRemainders);

    const b = gradeBaskets[gradeCode] || 0;
    const computedWeight = parseFloat(((b * basketWeightConst) + remainderVal).toFixed(2));
    setGradeWeights(prev => ({ ...prev, [gradeCode]: computedWeight }));
  };

  const handleBasketWeightConstChange = (newConstStr: string) => {
    setBasketKgInput(newConstStr);
    const newConst = parseFloat(newConstStr) || 22;

    const newWeights: Record<string, number> = { ...gradeWeights };
    Object.keys(gradeBaskets).forEach(code => {
      const b = gradeBaskets[code] || 0;
      const r = gradeRemainders[code] || 0;
      if (b > 0 || r > 0) {
        newWeights[code] = parseFloat(((b * newConst) + r).toFixed(2));
      }
    });
    setGradeWeights(newWeights);
  };

  // Extract enabled grades for currently selected product
  const getProductActiveGrades = () => {
    if (!orderSelectedProduct) return ORANGE_GRADES;

    if (orderSelectedProduct.gradesConfig) {
      try {
        const parsed: ProductGradeSetting[] = typeof orderSelectedProduct.gradesConfig === 'string'
          ? JSON.parse(orderSelectedProduct.gradesConfig)
          : orderSelectedProduct.gradesConfig;
        
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Filter to enabled grades (with 'ปัด' always enabled)
          const enabledMap = new Map(parsed.filter(p => p.enabled || p.code === 'ปัด').map(p => [p.code, p]));
          return ORANGE_GRADES.filter(og => enabledMap.has(og.code));
        }
      } catch (e) {
        console.error('Parse product grades error:', e);
      }
    }
    return ORANGE_GRADES;
  };

  const activeGrades = getProductActiveGrades();

  // Calculate totals
  const totalBaskets = activeGrades.reduce((sum, g) => sum + (gradeBaskets[g.code] || 0), 0);
  const totalWeight = activeGrades.reduce((sum, g) => sum + (gradeWeights[g.code] || 0), 0);
  const totalAmount = activeGrades.reduce((sum, g) => {
    const w = gradeWeights[g.code] || 0;
    const p = gradePrices[g.code] || 0;
    return sum + (w * p);
  }, 0);

  return (
    <div className="modal-overlay">
      <div 
        className="modal-content" 
        style={{ 
          maxWidth: orderModalStep === 'SELECT_PRODUCT' ? '700px' : '820px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          padding: '1.25rem'
        }}
      >
        {/* MODAL HEADER */}
        <div className="modal-header" style={{ marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {orderModalStep === 'SELECT_QUANTITY' && (
              <button 
                type="button" 
                className="btn btn-outline" 
                style={{ padding: '0.2rem 0.5rem', fontSize: '0.8rem' }} 
                onClick={() => setOrderModalStep('SELECT_PRODUCT')}
              >
                <ArrowLeft size={15} /> เปลี่ยนสายพันธุ์
              </button>
            )}
            <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800 }}>
              {orderModalStep === 'SELECT_PRODUCT' ? '1. เลือกสายพันธุ์ส้ม' : `2. ชั่งน้ำหนักคัดเกรด: ${orderSelectedProduct?.name}`}
            </h2>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        {/* STEP 1: SELECT VARIETY */}
        {orderModalStep === 'SELECT_PRODUCT' && (
          <div style={{ overflowY: 'auto', flex: 1, padding: '0.25rem 0' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '0.85rem' }}>
              {products.map(prod => (
                <div 
                  key={prod.id} 
                  className="card" 
                  style={{ 
                    cursor: 'pointer', 
                    border: '1px solid var(--border)',
                    padding: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    transition: 'transform 0.15s, border-color 0.15s',
                    background: '#ffffff'
                  }}
                  onClick={() => selectProductForOrder(prod)}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#ea580c')}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.35rem' }}>
                      <Package size={18} color="#ea580c" />
                      <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>{prod.name}</h3>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0 0 0.75rem 0', lineHeight: 1.3 }}>
                      {prod.description || 'ส้มคัดเกรดสดใหม่จากสวน'}
                    </p>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '0.5rem' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ราคากลาง:</span>
                    <span style={{ fontWeight: 800, color: '#ea580c', fontSize: '1rem' }}>
                      {prod.pricePerKg.toFixed(2)} ฿/กก.
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: ENTER BASKETS / WEIGHTS & PRICES PER GRADE */}
        {orderModalStep === 'SELECT_QUANTITY' && orderSelectedProduct && (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
            {/* BASKET MODE CONTROLS */}
            <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#ea580c' }}>คิดน้ำหนัก:</span>
                <div style={{ display: 'flex', gap: '0.25rem', background: '#ffedd5', padding: '0.15rem', borderRadius: 'var(--radius-sm)' }}>
                  <button
                    type="button"
                    className="btn"
                    style={{
                      padding: '0.2rem 0.55rem',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      background: calcMode === 'BASKET' ? '#ea580c' : 'transparent',
                      color: calcMode === 'BASKET' ? '#ffffff' : '#9a3412',
                      border: 'none',
                      borderRadius: '3px',
                    }}
                    onClick={() => setCalcMode('BASKET')}
                  >
                    🧺 ระบบตะกร้า
                  </button>
                  <button
                    type="button"
                    className="btn"
                    style={{
                      padding: '0.2rem 0.55rem',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      background: calcMode === 'DIRECT' ? '#ea580c' : 'transparent',
                      color: calcMode === 'DIRECT' ? '#ffffff' : '#9a3412',
                      border: 'none',
                      borderRadius: '3px',
                    }}
                    onClick={() => setCalcMode('DIRECT')}
                  >
                    ⚖️ กิโลกรัมโดยตรง
                  </button>
                </div>
              </div>

              {calcMode === 'BASKET' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span style={{ fontSize: '0.8rem', color: '#0369a1', fontWeight: 700 }}>
                    <Calculator size={14} style={{ verticalAlign: 'middle', marginRight: '0.2rem' }} />
                    ชั่งมาตรฐาน:
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                    <input 
                      type="number" 
                      step="0.5"
                      value={basketKgInput} 
                      onChange={(e) => handleBasketWeightConstChange(e.target.value)} 
                      className="form-input" 
                      style={{ width: '60px', textAlign: 'center', fontWeight: 800, color: '#0369a1', padding: '0.15rem 0.3rem', fontSize: '0.85rem' }} 
                    />
                    <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>กก./ตะกร้า</span>
                  </div>
                </div>
              )}
            </div>

            {/* SCROLLABLE GRADES TABLE WITH COMPACT ROWS */}
            <div style={{ overflowY: 'auto', flex: 1, maxHeight: '42vh', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', marginBottom: '0.75rem' }}>
              <table className="data-table" style={{ margin: 0 }}>
                <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: '#f8fafc' }}>
                  <tr>
                    <th style={{ padding: '0.4rem 0.6rem', fontSize: '0.8rem' }}>เกรดคุณภาพ (เบอร์ 2-7 และ ปัด)</th>
                    {calcMode === 'BASKET' && (
                      <>
                        <th style={{ textAlign: 'center', width: '90px', padding: '0.4rem 0.3rem', fontSize: '0.8rem' }}>จำนวน (ตะกร้า)</th>
                        <th style={{ textAlign: 'center', width: '80px', padding: '0.4rem 0.3rem', fontSize: '0.8rem' }}>เศษ (กก.)</th>
                      </>
                    )}
                    <th style={{ textAlign: 'right', width: '110px', padding: '0.4rem 0.5rem', fontSize: '0.8rem' }}>น้ำหนัก (กก.)</th>
                    <th style={{ textAlign: 'right', width: '100px', padding: '0.4rem 0.5rem', fontSize: '0.8rem' }}>ราคา/กก. (฿)</th>
                    <th style={{ textAlign: 'right', width: '120px', padding: '0.4rem 0.6rem', fontSize: '0.8rem' }}>รวมเงิน (฿)</th>
                  </tr>
                </thead>
                <tbody>
                  {activeGrades.map(g => {
                    const badge = getGradeBadge(g.code);
                    const weight = gradeWeights[g.code] || 0;
                    const price = gradePrices[g.code] !== undefined ? gradePrices[g.code] : (orderSelectedProduct.pricePerKg * g.multiplier);
                    const rowAmount = weight * price;
                    const b = gradeBaskets[g.code] || 0;
                    const r = gradeRemainders[g.code] || 0;

                    return (
                      <tr key={g.code}>
                        <td style={{ padding: '0.35rem 0.6rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <span style={{ 
                              background: badge.badgeBg, 
                              color: badge.badgeColor, 
                              padding: '0.15rem 0.4rem', 
                              borderRadius: '3px', 
                              fontWeight: 800, 
                              fontSize: '0.7rem',
                              whiteSpace: 'nowrap'
                            }}>
                              {g.code === 'ปัด' ? 'ปัด' : `เบอร์ ${g.code}`}
                            </span>
                            <div>
                              <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{g.name.split(' ')[0]}</div>
                              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.2 }}>{g.name.split('(')[1]?.replace(')', '') || g.desc}</div>
                            </div>
                          </div>
                        </td>

                        {/* BASKETS INPUT (IN BASKET MODE) */}
                        {calcMode === 'BASKET' && (
                          <>
                            <td style={{ textAlign: 'center', padding: '0.25rem 0.3rem' }}>
                              <input 
                                type="number" 
                                step="1"
                                placeholder="0"
                                value={b || ''} 
                                onChange={(e) => handleBasketChange(g.code, parseInt(e.target.value) || 0)}
                                className="form-input"
                                style={{ width: '65px', textAlign: 'center', fontWeight: 700, padding: '0.2rem 0.3rem', fontSize: '0.85rem' }} 
                              />
                            </td>
                            <td style={{ textAlign: 'center', padding: '0.25rem 0.3rem' }}>
                              <input 
                                type="number" 
                                step="0.1"
                                placeholder="0"
                                value={r || ''} 
                                onChange={(e) => handleRemainderChange(g.code, parseFloat(e.target.value) || 0)}
                                className="form-input"
                                style={{ width: '60px', textAlign: 'center', padding: '0.2rem 0.3rem', fontSize: '0.85rem' }} 
                              />
                            </td>
                          </>
                        )}

                        {/* WEIGHT (KG) */}
                        <td style={{ textAlign: 'right', padding: '0.25rem 0.5rem' }}>
                          {calcMode === 'BASKET' ? (
                            <span style={{ fontWeight: 800, color: weight > 0 ? '#ea580c' : 'inherit', fontSize: '0.9rem' }}>
                              {weight.toFixed(2)} กก.
                            </span>
                          ) : (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.2rem' }}>
                              <input 
                                type="number" 
                                step="0.1"
                                placeholder="0"
                                value={weight || ''} 
                                onChange={(e) => setGradeWeights({ ...gradeWeights, [g.code]: parseFloat(e.target.value) || 0 })}
                                className="form-input"
                                style={{ width: '75px', textAlign: 'right', fontWeight: 700, color: '#ea580c', padding: '0.2rem 0.3rem', fontSize: '0.85rem' }} 
                              />
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>กก.</span>
                            </div>
                          )}
                        </td>

                        {/* PRICE PER KG */}
                        <td style={{ textAlign: 'right', padding: '0.25rem 0.5rem' }}>
                          <input 
                            type="number" 
                            step="0.5"
                            value={price} 
                            onChange={(e) => setGradePrices({ ...gradePrices, [g.code]: parseFloat(e.target.value) || 0 })}
                            className="form-input"
                            style={{ width: '70px', textAlign: 'right', padding: '0.2rem 0.3rem', fontSize: '0.85rem' }} 
                          />
                        </td>

                        {/* CALCULATED AMOUNT */}
                        <td style={{ textAlign: 'right', fontWeight: 800, color: weight > 0 ? '#ea580c' : 'inherit', padding: '0.25rem 0.6rem', fontSize: '0.9rem' }}>
                          {rowAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* SUMMARY FOOTER (COMPACT) */}
            <div style={{ background: '#f8fafc', padding: '0.6rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem', flexShrink: 0 }}>
              <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
                {calcMode === 'BASKET' && (
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ตะกร้ารวม: </span>
                    <span style={{ fontWeight: 800, color: '#0369a1', fontSize: '0.95rem' }}>{totalBaskets} ตะกร้า</span>
                  </div>
                )}
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>น้ำหนักรวม: </span>
                  <span style={{ fontWeight: 800, color: 'var(--text-main)', fontSize: '0.95rem' }}>{totalWeight.toFixed(2)} กก.</span>
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ยอดเงินสุทธิ: </span>
                <span style={{ fontSize: '1.2rem', fontWeight: 900, color: '#ea580c' }}>{totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</span>
              </div>
            </div>

            {/* MODAL ACTION BUTTONS PINNED AT BOTTOM */}
            <div className="modal-footer" style={{ margin: 0, padding: 0, display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', flexShrink: 0 }}>
              <button type="button" className="btn btn-outline" style={{ padding: '0.45rem 1rem' }} onClick={onClose}>ยกเลิก</button>
              <button 
                type="button" 
                className="btn btn-primary" 
                style={{ padding: '0.45rem 1.25rem' }} 
                onClick={() => handleConfirmOrderItem(calcMode === 'BASKET' ? gradeBaskets : undefined, calcMode === 'BASKET' ? gradeRemainders : undefined)}
              >
                <Check size={16} /> ยืนยันเพิ่มรายการส้มลงในบิล
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
