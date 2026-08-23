const fs = require('fs');

const appPath = 'frontend/src/App.tsx';
let lines = fs.readFileSync(appPath, 'utf8').split('\n');

const targetStart = 2403; // Line 2404: {/* SIGNATURE SECTION */}

const replacementCode = `              {/* SIGNATURE SECTION */}
              <div className="signature-grid">
                <div className="signature-box">
                  <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>ในนาม: {selectedPo.customer?.name}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>(In name of Buyer)</p>
                  <div className="signature-line"></div>
                  <p>ผู้สั่งซื้อสินค้า (Authorized Buyer)</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>วันที่ / Date ...../...../.....</p>
                </div>
                <div className="signature-box">
                  <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>ในนาม: {companySettings.companyName}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>(In name of Supplier)</p>
                  <div className="signature-line"></div>
                  <p>ผู้รับสั่งซื้อ / ผู้จัดส่ง (Supplier / Carrier)</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>วันที่ / Date ...../...../.....</p>
                </div>
              </div>
            </div>
          </>
        )}

      </main>

      {/* ========================================================================= */}
      {/* CUSTOMER MODAL */}
      {/* ========================================================================= */}
      {customerModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingCustomer ? 'แก้ไขข้อมูลลูกค้า' : 'เพิ่มลูกค้าใหม่'}</h2>
              <button className="modal-close" onClick={() => setCustomerModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleSaveCustomer}>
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
                <button type="button" className="btn btn-outline" onClick={() => setCustomerModalOpen(false)}>ยกเลิก</button>
                <button type="submit" className="btn btn-primary">บันทึกข้อมูล</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PRODUCT MODAL */}
      {/* ========================================================================= */}
      {productModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingProduct ? 'แก้ไขข้อมูลพันธุ์ส้ม' : 'เพิ่มพันธุ์ส้มใหม่'}</h2>
              <button className="modal-close" onClick={() => setProductModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleSaveProduct}>
              <div className="form-group">
                <label className="form-label">ชื่อพันธุ์ส้ม *</label>
                <input 
                  type="text" 
                  value={productForm.name} 
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} 
                  className="form-input"
                  placeholder="เช่น ส้มสายน้ำผึ้ง" 
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">ราคาต่อกิโลกรัม (฿/กก.) *</label>
                <input 
                  type="number" 
                  step="0.01" 
                  value={productForm.pricePerKg} 
                  onChange={(e) => setProductForm({ ...productForm, pricePerKg: e.target.value })} 
                  className="form-input"
                  placeholder="0.00" 
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">คำอธิบายสายพันธุ์ / เกรดส้ม</label>
                <textarea 
                  value={productForm.description} 
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} 
                  className="form-textarea"
                  style={{ minHeight: '80px' }}
                  placeholder="คำอธิบายเกรดส้มหรือคุณลักษณะ..."
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setProductModalOpen(false)}>ยกเลิก</button>
                <button type="submit" className="btn btn-primary">บันทึกสินค้า</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ORDER ITEM SELECTION MODAL WITH GRADE TABLE & CALCULATOR */}
      {/* ========================================================================= */}
      {orderModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '820px', width: '95%', maxHeight: '88vh', display: 'flex', flexDirection: 'column', padding: '1.25rem' }}>
            {/* Modal Header */}
            <div className="modal-header" style={{ marginBottom: '1rem', flexShrink: 0 }}>
              {orderModalStep === 'SELECT_QUANTITY' ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button 
                    type="button" 
                    className="btn btn-outline" 
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                    onClick={() => setOrderModalStep('SELECT_PRODUCT')}
                  >
                    ← เลือกชนิดส้มใหม่
                  </button>
                  <h2 style={{ fontSize: '1.15rem', margin: 0 }}>
                    คำนวณคัดเกรดส้ม: {orderSelectedProduct?.name}
                  </h2>
                </div>
              ) : (
                <h2 style={{ fontSize: '1.2rem', margin: 0 }}>🍊 เลือกชนิดส้มสำหรับรายการใบสั่งซื้อ</h2>
              )}
              <button className="modal-close" onClick={() => setOrderModalOpen(false)}>×</button>
            </div>

            {/* Scrollable Modal Body */}
            <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.35rem', marginBottom: '0.75rem' }}>
              {/* STEP 1: SELECT PRODUCT CARDS */}
              {orderModalStep === 'SELECT_PRODUCT' && (
                <div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                    คลิกเลือกสายพันธุ์ส้มด้านล่างเพื่อเข้าสู่ตารางคัดเกรดคุณภาพและระบุน้ำหนัก
                  </p>
                  {products.length === 0 ? (
                    <div style={{ padding: '2rem', textAlign: 'center', background: '#f8fafc', borderRadius: 'var(--radius-md)' }}>
                      <p style={{ color: 'var(--text-muted)' }}>ไม่พบข้อมูลสายพันธุ์ส้มในระบบ กรุณาเพิ่มข้อมูลสินค้าในเมนู "จัดการพันธุ์ส้ม"</p>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem', maxHeight: '400px', overflowY: 'auto', padding: '0.25rem' }}>
                      {products.map(p => (
                        <div 
                          key={p.id}
                          onClick={() => selectProductForOrder(p)}
                          style={{
                            border: orderSelectedProduct?.id === p.id ? '2px solid #ea580c' : '1px solid var(--border)',
                            borderRadius: 'var(--radius-md)',
                            padding: '1.25rem 1rem',
                            cursor: 'pointer',
                            background: 'linear-gradient(180deg, #ffffff 0%, #fff7ed 100%)',
                            transition: 'all 0.2s ease-in-out',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            textAlign: 'center',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.04)'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = '#ea580c';
                            e.currentTarget.style.transform = 'translateY(-3px)';
                            e.currentTarget.style.boxShadow = '0 8px 16px rgba(234, 88, 12, 0.15)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = orderSelectedProduct?.id === p.id ? '2px solid #ea580c' : 'var(--border)';
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.04)';
                          }}
                        >
                          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🍊</div>
                          <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-main)', marginBottom: '0.25rem' }}>{p.name}</div>
                          {p.description && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>{p.description}</div>}
                          <div style={{
                            marginTop: 'auto',
                            background: '#ffedd5',
                            color: '#c2410c',
                            fontWeight: 700,
                            fontSize: '0.9rem',
                            padding: '0.35rem 0.85rem',
                            borderRadius: '999px'
                          }}>
                            {p.pricePerKg.toFixed(2)} ฿ / กก.
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 2: SELECT QUANTITY & WEIGHT PER GRADE (C TO AAA) */}
              {orderModalStep === 'SELECT_QUANTITY' && orderSelectedProduct && (
                <div>
                  {/* Selected product card summary */}
                  <div style={{ background: '#fff7ed', border: '1px solid #ffedd5', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <span style={{ fontSize: '1.8rem' }}>🍊</span>
                      <div>
                        <h3 style={{ margin: 0, color: '#9a3412', fontSize: '1.05rem' }}>{orderSelectedProduct.name}</h3>
                        <p style={{ margin: 0, color: '#c2410c', fontSize: '0.8rem' }}>
                          ราคาฐานอ้างอิง: <strong>{orderSelectedProduct.pricePerKg.toFixed(2)} ฿ / กก.</strong> (ปรับคำนวณตามเกรดส้ม)
                        </p>
                      </div>
                    </div>
                    <button type="button" className="btn btn-outline" style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }} onClick={() => setOrderModalStep('SELECT_PRODUCT')}>
                      เปลี่ยนชนิดส้ม
                    </button>
                  </div>

                  {/* Quick Helper Tools Toolbar */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.65rem' }}>
                    <label className="form-label" style={{ margin: 0, fontWeight: 700, color: '#334155', fontSize: '0.9rem' }}>
                      📊 ตารางระบุน้ำหนักคัดเกรดคุณภาพ (เกรด C ถึง AAA):
                    </label>
                    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                        onClick={() => {
                          const resetW: Record<string, number> = {};
                          ORANGE_GRADES.forEach(g => resetW[g.code] = 0);
                          setGradeWeights(resetW);
                        }}
                        title="ล้างค่าน้ำหนักทุกเกรดเป็น 0"
                      >
                        🧹 ล้างน้ำหนักทั้งหมด
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                        onClick={() => {
                          const eqW: Record<string, number> = {};
                          ORANGE_GRADES.forEach(g => eqW[g.code] = 20);
                          setGradeWeights(eqW);
                        }}
                        title="เติมน้ำหนักเกรดละ 20 กก."
                      >
                        ⚖️ กระจายเกรดละ 20 กก.
                      </button>
                    </div>
                  </div>

                  {/* GRADE SELECTION TABLE */}
                  <div className="table-container" style={{ marginBottom: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                    <table className="data-table" style={{ margin: 0 }}>
                      <thead>
                        <tr style={{ background: '#f8fafc' }}>
                          <th style={{ width: '200px' }}>เกรดคุณภาพส้ม</th>
                          <th style={{ width: '110px', textAlign: 'right' }}>ราคา / กก. (฿)</th>
                          <th style={{ textAlign: 'center', minWidth: '170px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}>
                              <span>น้ำหนักชั่งจริง</span>
                              <button
                                type="button"
                                className={`btn ${showQuickButtons ? 'btn-primary' : 'btn-outline'}`}
                                style={{ padding: '0.125rem 0.4rem', fontSize: '0.7rem', fontWeight: 600 }}
                                onClick={() => setShowQuickButtons(!showQuickButtons)}
                                title="เปิด/ปิด ปุ่มทางลัดชั่งน้ำหนักด่วน"
                              >
                                ⚡ {showQuickButtons ? 'ซ่อนปุ่มชั่งด่วน' : '+ ปุ่มชั่งด่วน'}
                              </button>
                            </div>
                          </th>
                          <th style={{ width: '120px', textAlign: 'right' }}>รวมเงิน (บาท)</th>
                          <th style={{ width: '75px', textAlign: 'center' }}>สัดส่วน %</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(() => {
                          let totalW = 0;
                          let totalAmt = 0;
                          ORANGE_GRADES.forEach(g => {
                            const w = gradeWeights[g.code] || 0;
                            const p = gradePrices[g.code] !== undefined ? gradePrices[g.code] : (orderSelectedProduct.pricePerKg * g.multiplier);
                            totalW += w;
                            totalAmt += w * p;
                          });

                          return ORANGE_GRADES.map(g => {
                            const w = gradeWeights[g.code] || 0;
                            const p = gradePrices[g.code] !== undefined ? gradePrices[g.code] : (orderSelectedProduct.pricePerKg * g.multiplier);
                            const lineAmt = w * p;
                            const sharePct = totalW > 0 ? ((w / totalW) * 100).toFixed(1) : '0';

                            return (
                              <tr key={g.code} style={{ background: w > 0 ? '#fff7ed' : 'white' }}>
                                <td>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <span style={{ 
                                      background: g.badgeBg, 
                                      color: g.badgeColor, 
                                      padding: '0.15rem 0.45rem', 
                                      borderRadius: 'var(--radius-sm)', 
                                      fontWeight: 800, 
                                      fontSize: '0.75rem',
                                      display: 'inline-block',
                                      minWidth: '38px',
                                      textAlign: 'center'
                                    }}>
                                      {g.code}
                                    </span>
                                    <div>
                                      <div style={{ fontWeight: 600, fontSize: '0.825rem', color: 'var(--text-main)' }}>{g.name}</div>
                                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{g.desc}</div>
                                    </div>
                                  </div>
                                </td>

                                {/* Price per Kg Input */}
                                <td style={{ textAlign: 'right' }}>
                                  <input 
                                    type="number" 
                                    step="0.5" 
                                    min="0"
                                    value={p || ''} 
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value) || 0;
                                      setGradePrices({ ...gradePrices, [g.code]: val });
                                    }}
                                    className="form-input"
                                    style={{ padding: '0.2rem 0.35rem', fontSize: '0.825rem', textAlign: 'right', fontWeight: 600, color: '#334155', width: '85px' }}
                                  />
                                </td>

                                {/* Weight Input Field & Optional Quick Buttons */}
                                <td>
                                  {showQuickButtons ? (
                                    <div style={{ display: 'flex', gap: '0.2rem', alignItems: 'center', justifyContent: 'center' }}>
                                      <button type="button" className="btn btn-outline" style={{ padding: '0.15rem 0.35rem', fontSize: '0.7rem', fontWeight: 700 }} onClick={() => setGradeWeights({ ...gradeWeights, [g.code]: Math.max(0, parseFloat((w - 5).toFixed(2))) })} title="ลด 5 กก.">-5</button>
                                      <button type="button" className="btn btn-outline" style={{ padding: '0.15rem 0.35rem', fontSize: '0.7rem', fontWeight: 700 }} onClick={() => setGradeWeights({ ...gradeWeights, [g.code]: Math.max(0, parseFloat((w - 1).toFixed(2))) })} title="ลด 1 กก.">-1</button>
                                      
                                      <input 
                                        type="number" 
                                        step="0.1" 
                                        min="0"
                                        placeholder="0"
                                        value={w || ''} 
                                        onChange={(e) => setGradeWeights({ ...gradeWeights, [g.code]: parseFloat(e.target.value) || 0 })} 
                                        className="form-input" 
                                        style={{ padding: '0.25rem 0.35rem', fontSize: '1rem', textAlign: 'center', fontWeight: 700, color: '#ea580c', width: '75px' }} 
                                      />

                                      <button type="button" className="btn btn-outline" style={{ padding: '0.15rem 0.35rem', fontSize: '0.7rem', fontWeight: 700 }} onClick={() => setGradeWeights({ ...gradeWeights, [g.code]: parseFloat((w + 1).toFixed(2)) })} title="เพิ่ม 1 กก.">+1</button>
                                      <button type="button" className="btn btn-outline" style={{ padding: '0.15rem 0.35rem', fontSize: '0.7rem', fontWeight: 700 }} onClick={() => setGradeWeights({ ...gradeWeights, [g.code]: parseFloat((w + 5).toFixed(2)) })} title="เพิ่ม 5 กก.">+5</button>
                                      <button type="button" className="btn btn-outline" style={{ padding: '0.15rem 0.35rem', fontSize: '0.7rem', fontWeight: 700 }} onClick={() => setGradeWeights({ ...gradeWeights, [g.code]: parseFloat((w + 25).toFixed(2)) })} title="เพิ่ม 25 กก.">+25</button>
                                    </div>
                                  ) : (
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', width: '110px', margin: '0 auto' }}>
                                      <input 
                                        type="number" 
                                        step="0.1" 
                                        min="0"
                                        placeholder="0"
                                        value={w || ''} 
                                        onChange={(e) => {
                                          const val = parseFloat(e.target.value) || 0;
                                          setGradeWeights({ ...gradeWeights, [g.code]: val });
                                        }}
                                        className="form-input"
                                        style={{ padding: '0.25rem 0.4rem', paddingRight: '2rem', fontSize: '1rem', textAlign: 'center', fontWeight: 700, color: w > 0 ? '#ea580c' : '#334155' }}
                                      />
                                      <span style={{ position: 'absolute', right: '0.4rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, pointerEvents: 'none' }}>กก.</span>
                                    </div>
                                  )}
                                </td>

                                {/* Subtotal per Grade */}
                                <td style={{ textAlign: 'right', fontWeight: 700, color: w > 0 ? '#ea580c' : 'var(--text-muted)', fontSize: '0.9rem' }}>
                                  {lineAmt.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                                </td>

                                {/* Percentage Share */}
                                <td style={{ textAlign: 'center', fontSize: '0.75rem', color: w > 0 ? '#ea580c' : 'var(--text-muted)', fontWeight: 600 }}>
                                  {sharePct}%
                                </td>
                              </tr>
                            );
                          });
                        })()}
                      </tbody>
                    </table>
                  </div>

                  {/* CALCULATOR SUMMARY BAR */}
                  {(() => {
                    let totalW = 0;
                    let totalAmt = 0;
                    let selectedGradeCount = 0;
                    ORANGE_GRADES.forEach(g => {
                      const w = gradeWeights[g.code] || 0;
                      const p = gradePrices[g.code] !== undefined ? gradePrices[g.code] : (orderSelectedProduct.pricePerKg * g.multiplier);
                      if (w > 0) {
                        totalW += w;
                        totalAmt += w * p;
                        selectedGradeCount++;
                      }
                    });
                    const avgPrice = totalW > 0 ? totalAmt / totalW : 0;

                    return (
                      <div style={{ background: '#ffedd5', border: '1px solid #fed7aa', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
                          <div>
                            <div style={{ fontSize: '0.7rem', color: '#9a3412' }}>น้ำหนักรวมทุกเกรด:</div>
                            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#9a3412' }}>{totalW.toLocaleString('th-TH')} กก.</div>
                          </div>
                          <div>
                            <div style={{ fontSize: '0.7rem', color: '#9a3412' }}>ราคาเฉลี่ยต่อ กก.:</div>
                            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#9a3412' }}>{avgPrice.toFixed(2)} ฿/กก.</div>
                          </div>
                          <div>
                            <div style={{ fontSize: '0.7rem', color: '#9a3412' }}>เกรดที่เลือก:</div>
                            <div style={{ fontSize: '1.1rem', fontWeight 800, color: '#9a3412' }}>{selectedGradeCount} เกรด</div>
                          </div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '0.75rem', color: '#9a3412' }}>ยอดเงินรวมสุทธิทุกเกรด:</div>
                          <div style={{ fontSize: '1.35rem', fontWeight 900, color: '#ea580c' }}>
                            {totalAmt.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            {/* Fixed Modal Footer */}
            <div className="modal-footer" style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
              <button type="button" className="btn btn-outline" onClick={() => setOrderModalOpen(false)}>
                ปิดหน้าต่าง
              </button>
              {orderModalStep === 'SELECT_QUANTITY' && (
                <button 
                  type="button" 
                  className="btn btn-primary" 
                  onClick={handleConfirmOrderItem}
                >
                  <CheckCircle size={16} /> ยืนยันเพิ่มรายการส้มคัดเกรด
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
`;

const finalLines = lines.slice(0, targetStart).concat(replacementCode.split('\n'));
fs.writeFileSync(appPath, finalLines.join('\n'), 'utf8');
console.log('App.tsx repaired!');
