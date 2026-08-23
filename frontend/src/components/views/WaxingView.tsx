import React, { useState } from 'react';
import { WaxingJob, Product, Customer, Supplier } from '../../types';
import { Plus, Printer, Trash2, Search, CheckCircle2 } from 'lucide-react';

interface WaxingViewProps {
  waxingJobs: WaxingJob[];
  products: Product[];
  customers: Customer[];
  suppliers: Supplier[];
  fetchWaxingJobs: () => void;
  setSelectedWaxingJob: (job: WaxingJob) => void;
  setCurrentPage: (page: string) => void;
}

export const WaxingView: React.FC<WaxingViewProps> = ({
  waxingJobs,
  products,
  customers,
  suppliers,
  fetchWaxingJobs,
  setSelectedWaxingJob,
  setCurrentPage,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');

  // Form states
  const [jobType, setJobType] = useState<'EXTERNAL_SERVICE' | 'INTERNAL_STOCK'>('EXTERNAL_SERVICE');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [varietyName, setVarietyName] = useState('');
  const [jobDate, setJobDate] = useState(new Date().toISOString().split('T')[0]);
  const [remarks, setRemarks] = useState('');

  // Calculation parameters matching spreadsheet (Default: 30 baskets)
  const [totalBaskets, setTotalBaskets] = useState<string>('30');
  const [waxRatePerBasket, setWaxRatePerBasket] = useState<string>('2');
  const [paperRatePerBasket, setPaperRatePerBasket] = useState<string>('2');
  const [transportFee, setTransportFee] = useState<string>('500');

  // Live calculations
  const bCount = parseFloat(totalBaskets) || 0;
  const wRate = parseFloat(waxRatePerBasket) || 0;
  const waxAmount = parseFloat((bCount * wRate).toFixed(2));

  const pRate = parseFloat(paperRatePerBasket) || 0;
  const paperAmount = parseFloat((bCount * pRate).toFixed(2));

  const tFee = parseFloat(transportFee) || 0;
  const grandTotal = parseFloat((waxAmount + paperAmount + tFee).toFixed(2));

  const handleSelectQuickCustomer = (name: string, pPhone?: string) => {
    setCustomerName(name);
    if (pPhone) setPhone(pPhone);
  };

  const handleSubmitWaxingJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName) {
      alert('กรุณาระบุชื่อลูกค้า หรือผู้จ้างแว็กซ์');
      return;
    }
    if (bCount <= 0) {
      alert('กรุณาระบุจำนวนตะกร้าที่นำเข้าแว็กซ์');
      return;
    }

    try {
      const payload = {
        jobType,
        customerName,
        phone,
        varietyName: varietyName || 'ส้มสายน้ำผึ้ง',
        totalBaskets: bCount,
        waxRatePerBasket: wRate,
        paperBaskets: bCount,
        paperRatePerBasket: pRate,
        transportFee: tFee,
        remarks,
        jobDate
      };

      const res = await fetch('/api/waxing-jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setShowForm(false);
        setCustomerName('');
        setPhone('');
        setRemarks('');
        fetchWaxingJobs();
      }
    } catch (err) {
      console.error('Create waxing job error:', err);
    }
  };

  const handleDeleteJob = async (id: number) => {
    if (!window.confirm('คุณต้องการลบรายการบริการแว็กซ์ส้มนี้ใช่หรือไม่?')) return;
    try {
      const res = await fetch(`/api/waxing-jobs/${id}`, { method: 'DELETE' });
      if (res.ok) fetchWaxingJobs();
    } catch (err) {
      console.error('Delete waxing job error:', err);
    }
  };

  const filteredJobs = waxingJobs.filter(j => {
    const matchesSearch = j.jobNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      j.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      j.varietyName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'ALL' || j.jobType === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div>
      {/* ACTION BAR */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            บันทึกและจัดการการแว็กซ์ส้ม ทั้งส้มในคลังและรับจ้างภายนอก พร้อมคำนวณค่าบริการตามจำนวนตะกร้า
          </p>
        </div>
        {!showForm && (
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={16} /> บันทึกรายการแว็กซ์ส้มใหม่
          </button>
        )}
      </div>

      {/* FORM MODAL / CARD */}
      {showForm && (
        <form onSubmit={handleSubmitWaxingJob} style={{ background: '#ffffff', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '1.5rem', marginBottom: '1.5rem', boxShadow: 'var(--shadow-sm)' }}>
          {/* SOURCE TOGGLE */}
          <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>แหล่งที่มาของส้มที่นำมาแว็กซ์:</span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn"
                style={{
                  padding: '0.4rem 0.9rem',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  background: jobType === 'EXTERNAL_SERVICE' ? '#ea580c' : '#ffffff',
                  color: jobType === 'EXTERNAL_SERVICE' ? '#ffffff' : 'var(--text-main)',
                  border: '1px solid #ea580c',
                  borderRadius: 'var(--radius-sm)'
                }}
                onClick={() => {
                  setJobType('EXTERNAL_SERVICE');
                  setCustomerName('');
                }}
              >
                🤝 รับจ้างแว็กซ์จากภายนอก (ลูกสวน/ลูกค้า)
              </button>
              <button
                type="button"
                className="btn"
                style={{
                  padding: '0.4rem 0.9rem',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  background: jobType === 'INTERNAL_STOCK' ? '#0284c7' : '#ffffff',
                  color: jobType === 'INTERNAL_STOCK' ? '#ffffff' : 'var(--text-main)',
                  border: '1px solid #0284c7',
                  borderRadius: 'var(--radius-sm)'
                }}
                onClick={() => {
                  setJobType('INTERNAL_STOCK');
                  setCustomerName('ส้มในคลังของสวน (Internal Stock)');
                }}
              >
                🏢 ส้มในคลังของสวน (Internal Stock)
              </button>
            </div>
          </div>

          {/* BASIC INFO */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" style={{ fontWeight: 700 }}>
                {jobType === 'EXTERNAL_SERVICE' ? 'ชื่อลูกค้า / สวนผู้จ้างแว็กซ์ *' : 'บันทึกในนาม *'}
              </label>
              {jobType === 'EXTERNAL_SERVICE' ? (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <select 
                    className="form-input" 
                    style={{ maxWidth: '140px' }}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!val) return;
                      const [name, p] = val.split('|');
                      handleSelectQuickCustomer(name, p);
                    }}
                  >
                    <option value="">-- ดึงรายชื่อ --</option>
                    <optgroup label="ลูกค้าทั่วไป">
                      {customers.map(c => <option key={c.id} value={`${c.name}|${c.phone}`}>{c.name}</option>)}
                    </optgroup>
                    <optgroup label="ชาวสวน / เกษตรกร">
                      {suppliers.map(s => <option key={s.id} value={`${s.name}|${s.phone}`}>{s.name}</option>)}
                    </optgroup>
                  </select>
                  <input 
                    type="text" 
                    value={customerName} 
                    onChange={(e) => setCustomerName(e.target.value)} 
                    className="form-input" 
                    placeholder="เช่น สวนอ้ายเจริญ หรือ เฮียสมชาย" 
                    required 
                  />
                </div>
              ) : (
                <input 
                  type="text" 
                  value={customerName} 
                  onChange={(e) => setCustomerName(e.target.value)} 
                  className="form-input" 
                  readOnly 
                />
              )}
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
              <label className="form-label" style={{ fontWeight: 700 }}>ชนิดส้ม (สายพันธุ์ที่แว็กซ์) *</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <select 
                  className="form-input"
                  value={varietyName}
                  onChange={(e) => setVarietyName(e.target.value)}
                >
                  <option value="">-- เลือกสายพันธุ์ --</option>
                  {products.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                </select>
                <input 
                  type="text" 
                  value={varietyName} 
                  onChange={(e) => setVarietyName(e.target.value)} 
                  className="form-input" 
                  placeholder="เช่น ส้มลาย หรือ สายน้ำผึ้ง"
                  required 
                />
              </div>
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">วันที่ส่งแว็กซ์ *</label>
              <input 
                type="date" 
                value={jobDate} 
                onChange={(e) => setJobDate(e.target.value)} 
                className="form-input" 
                required 
              />
            </div>
          </div>

          {/* WAXING CALCULATION TABLE (MATCHING SPREADSHEET EXACTLY) */}
          <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', padding: '1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem' }}>
            <h4 style={{ margin: '0 0 1rem 0', color: '#ea580c', fontSize: '1rem', fontWeight: 800 }}>
              📊 ตารางคิดค่าบริการแว็กซ์ส้ม (คำนวณตามหน่วยตะกร้า)
            </h4>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', background: '#ffffff', border: '1px solid #cbd5e1' }}>
                <thead>
                  <tr style={{ textAlign: 'center', fontWeight: 700, fontSize: '0.9rem' }}>
                    <th colSpan={2} style={{ background: '#dcfce7', color: '#166534', padding: '10px', borderRight: '1px solid #cbd5e1', borderBottom: '1px solid #cbd5e1' }}>
                      ค่าร่อน/แว๊กซ์
                    </th>
                    <th colSpan={2} style={{ background: '#f3e8ff', color: '#6b21a8', padding: '10px', borderRight: '1px solid #cbd5e1', borderBottom: '1px solid #cbd5e1' }}>
                      ค่ากระดาษ
                    </th>
                    <th style={{ background: '#ffedd5', color: '#9a3412', padding: '10px', borderRight: '1px solid #cbd5e1', borderBottom: '1px solid #cbd5e1', width: '130px' }}>
                      ค่ารถ
                    </th>
                    <th style={{ background: '#fef08a', color: '#854d0e', padding: '10px', borderBottom: '1px solid #cbd5e1', width: '160px' }}>
                      รวมเงินค่าแว๊กซ์
                    </th>
                  </tr>
                  <tr style={{ background: '#f8fafc', fontSize: '0.75rem', color: 'var(--text-muted)', borderBottom: '1px solid #cbd5e1' }}>
                    <th style={{ padding: '6px', textAlign: 'center', width: '110px' }}>อัตรา/ตะกร้า (฿)</th>
                    <th style={{ padding: '6px', textAlign: 'right', width: '130px', borderRight: '1px solid #cbd5e1' }}>จำนวนเงิน (฿)</th>
                    <th style={{ padding: '6px', textAlign: 'center', width: '110px' }}>อัตรา/ตะกร้า (฿)</th>
                    <th style={{ padding: '6px', textAlign: 'right', width: '130px', borderRight: '1px solid #cbd5e1' }}>จำนวนเงิน (฿)</th>
                    <th style={{ padding: '6px', textAlign: 'center', borderRight: '1px solid #cbd5e1' }}>กรอกตามจริง</th>
                    <th style={{ padding: '6px', textAlign: 'right' }}>ยอดสุทธิ</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {/* WAXING RATE & AMOUNT */}
                    <td style={{ padding: '10px', textAlign: 'center', background: '#f0fdf4' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
                        <input 
                          type="number" 
                          step="0.5" 
                          value={waxRatePerBasket} 
                          onChange={(e) => setWaxRatePerBasket(e.target.value)} 
                          className="form-input" 
                          style={{ width: '65px', textAlign: 'center', fontWeight: 700, padding: '0.35rem 0.25rem' }} 
                        />
                        <span style={{ fontSize: '0.8rem' }}>฿</span>
                      </div>
                    </td>
                    <td style={{ padding: '10px', textAlign: 'right', background: '#f0fdf4', fontWeight: 800, fontSize: '1.05rem', color: '#166534', borderRight: '1px solid #cbd5e1' }}>
                      {waxAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </td>

                    {/* PAPER RATE & AMOUNT */}
                    <td style={{ padding: '10px', textAlign: 'center', background: '#faf5ff' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
                        <input 
                          type="number" 
                          step="0.5" 
                          value={paperRatePerBasket} 
                          onChange={(e) => setPaperRatePerBasket(e.target.value)} 
                          className="form-input" 
                          style={{ width: '65px', textAlign: 'center', fontWeight: 700, padding: '0.35rem 0.25rem' }} 
                        />
                        <span style={{ fontSize: '0.8rem' }}>฿</span>
                      </div>
                    </td>
                    <td style={{ padding: '10px', textAlign: 'right', background: '#faf5ff', fontWeight: 800, fontSize: '1.05rem', color: '#6b21a8', borderRight: '1px solid #cbd5e1' }}>
                      {paperAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </td>

                    {/* TRANSPORT FEE */}
                    <td style={{ padding: '10px', textAlign: 'center', background: '#fff7ed', borderRight: '1px solid #cbd5e1' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
                        <input 
                          type="number" 
                          step="10" 
                          value={transportFee} 
                          onChange={(e) => setTransportFee(e.target.value)} 
                          className="form-input" 
                          style={{ width: '85px', textAlign: 'center', fontWeight: 800, color: '#c2410c', padding: '0.35rem 0.25rem' }} 
                        />
                        <span style={{ fontSize: '0.8rem' }}>฿</span>
                      </div>
                    </td>

                    {/* GRAND TOTAL (HIGHLIGHTED YELLOW & RED LIKE REFERENCE) */}
                    <td style={{ padding: '10px 14px', textAlign: 'right', background: '#fef08a', fontWeight: 900, fontSize: '1.35rem', color: '#dc2626' }}>
                      {grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* BASKETS INPUT DETAIL CONTROLS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginTop: '1rem', background: '#ffffff', padding: '0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid #fed7aa' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ fontWeight: 700, color: '#166534' }}>
                  จำนวนส้มเข้าแว็กซ์ (ตะกร้า) *
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <input 
                    type="number" 
                    value={totalBaskets} 
                    onChange={(e) => setTotalBaskets(e.target.value)} 
                    className="form-input" 
                    style={{ fontWeight: 800, color: '#166534', textAlign: 'center', fontSize: '1.05rem' }} 
                    required 
                  />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>ตะกร้า</span>
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">หมายเหตุงานแว็กซ์</label>
                <input 
                  type="text" 
                  value={remarks} 
                  onChange={(e) => setRemarks(e.target.value)} 
                  className="form-input" 
                  placeholder="เช่น เบอร์สวย, ส่งตลาดไท..." 
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>ยกเลิก</button>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.5rem' }}>
              <CheckCircle2 size={16} /> บันทึกรายการบริการแว็กซ์ส้ม
            </button>
          </div>
        </form>
      )}

      {/* SEARCH & FILTERS */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', width: '280px' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="ค้นหาเลขที่, ผู้จ้าง, สายพันธุ์..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              className="form-input" 
              style={{ paddingLeft: '2.4rem' }} 
            />
          </div>
          <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)} 
            className="form-input" 
            style={{ width: '190px' }}
          >
            <option value="ALL">แหล่งที่มาทั้งหมด</option>
            <option value="EXTERNAL_SERVICE">รับจ้างภายนอก</option>
            <option value="INTERNAL_STOCK">ส้มในคลังของสวน</option>
          </select>
        </div>
      </div>

      {/* WAXING HISTORY TABLE */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>#</th>
              <th>เลขที่ใบงาน</th>
              <th>ประเภท</th>
              <th>ลูกค้า / ผู้จ้างแว็กซ์</th>
              <th>สายพันธุ์ส้ม</th>
              <th style={{ textAlign: 'center' }}>ส้มเข้า (ตะกร้า)</th>
              <th style={{ textAlign: 'right' }}>ค่าร่อน/แว็กซ์</th>
              <th style={{ textAlign: 'right' }}>ค่ากระดาษ</th>
              <th style={{ textAlign: 'right' }}>ค่ารถ</th>
              <th style={{ textAlign: 'right' }}>รวมเงินค่าแว็กซ์ (฿)</th>
              <th style={{ textAlign: 'center', width: '170px' }}>พิมพ์ / จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {filteredJobs.length === 0 ? (
              <tr>
                <td colSpan={11} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                  ยังไม่มีประวัติรายการบริการแว็กซ์ส้ม
                </td>
              </tr>
            ) : (
              filteredJobs.map((job, idx) => {
                const isInternal = job.jobType === 'INTERNAL_STOCK';

                return (
                  <tr key={job.id}>
                    <td>{idx + 1}</td>
                    <td style={{ fontWeight: 700, color: '#ea580c' }}>{job.jobNo}</td>
                    <td>
                      <span style={{
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        background: isInternal ? '#e0f2fe' : '#fef3c7',
                        color: isInternal ? '#0369a1' : '#b45309'
                      }}>
                        {isInternal ? 'คลังภายใน' : 'รับจ้างภายนอก'}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{job.customerName}</td>
                    <td>{job.varietyName}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>{job.totalBaskets} ตะกร้า</td>
                    <td style={{ textAlign: 'right' }}>{job.waxAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿</td>
                    <td style={{ textAlign: 'right' }}>{job.paperAmount ? `${job.paperAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿` : '-'}</td>
                    <td style={{ textAlign: 'right' }}>{job.transportFee ? `${job.transportFee.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿` : '-'}</td>
                    <td style={{ textAlign: 'right', fontWeight: 800, color: '#ea580c', fontSize: '1rem' }}>
                      {job.grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                    </td>
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.35rem' }}>
                        <button 
                          className="btn btn-outline" 
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', gap: '0.25rem' }}
                          onClick={() => {
                            setSelectedWaxingJob(job);
                            setCurrentPage('print-waxing');
                          }}
                          title="พิมพ์ใบงาน/ใบเสร็จค่าแว็กซ์ส้ม"
                        >
                          <Printer size={14} /> พิมพ์ใบงาน
                        </button>
                        <button 
                          className="btn btn-outline" 
                          style={{ padding: '0.25rem 0.45rem', color: '#dc2626', borderColor: '#fecaca' }} 
                          onClick={() => handleDeleteJob(job.id)}
                          title="ลบ"
                        >
                          <Trash2 size={14} />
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
