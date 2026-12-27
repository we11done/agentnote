export const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '');

export const byDateDesc = <T extends { data: { pubDate: Date } }>(a: T, b: T) =>
  b.data.pubDate.valueOf() - a.data.pubDate.valueOf();

export function fmtDate(d: Date): string {
  return new Date(d).toLocaleDateString('ko-KR', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function readingTime(text: string): number {
  // 한국어 기준 대략 계산: 공백 기준 어절 수 / 250 (분)
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 250));
}
