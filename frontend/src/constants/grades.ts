import { GradeOption } from '../types';

export const ORANGE_GRADES: GradeOption[] = [
  { 
    code: '7', 
    name: 'เบอร์ 7 (ใหญ่พิเศษ / จัมโบ้)', 
    desc: 'ส้มผลใหญ่พิเศษ ผิวสวย พรีเมียมสำหรับตลาดบนและของฝาก', 
    multiplier: 1.45, 
    badgeBg: '#c2410c', 
    badgeColor: '#ffffff' 
  },
  { 
    code: '6', 
    name: 'เบอร์ 6 (ใหญ่)', 
    desc: 'ส้มผลใหญ่ ขนาดสวย ตลาดนิยม รสชาติหวานฉ่ำ', 
    multiplier: 1.30, 
    badgeBg: '#ea580c', 
    badgeColor: '#ffffff' 
  },
  { 
    code: '5', 
    name: 'เบอร์ 5 (กลาง)', 
    desc: 'ส้มขนาดมาตรฐาน ขนาดกลาง ทานง่าย', 
    multiplier: 1.15, 
    badgeBg: '#f97316', 
    badgeColor: '#ffffff' 
  },
  { 
    code: '4', 
    name: 'เบอร์ 4 (เล็ก)', 
    desc: 'ส้มขนาดเล็ก รสจัด ราคาย่อมเยา', 
    multiplier: 1.00, 
    badgeBg: '#f59e0b', 
    badgeColor: '#ffffff' 
  },
  { 
    code: '3', 
    name: 'เบอร์ 3 (จิ๋ว)', 
    desc: 'ส้มขนาดจิ๋ว เหมาะสำหรับทานเล่นหรือคั้นสด', 
    multiplier: 0.85, 
    badgeBg: '#fbbf24', 
    badgeColor: '#78350f' 
  },
  { 
    code: '2', 
    name: 'เบอร์ 2 (เล็กสุด / คั้นน้ำ)', 
    desc: 'ส้มเบอร์เล็กสุด เหมาะสำหรับทำน้ำส้มคั้นแท้', 
    multiplier: 0.70, 
    badgeBg: '#fde68a', 
    badgeColor: '#78350f' 
  },
  { 
    code: 'ปัด', 
    name: 'เกรดปัด (ส้มปัด / ผิวลาย / ตกเกรด)', 
    desc: 'ส้มคัดทิ้ง / ผิวลาย / ตกเกรด เหมาะสำหรับทำน้ำส้มราคาประหยัด', 
    multiplier: 0.50, 
    badgeBg: '#e2e8f0', 
    badgeColor: '#475569' 
  }
];

// Special Grade for Intake: เสีย/ทิ้ง
export const INTAKE_WASTE_GRADE: GradeOption = {
  code: 'เสีย/ทิ้ง',
  name: 'เกรดเสีย/ทิ้ง (ส้มเน่า/เสีย/คัดทิ้ง - ไม่เข้าสต็อก)',
  desc: 'ส้มเน่าเสียหรือคัดทิ้ง บันทึกยอดในใบรับซื้อแต่ไม่เพิ่มสต็อกในคลัง',
  multiplier: 0.0,
  badgeBg: '#fee2e2',
  badgeColor: '#991b1b'
};

// Complete list for Intake weighing form
export const ALL_INTAKE_GRADES: GradeOption[] = [
  ...ORANGE_GRADES,
  INTAKE_WASTE_GRADE
];

// Helper to get grade badge styling
export function getGradeBadge(gradeCode: string) {
  const codeTrimmed = gradeCode ? gradeCode.trim() : '';
  
  if (codeTrimmed === 'เสีย/ทิ้ง' || codeTrimmed === 'WASTE' || codeTrimmed === 'เสีย' || codeTrimmed === 'ทิ้ง') {
    return INTAKE_WASTE_GRADE;
  }

  const found = ORANGE_GRADES.find(g => g.code === codeTrimmed || g.code.toLowerCase() === codeTrimmed.toLowerCase());
  if (found) return found;

  // Backwards compatibility for letter grades
  if (codeTrimmed === 'AAA') return { code: '7', name: 'เบอร์ 7 (AAA)', badgeBg: '#c2410c', badgeColor: '#ffffff' };
  if (codeTrimmed === 'AA') return { code: '6', name: 'เบอร์ 6 (AA)', badgeBg: '#ea580c', badgeColor: '#ffffff' };
  if (codeTrimmed === 'A') return { code: '5', name: 'เบอร์ 5 (A)', badgeBg: '#f97316', badgeColor: '#ffffff' };
  if (codeTrimmed === 'B') return { code: '3', name: 'เบอร์ 3 (B)', badgeBg: '#fbbf24', badgeColor: '#78350f' };
  if (codeTrimmed === 'C') return { code: 'ปัด', name: 'เกรดปัด (C)', badgeBg: '#e2e8f0', badgeColor: '#475569' };

  return {
    code: codeTrimmed,
    name: `เกรด ${codeTrimmed}`,
    badgeBg: '#e2e8f0',
    badgeColor: '#475569'
  };
}
