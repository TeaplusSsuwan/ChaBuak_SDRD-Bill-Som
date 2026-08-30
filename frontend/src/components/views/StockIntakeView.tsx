import React, { useState } from 'react';
import { StockIntake, Product, StockIntakeItem, Supplier, ProductGradeSetting } from '../../types';
import { ALL_INTAKE_GRADES, getGradeBadge } from '../../constants/grades';
import { Plus, Printer, Trash2, Users, Calculator, ShieldCheck, Sparkles, RotateCcw, ArrowRight, CheckCircle2, AlertTriangle, Scale, Pencil, Check } from 'lucide-react';

interface StockIntakeViewProps {
  stockIntakes: StockIntake[];
  products: Product[];
  suppliers: Supplier[];
  fetchStockIntakes: () => void;
  fetchStock: () => void;
  setSelectedIntake: (intake: StockIntake) => void;
  setCurrentPage: (page: string) => void;
}

export const StockIntakeView: React.FC<StockIntakeViewProps> = ({
  stockIntakes,
  products,
  suppliers,
  fetchStockIntakes,
  fetchStock,
  setSelectedIntake,
  setCurrentPage,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState<number | string>('');
  const [supplierName, setSupplierName] = useState('');
  const [phone, setPhone] = useState('');
  const [intakeDate, setIntakeDate] = useState(new Date().toISOString().split('T')[0]);
  const [remarks, setRemarks] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<number | string>('');

  // Basket Calculation Parameters bound to selected variety
  const [totalBasketsInput, setTotalBasketsInput] = useState<string>('38');
  const [basketKgInput, setBasketKgInput] = useState<string>('22');

  // Rows data: { baskets: number, remainder: number, price: number }
  const [gradeBaskets, setGradeBaskets] = useState<Record<string, number>>({});
  const [gradeRemainders, setGradeRemainders] = useState<Record<string, number>>({});
  const [gradePrices, setGradePrices] = useState<Record<string, number>>({});

  const [intakeItems, setIntakeItems] = useState<StockIntakeItem[]>([]);
  const [auditModalOpen, setAuditModalOpen] = useState(false);

  // Target Price Adjustment State in Audit Modal
  const [customAvgNoPadInput, setCustomAvgNoPadInput] = useState<string>('');
  const [customAvgAllInput, setCustomAvgAllInput] = useState<string>('');
  const [activeAdjustmentMode, setActiveAdjustmentMode] = useState<'NO_PAD' | 'ALL' | null>(null);
  const [customGradePricesInput, setCustomGradePricesInput] = useState<Record<string, string>>({});
  const [editingGrades, setEditingGrades] = useState<Record<string, boolean>>({});
  const [appliedNotification, setAppliedNotification] = useState<boolean>(false);

  const handleSupplierSelectChange = (idVal: string) => {
    setSelectedSupplierId(idVal);
    if (idVal === '') {
      setSupplierName('');
      setPhone('');
    } else {
      const found = suppliers.find(s => s.id === Number(idVal));
      if (found) {
        setSupplierName(found.name);
        setPhone(found.phone || '');
        if (found.bankAccount) {
          setRemarks(prev => prev || `โอนเงิน: ${found.bankName || ''} ${found.bankAccount}`);
        }
      }
    }
  };

  const handleSelectProduct = (productId: number) => {
    setSelectedProductId(productId);
    const prod = products.find(p => p.id === productId);
    const initialBaskets: Record<string, number> = {};
    const initialRemainders: Record<string, number> = {};
    const initialPrices: Record<string, number> = {};

    let activeGradeConfigs: ProductGradeSetting[] = [];
    if (prod && prod.gradesConfig) {
      try {
        const parsed = typeof prod.gradesConfig === 'string' ? JSON.parse(prod.gradesConfig) : prod.gradesConfig;
        if (Array.isArray(parsed)) activeGradeConfigs = parsed;
      } catch (e) {
        console.error('Parse intake prod error:', e);
      }
    }

    ALL_INTAKE_GRADES.forEach(g => {
      initialBaskets[g.code] = 0;
      initialRemainders[g.code] = 0;

      if (g.code === 'เสีย/ทิ้ง') {
        initialPrices[g.code] = 0; // Default price 0 for waste
      } else {
        const customSetting = activeGradeConfigs.find(c => c.code === g.code);
        if (customSetting && customSetting.price) {
          initialPrices[g.code] = parseFloat((customSetting.price * 0.7).toFixed(2));
        } else if (prod) {
          initialPrices[g.code] = parseFloat((prod.pricePerKg * g.multiplier * 0.7).toFixed(2));
        } else {
          initialPrices[g.code] = 0;
        }
      }
    });

    setGradeBaskets(initialBaskets);
    setGradeRemainders(initialRemainders);
    setGradePrices(initialPrices);
  };

  const basketWeightConst = parseFloat(basketKgInput) || 22;

  // Calculate live row values
  const getRowWeight = (code: string) => {
    const b = gradeBaskets[code] || 0;
    const r = gradeRemainders[code] || 0;
    return parseFloat(((b * basketWeightConst) + r).toFixed(2));
  };

  const getRowAmount = (code: string) => {
    const w = getRowWeight(code);
    const p = gradePrices[code] || 0;
    return parseFloat((w * p).toFixed(2));
  };

  // Totals in the current active weighing sheet
  const currentSheetBaskets = ALL_INTAKE_GRADES.reduce((sum, g) => sum + (gradeBaskets[g.code] || 0), 0);
  const currentSheetWeight = ALL_INTAKE_GRADES.reduce((sum, g) => sum + getRowWeight(g.code), 0);
  const currentSheetAmount = ALL_INTAKE_GRADES.reduce((sum, g) => sum + getRowAmount(g.code), 0);

  // Weight & Amount excluding 'ปัด' and 'เสีย/ทิ้ง'
  const currentSheetNoPadWeight = ALL_INTAKE_GRADES
    .filter(g => g.code !== 'ปัด' && g.code !== 'เสีย/ทิ้ง')
    .reduce((sum, g) => sum + getRowWeight(g.code), 0);

  const currentSheetNoPadAmount = ALL_INTAKE_GRADES
    .filter(g => g.code !== 'ปัด' && g.code !== 'เสีย/ทิ้ง')
    .reduce((sum, g) => sum + getRowAmount(g.code), 0);

  // Overall active calculations for modal
  const activeWeight = selectedProductId !== '' 
    ? currentSheetWeight 
    : intakeItems.reduce((sum, it) => sum + it.weightKg, 0);

  const activeAmount = selectedProductId !== '' 
    ? currentSheetAmount 
    : intakeItems.reduce((sum, it) => sum + it.amount, 0);

  const activeNoPadWeight = selectedProductId !== ''
    ? currentSheetNoPadWeight
    : intakeItems.filter(it => it.grade !== 'ปัด' && it.grade !== 'เสีย/ทิ้ง').reduce((sum, it) => sum + it.weightKg, 0);

  const activeNoPadAmount = selectedProductId !== ''
    ? currentSheetNoPadAmount
    : intakeItems.filter(it => it.grade !== 'ปัด' && it.grade !== 'เสีย/ทิ้ง').reduce((sum, it) => sum + it.amount, 0);

  // Formula: น้ำหนักรวม ÷ ชั่ง (น้ำหนัก กก./ตะกร้า) -> จำนวนตะกร้าที่ต้องใช้
  const auditAvgBaskets = basketWeightConst > 0 ? (activeWeight / basketWeightConst) : 0;
  const auditAvgPriceNoPad = activeNoPadWeight > 0 ? (activeNoPadAmount / activeNoPadWeight) : 0;
  const auditAvgPriceAll = activeWeight > 0 ? (activeAmount / activeWeight) : 0;

  // Open Audit Modal with fresh target values
  const handleOpenAuditModal = () => {
    setCustomAvgNoPadInput(auditAvgPriceNoPad > 0 ? auditAvgPriceNoPad.toFixed(2) : '');
    setCustomAvgAllInput(auditAvgPriceAll > 0 ? auditAvgPriceAll.toFixed(2) : '');
    setActiveAdjustmentMode(null);
    setCustomGradePricesInput({});
    setAppliedNotification(false);
    setAuditModalOpen(true);
  };

  // Target Price Adjustment Calculations
  const targetNoPadVal = parseFloat(customAvgNoPadInput) || 0;
  const targetAllVal = parseFloat(customAvgAllInput) || 0;

  const targetPriceVal = activeAdjustmentMode === 'NO_PAD' ? targetNoPadVal : targetAllVal;
  const baseAvgPrice = activeAdjustmentMode === 'NO_PAD' ? auditAvgPriceNoPad : auditAvgPriceAll;
  const isAdjustmentActive = activeAdjustmentMode !== null && targetPriceVal > 0 && baseAvgPrice > 0;
  const priceRatio = (isAdjustmentActive && baseAvgPrice > 0) ? (targetPriceVal / baseAvgPrice) : 1;

  // Base Ratio Suggested Prices
  const ratioSuggestedPrices: Record<string, number> = {};
  ALL_INTAKE_GRADES.forEach(g => {
    const currP = gradePrices[g.code] || 0;
    if (activeAdjustmentMode === 'NO_PAD') {
      if (g.code !== 'ปัด' && g.code !== 'เสีย/ทิ้ง') {
        ratioSuggestedPrices[g.code] = parseFloat((currP * priceRatio).toFixed(2));
      } else {
        ratioSuggestedPrices[g.code] = currP;
      }
    } else if (activeAdjustmentMode === 'ALL') {
      if (g.code !== 'เสีย/ทิ้ง') {
        ratioSuggestedPrices[g.code] = parseFloat((currP * priceRatio).toFixed(2));
      } else {
        ratioSuggestedPrices[g.code] = 0;
      }
    } else {
      ratioSuggestedPrices[g.code] = currP;
    }
  });

  // Effective Suggested Prices: merges user manual input from customGradePricesInput with ratioSuggestedPrices
  const effectivePrices: Record<string, number> = {};
  ALL_INTAKE_GRADES.forEach(g => {
    if (customGradePricesInput[g.code] !== undefined && customGradePricesInput[g.code] !== '') {
      effectivePrices[g.code] = parseFloat(customGradePricesInput[g.code]) || 0;
    } else {
      effectivePrices[g.code] = ratioSuggestedPrices[g.code] || 0;
    }
  });

  // Calculate actual resulting amounts & averages with effectivePrices
  const currentResultingTotalAmount = ALL_INTAKE_GRADES.reduce((sum, g) => {
    const w = getRowWeight(g.code);
    const p = effectivePrices[g.code] || 0;
    return sum + (w * p);
  }, 0);

  const currentResultingNoPadAmount = ALL_INTAKE_GRADES
    .filter(g => g.code !== 'ปัด' && g.code !== 'เสีย/ทิ้ง')
    .reduce((sum, g) => sum + (getRowWeight(g.code) * (effectivePrices[g.code] || 0)), 0);

  const currentResultingAvgNoPad = activeNoPadWeight > 0 ? (currentResultingNoPadAmount / activeNoPadWeight) : 0;
  const currentResultingAvgAll = activeWeight > 0 ? (currentResultingTotalAmount / activeWeight) : 0;

  const activeTargetAvgPrice = activeAdjustmentMode === 'NO_PAD' ? targetNoPadVal : targetAllVal;
  const currentResultingActiveAvg = activeAdjustmentMode === 'NO_PAD' ? currentResultingAvgNoPad : currentResultingAvgAll;

  // Consistency Check
  const consistencyDelta = currentResultingActiveAvg - activeTargetAvgPrice;
  const isConsistent = Math.abs(consistencyDelta) < 0.02; // within 0.02 Baht tolerance
  const amountDiff = currentResultingTotalAmount - activeAmount;
  const priceDiff = targetPriceVal - baseAvgPrice;
  const pricePercentDiff = baseAvgPrice > 0 ? ((priceDiff / baseAvgPrice) * 100) : 0;

  const handleAutoBalancePrices = () => {
    const fresh: Record<string, string> = {};
    ALL_INTAKE_GRADES.forEach(g => {
      fresh[g.code] = (ratioSuggestedPrices[g.code] || 0).toFixed(2);
    });
    setCustomGradePricesInput(fresh);
  };

  const toggleGradeEdit = (code: string) => {
    setEditingGrades(prev => {
      const nextState = !prev[code];
      if (nextState && !customGradePricesInput[code]) {
        setCustomGradePricesInput(p => ({
          ...p,
          [code]: (ratioSuggestedPrices[code] || 0).toFixed(2)
        }));
      }
      return { ...prev, [code]: nextState };
    });
    setAppliedNotification(false);
  };

  const revertGradeToAuto = (code: string) => {
    setEditingGrades(prev => ({ ...prev, [code]: false }));
    setCustomGradePricesInput(prev => {
      const copy = { ...prev };
      delete copy[code];
      return copy;
    });
    setAppliedNotification(false);
  };

  // Apply effective prices to gradePrices and items
  const handleApplySuggestedPrices = () => {
    setGradePrices(effectivePrices);

    // If there are existing items in the table, update their prices as well
    if (intakeItems.length > 0) {
      const updated = intakeItems.map(item => {
        const newP = effectivePrices[item.grade];
        if (newP !== undefined) {
          const newAmt = parseFloat((item.weightKg * newP).toFixed(2));
          return { ...item, buyPricePerKg: newP, amount: newAmt };
        }
        return item;
      });
      setIntakeItems(updated);
    }

    setAppliedNotification(true);
    setTimeout(() => setAppliedNotification(false), 4000);
  };

  const handleResetTargetPrices = () => {
    setCustomAvgNoPadInput(auditAvgPriceNoPad > 0 ? auditAvgPriceNoPad.toFixed(2) : '');
    setCustomAvgAllInput(auditAvgPriceAll > 0 ? auditAvgPriceAll.toFixed(2) : '');
    setActiveAdjustmentMode(null);
    setCustomGradePricesInput({});
    setAppliedNotification(false);
  };

  // Add all rows from the weighing sheet
  const handleAddAllGradeItems = () => {
    const prod = products.find(p => p.id === Number(selectedProductId));
    if (!prod) {
      alert('กรุณาเลือกสายพันธุ์ส้ม');
      return;
    }

    const newItems: StockIntakeItem[] = [];
    ALL_INTAKE_GRADES.forEach(g => {
      const b = gradeBaskets[g.code] || 0;
      const r = gradeRemainders[g.code] || 0;
      const w = getRowWeight(g.code);
      const p = gradePrices[g.code] || 0;
      const lineAmt = getRowAmount(g.code);

      if (w > 0 || b > 0 || r > 0) {
        newItems.push({
          productId: prod.id,
          productName: `${prod.name} [เกรด ${g.code}]`,
          grade: g.code,
          baskets: b,
          remainderKg: r,
          buyPricePerKg: p,
          weightKg: w,
          amount: lineAmt
        });
      }
    });

    if (newItems.length === 0) {
      alert('กรุณาระบุจำนวนตะกร้าหรือน้ำหนักอย่างน้อย 1 เกรด');
      return;
    }

    const filtered = intakeItems.filter(item => !item.productName.startsWith(prod.name));
    setIntakeItems([...filtered, ...newItems]);
    setSelectedProductId('');
  };

  const handleSubmitIntake = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierName) {
      alert('กรุณาระบุชื่อสวนส้ม / เกษตรกรผู้ขาย');
      return;
    }
    if (intakeItems.length === 0) {
      alert('กรุณาเพิ่มรายการส้มรับซื้ออย่างน้อย 1 รายการ');
      return;
    }

    try {
      const payload = {
        supplierId: selectedSupplierId ? Number(selectedSupplierId) : null,
        supplierName,
        phone,
        intakeDate,
        totalBaskets: intakeItems.reduce((sum, it) => sum + (it.baskets || 0), 0) || (parseFloat(totalBasketsInput) || null),
        basketKg: parseFloat(basketKgInput) || 22,
        remarks,
        discount: 0,
        items: intakeItems
      };

      const res = await fetch('/api/stock-intakes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setSelectedSupplierId('');
        setSupplierName('');
        setPhone('');
        setRemarks('');
        setIntakeItems([]);
        setShowForm(false);
        fetchStockIntakes();
        fetchStock();
      }
    } catch (err) {
      console.error('Create intake error:', err);
    }
  };

  const handleDeleteIntake = async (id: number) => {
    if (!window.confirm('คุณต้องการยกเลิกใบรับซื้อส้มนี้ใช่หรือไม่? (สต็อกจะถูกปรับทอนออกจากคลังอัตโนมัติ)')) return;
    try {
      const res = await fetch(`/api/stock-intakes/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchStockIntakes();
        fetchStock();
      }
    } catch (err) {
      console.error('Delete intake error:', err);
    }
  };

  const subTotal = intakeItems.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
            🚜 บันทึกรายการรับซื้อส้มเข้าคลัง (Orange Stock Intakes)
          </h2>
          <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            ระบบคำนวณตะกร้า+เศษผูกตามสายพันธุ์ พร้อมปุ่มตรวจสอบความถูกต้องและเกรดเสีย/ทิ้ง
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-outline" onClick={() => setCurrentPage('suppliers')}>
            <Users size={16} /> จัดการรายชื่อสวนส้ม/เกษตรกร
          </button>
          {!showForm && (
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>
              <Plus size={16} /> สร้างใบรับซื้อส้มใหม่
            </button>
          )}
        </div>
      </div>

      {/* FORM FOR RECORDING NEW INTAKE WITH BASKET SYSTEM BOUND TO VARIETY */}
      {showForm && (
        <form onSubmit={handleSubmitIntake} style={{ background: '#ffffff', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '1.5rem', marginBottom: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
          {/* SECTION 1: SUPPLIER & DATE INFO */}
          <div style={{ background: '#f8fafc', border: '1px solid var(--border)', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.05rem', fontWeight: 700, color: '#ea580c' }}>
              1. ข้อมูลสวนส้ม / เกษตรกรผู้ขาย
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ fontWeight: 700 }}>ชื่อสวนส้ม / เกษตรกรผู้ขาย *</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <select 
                    value={selectedSupplierId} 
                    onChange={(e) => handleSupplierSelectChange(e.target.value)}
                    className="form-input"
                    style={{ maxWidth: '180px' }}
                  >
                    <option value="">-- เลือกลูกสวน --</option>
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                  <input 
                    type="text" 
                    value={supplierName} 
                    onChange={(e) => {
                      setSupplierName(e.target.value);
                      setSelectedSupplierId('');
                    }} 
                    className="form-input" 
                    placeholder="เช่น อ้ายเจริญ หรือ สวนลุงสม"
                    required 
                  />
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">เบอร์โทรติดต่อ</label>
                <input 
                  type="text" 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)} 
                  className="form-input" 
                  placeholder="081-234-5678" 
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">วันที่ส้มเข้า *</label>
                <input 
                  type="date" 
                  value={intakeDate} 
                  onChange={(e) => setIntakeDate(e.target.value)} 
                  className="form-input" 
                  required 
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: WEIGHING SHEET WITH BASKETS BOUND TO SELECTED VARIETY */}
          <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, fontSize: '1.05rem', color: '#ea580c' }}>
                <Calculator size={18} /> 2. ชั่งน้ำหนักและคัดเกรดส้มรับซื้อ (ระบบตะกร้าผูกตามสายพันธุ์)
              </div>
            </div>

            {/* VARIETY SELECTION & BASKET SETTINGS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', background: '#ffffff', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid #fed7aa', marginBottom: '1rem' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ fontWeight: 700, color: 'var(--text-main)' }}>ชนิดส้ม (สายพันธุ์ที่นำมาส่ง) *</label>
                <select 
                  value={selectedProductId} 
                  onChange={(e) => handleSelectProduct(Number(e.target.value))}
                  className="form-input"
                >
                  <option value="">-- เลือกชนิดส้ม (เช่น ส้มลาย, สายน้ำผึ้ง) --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              {selectedProductId !== '' && (
                <>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ color: '#ea580c', fontWeight: 700 }}>ส้มเข้า (จำนวนตะกร้า)</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <input 
                        type="number" 
                        value={totalBasketsInput} 
                        onChange={(e) => setTotalBasketsInput(e.target.value)} 
                        className="form-input" 
                        placeholder="38"
                        style={{ fontWeight: 800, color: '#ea580c', fontSize: '1.05rem', textAlign: 'center' }}
                      />
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>ตะกร้า</span>
                    </div>
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ color: '#0284c7', fontWeight: 700 }}>ชั่ง (น้ำหนัก กก./ตะกร้า)</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <input 
                        type="number" 
                        step="0.5"
                        value={basketKgInput} 
                        onChange={(e) => setBasketKgInput(e.target.value)} 
                        className="form-input" 
                        placeholder="22"
                        style={{ fontWeight: 800, color: '#0284c7', fontSize: '1.05rem', textAlign: 'center' }}
                      />
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>กก./ตะกร้า</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {selectedProductId !== '' && (
              <div>
                {/* SUMMARY STATS BAR */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ 
                    padding: '0.35rem 0.75rem', 
                    borderRadius: 'var(--radius-sm)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.35rem',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    background: '#f8fafc',
                    color: '#475569',
                    border: '1px solid #e2e8f0'
                  }}>
                    <span>ลงรายการในตาราง: <strong>{currentSheetBaskets}</strong> ตะกร้า</span>
                  </div>

                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    น้ำหนักคำนวณรวม: <strong style={{ color: '#ea580c', fontSize: '0.95rem' }}>{currentSheetWeight.toFixed(2)}</strong> กก.
                  </span>
                </div>

                {/* GRADES WEIGHING TABLE */}
                <div style={{ overflowX: 'auto', marginBottom: '1rem' }}>
                  <table className="data-table" style={{ background: 'white' }}>
                    <thead>
                      <tr>
                        <th style={{ width: '130px' }}>เบอร์ / เกรด</th>
                        <th style={{ textAlign: 'center', width: '110px' }}>จำนวน (ตะกร้า)</th>
                        <th style={{ textAlign: 'center', width: '100px' }}>เศษ (กก.)</th>
                        <th style={{ textAlign: 'right', width: '120px' }}>น้ำหนัก (กก. Auto)</th>
                        <th style={{ textAlign: 'right', width: '120px' }}>ราคา (฿/กก.)</th>
                        <th style={{ textAlign: 'right', width: '140px' }}>จำนวนเงิน (บาท)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ALL_INTAKE_GRADES.map(g => {
                        const badge = getGradeBadge(g.code);
                        const isWaste = g.code === 'เสีย/ทิ้ง';
                        const b = gradeBaskets[g.code] || 0;
                        const r = gradeRemainders[g.code] || 0;
                        const p = gradePrices[g.code] || 0;
                        const rowWeight = getRowWeight(g.code);
                        const rowAmount = getRowAmount(g.code);

                        return (
                          <tr key={g.code} style={{ background: isWaste ? '#fff1f2' : undefined }}>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <span style={{ 
                                  background: badge.badgeBg, 
                                  color: badge.badgeColor, 
                                  padding: '0.15rem 0.45rem', 
                                  borderRadius: '4px', 
                                  fontWeight: 800, 
                                  fontSize: '0.75rem',
                                  whiteSpace: 'nowrap'
                                }}>
                                  {g.code === 'ปัด' ? 'ปัด' : isWaste ? 'เสีย/ทิ้ง' : `เบอร์ ${g.code}`}
                                </span>
                                <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>
                                  {isWaste ? 'ส้มเสีย/ทิ้ง' : g.name.split(' ')[0]}
                                </span>
                              </div>
                              {isWaste && (
                                <div style={{ fontSize: '0.7rem', color: '#991b1b', marginTop: '0.1rem' }}>
                                  *ไม่นำเข้าสต็อก
                                </div>
                              )}
                            </td>

                            {/* BASKETS INPUT */}
                            <td style={{ textAlign: 'center' }}>
                              <input 
                                type="number" 
                                step="1"
                                placeholder="0"
                                value={b || ''} 
                                onChange={(e) => setGradeBaskets({ ...gradeBaskets, [g.code]: parseInt(e.target.value) || 0 })}
                                className="form-input"
                                style={{ width: '80px', textAlign: 'center', fontWeight: 700, padding: '0.25rem 0.35rem', fontSize: '0.9rem' }} 
                              />
                            </td>

                            {/* REMAINDER KG INPUT */}
                            <td style={{ textAlign: 'center' }}>
                              <input 
                                type="number" 
                                step="0.1"
                                placeholder="0"
                                value={r || ''} 
                                onChange={(e) => setGradeRemainders({ ...gradeRemainders, [g.code]: parseFloat(e.target.value) || 0 })}
                                className="form-input"
                                style={{ width: '75px', textAlign: 'center', padding: '0.25rem 0.35rem', fontSize: '0.9rem' }} 
                              />
                            </td>

                            {/* CALCULATED WEIGHT */}
                            <td style={{ textAlign: 'right', fontWeight: 800, color: rowWeight > 0 ? (isWaste ? '#991b1b' : '#ea580c') : 'inherit' }}>
                              {rowWeight.toFixed(2)} กก.
                            </td>

                            {/* PRICE PER KG */}
                            <td style={{ textAlign: 'right' }}>
                              <input 
                                type="number" 
                                step="0.5"
                                value={p} 
                                onChange={(e) => setGradePrices({ ...gradePrices, [g.code]: parseFloat(e.target.value) || 0 })}
                                className="form-input"
                                style={{ width: '80px', textAlign: 'right', padding: '0.25rem 0.35rem', fontSize: '0.85rem' }} 
                              />
                            </td>

                            {/* CALCULATED AMOUNT */}
                            <td style={{ textAlign: 'right', fontWeight: 800, color: rowAmount > 0 ? '#ea580c' : 'inherit' }}>
                              {rowAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button 
                    type="button" 
                    className="btn btn-primary" 
                    style={{ padding: '0.6rem 1.35rem' }}
                    onClick={handleAddAllGradeItems}
                  >
                    + บันทึกรายการชั่งของสายพันธุ์นี้ลงในใบรับซื้อ
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* DRAFT ITEMS TABLE */}
          {intakeItems.length > 0 && (
            <div className="table-container" style={{ marginBottom: '1.25rem' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>รายการส้มรับซื้อ</th>
                    <th style={{ textAlign: 'center' }}>เกรด</th>
                    <th style={{ textAlign: 'center' }}>ตะกร้า + เศษ</th>
                    <th style={{ textAlign: 'right' }}>น้ำหนัก (กก.)</th>
                    <th style={{ textAlign: 'right' }}>ราคา (฿/กก.)</th>
                    <th style={{ textAlign: 'right' }}>รวมเงิน (บาท)</th>
                    <th style={{ textAlign: 'center', width: '70px' }}>ลบ</th>
                  </tr>
                </thead>
                <tbody>
                  {intakeItems.map((item, idx) => {
                    const badge = getGradeBadge(item.grade);
                    const isWaste = item.grade === 'เสีย/ทิ้ง';

                    return (
                      <tr key={idx} style={{ background: isWaste ? '#fff1f2' : undefined }}>
                        <td>{idx + 1}</td>
                        <td style={{ fontWeight: 600 }}>{item.productName}</td>
                        <td style={{ textAlign: 'center' }}>
                          <span style={{ 
                            background: badge.badgeBg, 
                            color: badge.badgeColor, 
                            padding: '0.15rem 0.45rem', 
                            borderRadius: '4px', 
                            fontWeight: 800, 
                            fontSize: '0.75rem' 
                          }}>
                            {item.grade === 'ปัด' ? 'ปัด' : isWaste ? 'เสีย/ทิ้ง' : `เบอร์ ${item.grade}`}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center', fontSize: '0.85rem' }}>
                          {item.baskets || 0} ตะกร้า {item.remainderKg ? `(+${item.remainderKg} กก.)` : ''}
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 700, color: isWaste ? '#991b1b' : '#ea580c' }}>
                          {item.weightKg.toFixed(2)} กก.
                        </td>
                        <td style={{ textAlign: 'right' }}>{item.buyPricePerKg.toFixed(2)} ฿</td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }}>
                          {item.amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <button type="button" className="btn btn-outline" style={{ padding: '0.2rem 0.4rem', color: '#dc2626', borderColor: '#fecaca' }} onClick={() => setIntakeItems(intakeItems.filter((_, i) => i !== idx))}>
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ flex: 1, minWidth: '280px', maxWidth: '400px' }}>
              <input 
                type="text" 
                value={remarks} 
                onChange={(e) => setRemarks(e.target.value)} 
                className="form-input" 
                placeholder="หมายเหตุเพิ่มเติม (เช่น ส้มผิวมัน, บัญชีโอนเงิน...)" 
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>ยอดจ่ายสวนรวม: </span>
                <span style={{ fontSize: '1.4rem', fontWeight: 900, color: '#ea580c' }}>{subTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท</span>
              </div>
              <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>ยกเลิก</button>
              <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.5rem' }}>บันทึกรับซื้อส้มเข้าคลัง</button>
            </div>
          </div>
        </form>
      )}

      {/* FLOATING ACTION BUTTON ON RIGHT OF SCREEN (ปุ่มลอยสำหรับเปิดดูช่องตรวจสอบความถูกต้อง) */}
      {showForm && (
        <button
          type="button"
          onClick={handleOpenAuditModal}
          style={{
            position: 'fixed',
            right: '24px',
            bottom: '36px',
            zIndex: 999,
            background: 'linear-gradient(135deg, #ea580c 0%, #c2410c 100%)',
            color: '#ffffff',
            border: 'none',
            borderRadius: '50px',
            padding: '0.85rem 1.35rem',
            boxShadow: '0 10px 25px -5px rgba(234, 88, 12, 0.4), 0 8px 10px -6px rgba(234, 88, 12, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            fontWeight: 800,
            fontSize: '0.95rem',
            cursor: 'pointer',
            transition: 'transform 0.2s, box-shadow 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px) scale(1.02)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
          }}
        >
          <ShieldCheck size={20} />
          <span>ช่องตรวจสอบ ความถูกต้อง</span>
          {activeWeight > 0 && (
            <span style={{ 
              background: '#fef08a', 
              color: '#dc2626', 
              padding: '0.15rem 0.5rem', 
              borderRadius: '12px', 
              fontSize: '0.75rem', 
              fontWeight: 900,
              marginLeft: '0.25rem'
            }}>
              {activeWeight.toFixed(0)} กก.
            </span>
          )}
        </button>
      )}

      {/* AUDIT MODAL DIALOG: SIDE-BY-SIDE ANIMATED LAYOUT */}
      {auditModalOpen && (
        <div className="modal-overlay" style={{ padding: '1rem', overflowY: 'auto' }}>
          <div className="audit-modal-container">
            
            {/* LEFT SIDE: USER-EDITABLE RECOMMENDATION BOX WITH LIVE CONSISTENCY VALIDATION */}
            {isAdjustmentActive && Math.abs(priceDiff) > 0.001 && (
              <div 
                style={{
                  flex: '1 1 560px',
                  maxWidth: '580px',
                  background: 'linear-gradient(135deg, #ffffff 0%, #fffbf5 100%)',
                  borderRadius: 'var(--radius-md, 12px)',
                  padding: '1.25rem',
                  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.25), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                  border: isConsistent ? '2px solid #16a34a' : '2px solid #ea580c',
                  animation: 'slideInLeft 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                  alignSelf: 'stretch'
                }}
              >
                {/* HEADER */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Sparkles size={20} color="#ea580c" />
                    <h3 style={{ fontWeight: 800, color: '#9a3412', fontSize: '1.05rem', margin: 0 }}>
                      แนะนำการปรับราคา (กด ✏️ เพื่อแก้ไขเฉพาะเกรดที่ต้องการ)
                    </h3>
                  </div>

                  <span style={{
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    padding: '0.25rem 0.65rem',
                    borderRadius: '20px',
                    background: priceDiff >= 0 ? '#dcfce7' : '#fee2e2',
                    color: priceDiff >= 0 ? '#166534' : '#991b1b'
                  }}>
                    เป้าหมาย {activeAdjustmentMode === 'NO_PAD' ? 'ไม่รวมปัด' : 'รวมทั้งหมด'}: {activeTargetAvgPrice.toFixed(2)} ฿ ({priceDiff >= 0 ? `+${priceDiff.toFixed(2)}` : priceDiff.toFixed(2)} ฿ / {pricePercentDiff >= 0 ? `+${pricePercentDiff.toFixed(1)}` : pricePercentDiff.toFixed(1)}%)
                  </span>
                </div>

                {/* HIGHLIGHTED TOTAL AMOUNT & VALIDATION STATUS */}
                <div style={{
                  background: '#ffffff',
                  border: `2px solid ${isConsistent ? '#22c55e' : '#f59e0b'}`,
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.85rem 1.15rem',
                  marginBottom: '1rem',
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.06)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.65rem' }}>
                    <div>
                      <span style={{ fontSize: '0.8rem', color: '#9a3412', fontWeight: 700, display: 'block' }}>
                        💰 ยอดเงินรวมรับซื้อที่คำนวณได้:
                      </span>
                      <div style={{ fontSize: '1.55rem', fontWeight: 900, color: '#ea580c', lineHeight: 1.2 }}>
                        {currentResultingTotalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} <span style={{ fontSize: '1rem' }}>บาท</span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                        ส่วนต่างจากยอดเดิม: <strong style={{ color: amountDiff >= 0 ? '#16a34a' : '#dc2626' }}>{amountDiff >= 0 ? `+${amountDiff.toLocaleString('th-TH', { minimumFractionDigits: 2 })}` : amountDiff.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</strong>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', fontSize: '0.85rem' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, display: 'block' }}>
                        📊 ราคาเฉลี่ยที่คำนวณได้จริง:
                      </span>
                      <div style={{ fontSize: '1.35rem', fontWeight: 900, color: isConsistent ? '#16a34a' : '#d97706', lineHeight: 1.2 }}>
                        {currentResultingActiveAvg.toFixed(2)} <span style={{ fontSize: '0.85rem' }}>฿/กก.</span>
                      </div>
                    </div>
                  </div>

                  {/* CONSISTENCY VALIDATION BANNER */}
                  <div style={{
                    background: isConsistent ? '#f0fdf4' : '#fffbeb',
                    border: `1px solid ${isConsistent ? '#86efac' : '#fde68a'}`,
                    borderRadius: '6px',
                    padding: '0.5rem 0.75rem',
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      {isConsistent ? (
                        <>
                          <CheckCircle2 size={18} color="#16a34a" />
                          <span style={{ color: '#166534', fontWeight: 800 }}>
                            ราคาเฉลี่ย ({currentResultingActiveAvg.toFixed(2)} ฿) ตรงตามเป้าหมาย ไม่ขัดแย้งกับตารางสรุป ✅
                          </span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle size={18} color="#b45309" />
                          <span style={{ color: '#92400e', fontWeight: 700 }}>
                            ต่างจากเป้าหมาย ({activeTargetAvgPrice.toFixed(2)} ฿) อยู่ {consistencyDelta > 0 ? `+${consistencyDelta.toFixed(2)}` : consistencyDelta.toFixed(2)} ฿
                          </span>
                        </>
                      )}
                    </div>

                    {!isConsistent && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '0.2rem 0.55rem', fontSize: '0.75rem', fontWeight: 800, color: '#b45309', borderColor: '#fcd34d', background: '#ffffff', gap: '0.3rem' }}
                        onClick={handleAutoBalancePrices}
                        title="คำนวณเกลี่ยราคาให้อัตโนมัติเพื่อให้ตรงเป้าหมายพอดี"
                      >
                        <Scale size={13} /> เกลี่ยราคาให้ตรงเป้าหมาย
                      </button>
                    )}
                  </div>
                </div>

                {/* USER-EDITABLE GRADE PRICE BREAKDOWN TABLE (SHOW ONLY GRADES WITH INTAKE QUANTITY) */}
                <div style={{ overflowX: 'auto', marginBottom: '1rem', background: '#ffffff', borderRadius: 'var(--radius-sm)', border: '1px solid #fed7aa' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                    <thead style={{ background: '#ffedd5', borderBottom: '1px solid #fed7aa' }}>
                      <tr>
                        <th style={{ padding: '6px 8px', textAlign: 'left', color: '#9a3412' }}>เกรด</th>
                        <th style={{ padding: '6px 8px', textAlign: 'right', color: '#9a3412' }}>น้ำหนัก</th>
                        <th style={{ padding: '6px 8px', textAlign: 'center', color: '#9a3412' }}>ราคาเดิม ➔ ราคาแนะนำ</th>
                        <th style={{ padding: '6px 8px', textAlign: 'right', color: '#9a3412' }}>ปรับ (+/-)</th>
                        <th style={{ padding: '6px 8px', textAlign: 'right', color: '#9a3412' }}>รวมเงิน</th>
                        <th style={{ padding: '6px 8px', textAlign: 'center', color: '#9a3412', width: '85px' }}>แก้ไขรายเกรด</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ALL_INTAKE_GRADES
                        .filter(g => g.code !== 'เสีย/ทิ้ง' && (activeAdjustmentMode === 'ALL' || g.code !== 'ปัด') && getRowWeight(g.code) > 0)
                        .map(g => {
                          const badge = getGradeBadge(g.code);
                          const w = getRowWeight(g.code);
                          const oldP = gradePrices[g.code] || 0;
                          const isEditingThisGrade = !!editingGrades[g.code];
                          const isCustomized = customGradePricesInput[g.code] !== undefined;
                          const currentVal = isCustomized ? customGradePricesInput[g.code] : (ratioSuggestedPrices[g.code]?.toFixed(2) || '0.00');
                          const numVal = parseFloat(currentVal) || 0;
                          const diffP = numVal - oldP;
                          const newAmt = w * numVal;

                          return (
                            <tr key={g.code} style={{ borderBottom: '1px solid #fed7aa', background: isEditingThisGrade ? '#fff7ed' : '#fffbeb' }}>
                              <td style={{ padding: '6px 8px' }}>
                                <span style={{ background: badge.badgeBg, color: badge.badgeColor, padding: '0.15rem 0.4rem', borderRadius: '3px', fontWeight: 800, fontSize: '0.75rem' }}>
                                  {g.code === 'ปัด' ? 'ปัด' : `เบอร์ ${g.code}`}
                                </span>
                              </td>
                              <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 700, color: 'var(--text-main)' }}>
                                {w.toFixed(1)} กก.
                              </td>
                              <td style={{ padding: '4px 6px', textAlign: 'center' }}>
                                {isEditingThisGrade ? (
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.2rem' }}>
                                    <span style={{ color: 'var(--text-muted)', textDecoration: 'line-through', fontSize: '0.75rem' }}>
                                      {oldP.toFixed(2)}
                                    </span>
                                    <ArrowRight size={11} color="#ea580c" />
                                    <input 
                                      type="number"
                                      step="0.5"
                                      autoFocus
                                      value={currentVal}
                                      onChange={(e) => {
                                        setCustomGradePricesInput(prev => ({
                                          ...prev,
                                          [g.code]: e.target.value
                                        }));
                                        setAppliedNotification(false);
                                      }}
                                      style={{
                                        width: '78px',
                                        padding: '2px 5px',
                                        fontSize: '0.9rem',
                                        fontWeight: 800,
                                        color: '#ea580c',
                                        textAlign: 'right',
                                        borderRadius: '4px',
                                        border: '2px solid #ea580c',
                                        background: '#ffffff',
                                        boxShadow: '0 0 0 2px rgba(234, 88, 12, 0.15)'
                                      }}
                                    />
                                    <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>฿</span>
                                  </div>
                                ) : (
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
                                    <span style={{ color: 'var(--text-muted)', textDecoration: 'line-through', fontSize: '0.75rem' }}>
                                      {oldP.toFixed(2)}
                                    </span>
                                    <ArrowRight size={11} color="#ea580c" />
                                    <span style={{ color: isCustomized ? '#ea580c' : '#166534', fontSize: '0.95rem', fontWeight: 800 }}>
                                      {numVal.toFixed(2)} ฿
                                    </span>
                                    {isCustomized && (
                                      <span style={{ fontSize: '0.65rem', background: '#ffedd5', color: '#c2410c', padding: '0.05rem 0.3rem', borderRadius: '3px', fontWeight: 700 }}>
                                        แก้เอง
                                      </span>
                                    )}
                                  </div>
                                )}
                              </td>
                              <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 800, color: diffP >= 0 ? '#16a34a' : '#dc2626' }}>
                                {diffP >= 0 ? `+${diffP.toFixed(2)}` : diffP.toFixed(2)} ฿
                              </td>
                              <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 800, color: '#ea580c' }}>
                                {newAmt.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                              </td>
                              <td style={{ padding: '4px 6px', textAlign: 'center' }}>
                                {isEditingThisGrade ? (
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
                                    <button 
                                      type="button" 
                                      className="btn btn-primary" 
                                      style={{ padding: '0.2rem 0.45rem', fontSize: '0.75rem', background: '#16a34a', borderColor: '#16a34a', color: '#ffffff' }}
                                      onClick={() => toggleGradeEdit(g.code)}
                                      title="เสร็จสิ้นการแก้ราคาเกรดนี้"
                                    >
                                      <Check size={13} />
                                    </button>
                                    <button 
                                      type="button" 
                                      className="btn btn-outline" 
                                      style={{ padding: '0.2rem 0.45rem', fontSize: '0.75rem', color: '#64748b', borderColor: '#cbd5e1' }}
                                      onClick={() => revertGradeToAuto(g.code)}
                                      title="คืนค่าเป็นราคาแนะนำอัตโนมัติ"
                                    >
                                      <RotateCcw size={12} />
                                    </button>
                                  </div>
                                ) : (
                                  <button 
                                    type="button" 
                                    className="btn btn-outline" 
                                    style={{ 
                                      padding: '0.2rem 0.45rem', 
                                      fontSize: '0.75rem', 
                                      fontWeight: 700, 
                                      color: '#ea580c', 
                                      borderColor: '#fdba74', 
                                      background: '#ffffff', 
                                      gap: '0.2rem' 
                                    }} 
                                    onClick={() => toggleGradeEdit(g.code)}
                                    title={`คลิกเพื่อแก้ไขราคาเบอร์ ${g.code}`}
                                  >
                                    <Pencil size={11} /> แก้ราคา
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>

                {/* ACTION BUTTONS */}
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <button 
                    type="button" 
                    className="btn btn-outline" 
                    style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem', gap: '0.35rem' }} 
                    onClick={handleResetTargetPrices}
                  >
                    <RotateCcw size={14} /> คืนค่าราคาเดิม
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-primary" 
                    style={{ 
                      padding: '0.5rem 1.25rem', 
                      fontSize: '0.9rem', 
                      fontWeight: 800, 
                      gap: '0.45rem', 
                      background: 'linear-gradient(135deg, #ea580c 0%, #c2410c 100%)', 
                      boxShadow: '0 4px 10px rgba(234, 88, 12, 0.3)' 
                    }} 
                    onClick={handleApplySuggestedPrices}
                  >
                    <Sparkles size={16} /> นำราคาที่ปรับนี้ไปใช้ในตารางทันที
                  </button>
                </div>
              </div>
            )}

            {/* RIGHT SIDE: MAIN AUDIT VERIFICATION CARD */}
            <div 
              className="modal-content" 
              style={{ 
                flex: '1 1 480px', 
                maxWidth: '520px', 
                margin: 0, 
                padding: '1.25rem',
                borderRadius: 'var(--radius-md, 12px)',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.25), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                background: '#ffffff'
              }}
            >
              <div className="modal-header" style={{ marginBottom: '0.75rem' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ea580c', fontSize: '1.2rem', margin: 0 }}>
                  <ShieldCheck size={22} /> ช่องตรวจสอบ ความถูกต้อง
                </h2>
                <button className="modal-close" onClick={() => setAuditModalOpen(false)}>×</button>
              </div>

              <div style={{ border: '2px solid #ef4444', borderRadius: '6px', overflow: 'hidden', background: '#ffffff', marginBottom: '1rem', boxShadow: '0 2px 6px rgba(239, 68, 68, 0.15)' }}>
                <div style={{ background: '#ef4444', color: '#ffffff', padding: '0.6rem 1rem', textAlign: 'center', fontWeight: 800, fontSize: '0.95rem', letterSpacing: '0.5px' }}>
                  ช่องตรวจสอบ ความถูกต้อง (สามารถพิมพ์แก้ราคาเฉลี่ยเป้าหมายได้)
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1rem' }}>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #fee2e2' }}>
                      <td style={{ padding: '10px 14px', fontWeight: 700, color: 'var(--text-main)' }}>น้ำหนักรวม</td>
                      <td style={{ padding: '10px 14px', background: '#fef08a', color: '#dc2626', fontWeight: 900, textAlign: 'right', fontSize: '1.2rem' }}>
                        {activeWeight.toFixed(2)}
                      </td>
                      <td style={{ padding: '10px 14px', width: '110px', fontWeight: 600, color: 'var(--text-muted)' }}>กิโลกรัม</td>
                    </tr>

                    <tr style={{ borderBottom: '1px solid #fee2e2' }}>
                      <td style={{ padding: '10px 14px', fontWeight: 700, color: 'var(--text-main)' }}>เฉลี่ยน้ำหนัก กี่ตะกร้า</td>
                      <td style={{ padding: '10px 14px', background: '#fef08a', color: '#dc2626', fontWeight: 900, textAlign: 'right', fontSize: '1.2rem' }}>
                        {auditAvgBaskets.toFixed(2)}
                      </td>
                      <td style={{ padding: '10px 14px', fontWeight: 600, color: 'var(--text-muted)' }}>ตะกร้า</td>
                    </tr>

                    {/* EDITABLE: เฉลี่ยราคาไม่รวมส้มปัด */}
                    <tr style={{ borderBottom: '1px solid #fee2e2', background: activeAdjustmentMode === 'NO_PAD' ? '#fff7ed' : '#ffffff' }}>
                      <td style={{ padding: '10px 14px', fontWeight: 700, color: activeAdjustmentMode === 'NO_PAD' ? '#ea580c' : 'var(--text-main)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <span>เฉลี่ยราคาไม่รวมส้มปัด</span>
                          {activeAdjustmentMode === 'NO_PAD' && <span style={{ fontSize: '0.7rem', background: '#ea580c', color: '#fff', padding: '0.1rem 0.35rem', borderRadius: '3px' }}>กำลังแก้</span>}
                        </div>
                      </td>
                      <td style={{ padding: '6px 14px', background: '#fef08a', textAlign: 'right' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.35rem' }}>
                          <input 
                            type="number"
                            step="0.1"
                            placeholder={auditAvgPriceNoPad.toFixed(2)}
                            value={customAvgNoPadInput}
                            onChange={(e) => {
                              setCustomAvgNoPadInput(e.target.value);
                              setActiveAdjustmentMode('NO_PAD');
                              setAppliedNotification(false);
                            }}
                            style={{
                              width: '105px',
                              background: '#ffffff',
                              color: '#dc2626',
                              fontWeight: 900,
                              fontSize: '1.2rem',
                              textAlign: 'right',
                              border: activeAdjustmentMode === 'NO_PAD' ? '2px solid #ea580c' : '1.5px solid #d97706',
                              borderRadius: '4px',
                              padding: '4px 8px',
                              boxShadow: activeAdjustmentMode === 'NO_PAD' ? '0 0 0 3px rgba(234, 88, 12, 0.2)' : 'none'
                            }}
                          />
                        </div>
                      </td>
                      <td style={{ padding: '10px 14px', fontWeight: 600, color: 'var(--text-muted)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <span>บาท</span>
                          <span style={{ fontSize: '0.75rem', color: '#ea580c', background: '#ffedd5', padding: '0.1rem 0.4rem', borderRadius: '4px', fontWeight: 700 }}>✏️ แก้ได้</span>
                        </div>
                      </td>
                    </tr>

                    {/* EDITABLE: เฉลี่ยราคารวมทั้งหมด */}
                    <tr style={{ background: activeAdjustmentMode === 'ALL' ? '#fff7ed' : '#ffffff' }}>
                      <td style={{ padding: '10px 14px', fontWeight: 700, color: activeAdjustmentMode === 'ALL' ? '#ea580c' : 'var(--text-main)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <span>เฉลี่ยราคารวมทั้งหมด</span>
                          {activeAdjustmentMode === 'ALL' && <span style={{ fontSize: '0.7rem', background: '#ea580c', color: '#fff', padding: '0.1rem 0.35rem', borderRadius: '3px' }}>กำลังแก้</span>}
                        </div>
                      </td>
                      <td style={{ padding: '6px 14px', background: '#fef08a', textAlign: 'right' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.35rem' }}>
                          <input 
                            type="number"
                            step="0.1"
                            placeholder={auditAvgPriceAll.toFixed(2)}
                            value={customAvgAllInput}
                            onChange={(e) => {
                              setCustomAvgAllInput(e.target.value);
                              setActiveAdjustmentMode('ALL');
                              setAppliedNotification(false);
                            }}
                            style={{
                              width: '105px',
                              background: '#ffffff',
                              color: '#dc2626',
                              fontWeight: 900,
                              fontSize: '1.2rem',
                              textAlign: 'right',
                              border: activeAdjustmentMode === 'ALL' ? '2px solid #ea580c' : '1.5px solid #d97706',
                              borderRadius: '4px',
                              padding: '4px 8px',
                              boxShadow: activeAdjustmentMode === 'ALL' ? '0 0 0 3px rgba(234, 88, 12, 0.2)' : 'none'
                            }}
                          />
                        </div>
                      </td>
                      <td style={{ padding: '10px 14px', fontWeight: 600, color: 'var(--text-muted)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <span>บาท</span>
                          <span style={{ fontSize: '0.75rem', color: '#ea580c', background: '#ffedd5', padding: '0.1rem 0.4rem', borderRadius: '4px', fontWeight: 700 }}>✏️ แก้ได้</span>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* SUCCESS NOTIFICATION WHEN APPLIED */}
              {appliedNotification && (
                <div style={{ background: '#dcfce7', border: '1px solid #86efac', color: '#166534', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, fontSize: '0.9rem', animation: 'fadeIn 0.2s' }}>
                  <CheckCircle2 size={20} color="#16a34a" /> นำราคารับซื้อใหม่ไปปรับใช้ในตารางรับซื้อส้มเรียบร้อยแล้ว!
                </div>
              )}

              <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem', lineHeight: 1.6 }}>
                <div>• <strong>สูตรคำนวณจำนวนตะกร้า:</strong> น้ำหนักรวม ({activeWeight.toFixed(2)} กก.) ÷ ชั่งมาตรฐาน ({basketWeightConst} กก./ตะกร้า) = <strong style={{ color: '#ea580c' }}>{auditAvgBaskets.toFixed(2)} ตะกร้า</strong></div>
              </div>

              <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" className="btn btn-primary" onClick={() => setAuditModalOpen(false)}>
                  ปิดหน้าต่าง
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* STOCK INTAKE HISTORY TABLE */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>#</th>
              <th>เลขที่ใบรับซื้อ</th>
              <th>สวนส้ม / เกษตรกรผู้ขาย</th>
              <th>วันที่รับซื้อ</th>
              <th style={{ textAlign: 'center' }}>ส้มเข้า (ตะกร้า)</th>
              <th style={{ textAlign: 'right' }}>ยอดเงินจ่ายสวน (฿)</th>
              <th style={{ textAlign: 'center', width: '180px' }}>พิมพ์ / จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {stockIntakes.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  ยังไม่มีประวัติการรับซื้อส้มเข้าคลัง
                </td>
              </tr>
            ) : (
              stockIntakes.map((intake, idx) => (
                <tr key={intake.id}>
                  <td>{idx + 1}</td>
                  <td style={{ fontWeight: 700, color: '#ea580c' }}>{intake.rcNo}</td>
                  <td style={{ fontWeight: 600 }}>{intake.supplierName}</td>
                  <td>{new Date(intake.intakeDate).toLocaleDateString('th-TH')}</td>
                  <td style={{ textAlign: 'center', fontWeight: 600 }}>
                    {intake.totalBaskets ? `${intake.totalBaskets} ตะกร้า` : '-'}
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--text-main)' }}>
                    {intake.grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                  </td>
                  <td>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '0.35rem' }}>
                      <button 
                        className="btn btn-outline" 
                        style={{ padding: '0.25rem 0.55rem', fontSize: '0.75rem', gap: '0.25rem' }}
                        onClick={() => {
                          setSelectedIntake(intake);
                          setCurrentPage('print-intake');
                        }}
                        title="พิมพ์ใบชั่งส้ม/ใบรับซื้อ"
                      >
                        <Printer size={14} /> พิมพ์ใบรับซื้อ
                      </button>
                      <button 
                        className="btn btn-outline" 
                        style={{ padding: '0.25rem 0.45rem', color: '#dc2626', borderColor: '#fecaca' }} 
                        onClick={() => handleDeleteIntake(intake.id)}
                        title="ยกเลิก"
                      >
                        <Trash2 size={14} />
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
