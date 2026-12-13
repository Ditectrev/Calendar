export type TaskChip = {
  id: 'vacation' | 'walk' | 'fishing' | 'weekend' | 'new';
  label: string;
  color: string;
  width: `${number}%`;
};

export const TASK_CHIPS: TaskChip[] = [
  { id: 'vacation', label: 'vacation', color: '#d3738b', width: '57.14286%' },
  { id: 'walk', label: 'walk', color: '#7186db', width: '42.85714%' },
  { id: 'fishing', label: 'fishing', color: '#8f658a', width: '42.85714%' },
  { id: 'weekend', label: 'weekend', color: '#f7c187', width: '57.14286%' },
];

export const NEW_TASK_COLOR = '#58b2a4';

export function inkOn(color: string): string {
  const hex = color.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) return '#FFFFFF';
  const channel = (start: number) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
  return luminance > 0.35 ? '#1C1917' : '#FFFFFF';
}
