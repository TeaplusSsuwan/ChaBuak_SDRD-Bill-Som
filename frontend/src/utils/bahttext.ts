export function bahtText(num: number): string {
  if (isNaN(num) || num === null) return 'ศูนย์บาทถ้วน';
  
  const formatted = num.toFixed(2);
  const [bahtStr, satangStr] = formatted.split('.');
  
  const baht = parseInt(bahtStr, 10);
  const satang = parseInt(satangStr, 10);
  
  if (baht === 0 && satang === 0) {
    return 'ศูนย์บาทถ้วน';
  }
  
  let result = '';
  
  if (baht > 0) {
    result += convertSection(bahtStr) + 'บาท';
  }
  
  if (satang > 0) {
    result += convertSection(satangStr) + 'สตางค์';
  } else if (baht > 0) {
    result += 'ถ้วน';
  }
  
  return result;
}

function convertSection(numStr: string): string {
  const digits = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
  const positions = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน', 'ล้าน'];
  
  let result = '';
  const len = numStr.length;
  
  // Recursion for digits beyond millions
  if (len > 6) {
    const millionSection = numStr.substring(0, len - 6);
    const remainingSection = numStr.substring(len - 6);
    return convertSection(millionSection) + 'ล้าน' + convertSection(remainingSection);
  }
  
  for (let i = 0; i < len; i++) {
    const digit = parseInt(numStr.charAt(i), 10);
    const pos = len - i - 1;
    
    if (digit !== 0) {
      if (pos === 1 && digit === 2) {
        result += 'ยี่สิบ';
      } else if (pos === 1 && digit === 1) {
        result += 'สิบ';
      } else if (pos === 0 && digit === 1 && len > 1 && numStr.charAt(i - 1) !== '0') {
        result += 'เอ็ด';
      } else {
        result += digits[digit] + positions[pos];
      }
    }
  }
  return result;
}
