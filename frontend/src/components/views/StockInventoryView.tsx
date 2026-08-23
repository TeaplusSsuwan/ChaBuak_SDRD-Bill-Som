import React, { useState } from 'react';
import { Stock, Product } from '../../types';
import { ORANGE_GRADES, getGradeBadge } from '../../constants/grades';
import { Boxes, Search, Truck, AlertTriangle } from 'lucide-react';

interface StockInventoryViewProps {
  stocks: Stock[];
  products: Product[];
  setCurrentPage: (page: string) => void;
}

export const StockInventoryView: React.FC<StockInventoryViewProps> = ({
  stocks,
  products,
  setCurrentPage,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Calculate total inventory weight
  const totalStockKg = stocks.reduce((sum, s) => sum + (s.quantityKg || 0), 0);

  // Group stocks by product
  const stockByProduct = products.map(prod => {
    const prodStocks = stocks.filter(s => s.productId === prod.id);
    const totalProdKg = prodStocks.reduce((sum, s) => sum + (s.quantityKg || 0), 0);
    
    const gradesMap: Record<string, number> = {};
    ORANGE_GRADES.forEach(g => {
      const match = prodStocks.find(s => s.grade === g.code);
      gradesMap[g.code] = match ? match.quantityKg : 0;
    });

    return {
      product: prod,
      totalKg: totalProdKg,
      grades: gradesMap
    };
  }).filter(item => 
    item.product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      {/* SUMMARY STATS BAR */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ background: 'linear-gradient(135deg, #ffffff 0%, #fff7ed 100%)', border: '1px solid #fed7aa', padding: '1.25rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>ยอดส้มคงเหลือรวมทุกสายพันธุ์</p>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#ea580c', margin: '0.25rem 0 0 0' }}>
              {totalStockKg.toLocaleString('th-TH', { minimumFractionDigits: 1 })} กก.
            </h3>
          </div>
          <div style={{ background: '#ffedd5', padding: '0.75rem', borderRadius: '50%', color: '#ea580c' }}>
            <Boxes size={28} />
          </div>
        </div>

        <div style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)', border: '1px solid #bbf7d0', padding: '1.25rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>สายพันธุ์ส้มพร้อมจำหน่าย</p>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#16a34a', margin: '0.25rem 0 0 0' }}>
              {products.length} สายพันธุ์
            </h3>
          </div>
          <button className="btn btn-primary" onClick={() => setCurrentPage('stock-intake')} style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}>
            <Truck size={15} /> บันทึกรับซื้อส้ม
          </button>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ position: 'relative', width: '320px' }}>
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
      </div>

      {/* INVENTORY TABLE BY VARIETY & GRADES 2-7 + ปัด */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>#</th>
              <th>สายพันธุ์ส้ม</th>
              {ORANGE_GRADES.map(g => (
                <th key={g.code} style={{ textAlign: 'center', width: '90px' }}>
                  <div style={{ fontSize: '0.8rem' }}>{g.code === 'ปัด' ? 'ปัด' : `เบอร์ ${g.code}`}</div>
                </th>
              ))}
              <th style={{ textAlign: 'right', width: '130px' }}>คงเหลือรวม (กก.)</th>
              <th style={{ textAlign: 'center', width: '120px' }}>สถานะสต็อก</th>
            </tr>
          </thead>
          <tbody>
            {stockByProduct.length === 0 ? (
              <tr>
                <td colSpan={3 + ORANGE_GRADES.length} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                  ยังไม่มีข้อมูลสต็อกส้มในระบบ
                </td>
              </tr>
            ) : (
              stockByProduct.map((item, idx) => {
                const isLow = item.totalKg < 50;

                return (
                  <tr key={item.product.id}>
                    <td>{idx + 1}</td>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.95rem' }}>
                        {item.product.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        ราคากลาง: {item.product.pricePerKg.toFixed(2)} ฿/กก.
                      </div>
                    </td>

                    {/* GRADE LEVEL CELLS */}
                    {ORANGE_GRADES.map(g => {
                      const qty = item.grades[g.code] || 0;
                      const badge = getGradeBadge(g.code);

                      return (
                        <td key={g.code} style={{ textAlign: 'center' }}>
                          <span style={{ 
                            fontWeight: qty > 0 ? 800 : 400,
                            color: qty > 0 ? badge.badgeBg : 'var(--text-muted)',
                            fontSize: '0.9rem'
                          }}>
                            {qty.toLocaleString('th-TH', { minimumFractionDigits: 1 })}
                          </span>
                        </td>
                      );
                    })}

                    <td style={{ textAlign: 'right', fontWeight: 800, fontSize: '1rem', color: '#ea580c' }}>
                      {item.totalKg.toLocaleString('th-TH', { minimumFractionDigits: 1 })} กก.
                    </td>

                    <td style={{ textAlign: 'center' }}>
                      {isLow ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', background: '#fee2e2', color: '#b91c1c', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700 }}>
                          <AlertTriangle size={12} /> สต็อกเหลือน้อย
                        </span>
                      ) : (
                        <span style={{ background: '#dcfce7', color: '#15803d', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700 }}>
                          ✓ พร้อมจำหน่าย
                        </span>
                      )}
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
