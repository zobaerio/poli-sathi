const BN = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
export const bnNum = (v: number | string): string =>
  String(v).replace(/[0-9]/g, (d) => BN[Number(d)]);
export const bnMoney = (v: number): string => `৳${bnNum(v.toLocaleString("en-IN"))}`;

const MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
const DAYS = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];

export function bnDate(input: string | Date): string {
  const d = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) return "";
  return `${bnNum(d.getDate())} ${MONTHS[d.getMonth()]} ${bnNum(d.getFullYear())}`;
}
export function bnDateWithDay(input: string | Date): string {
  const d = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) return "";
  return `${DAYS[d.getDay()]}, ${bnDate(d)}`;
}
export function daysLeft(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + (dateStr.length === 10 ? "T00:00:00" : ""));
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}
export function bnDaysLeft(dateStr: string): string {
  const d = daysLeft(dateStr);
  if (d < 0) return `${bnNum(-d)} দিন আগে শেষ`;
  if (d === 0) return "আজই শেষ দিন";
  if (d === 1) return "আগামীকাল";
  return `আর ${bnNum(d)} দিন বাকি`;
}
export function greetingBn(): string {
  const h = new Date().getHours();
  if (h < 5) return "শুভ রাত্রি!";
  if (h < 12) return "শুভ সকাল!";
  if (h < 17) return "শুভ দুপুর!";
  if (h < 20) return "শুভ সন্ধ্যা!";
  return "শুভ রাত্রি!";
}
export const SEMESTERS = ["১ম", "২য়", "৩য়", "৪র্থ", "৫ম", "৬ষ্ঠ", "৭ম", "৮ম"];
