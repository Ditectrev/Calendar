export type Palette = {
  bg: string;
  card: string;
  ink: string;
  muted: string;
  faint: string;
  line: string;
  coral: string;
  onCoral: string;
  event: string;
  task: string;
  strike: string;
  chip: string;
  button: string;
  onButton: string;
  overlay: string;
};

export const light: Palette = {
  bg: '#EFEAE3',
  card: '#FFFDFB',
  ink: '#1C1917',
  muted: '#5F584F',
  faint: '#6B645C',
  line: '#E4DDD4',
  coral: '#C24B38',
  onCoral: '#FFFDFB',
  event: '#8D3426',
  task: '#1E4D7B',
  strike: '#1D6F8A',
  chip: '#F3ECE4',
  button: '#1C1917',
  onButton: '#FFFDFB',
  overlay: 'rgba(28, 25, 23, 0.45)',
};

export const dark: Palette = {
  bg: '#11100E',
  card: '#1C1A17',
  ink: '#F4EFE8',
  muted: '#C4BBB2',
  faint: '#8C847C',
  line: '#322E29',
  coral: '#F0A090',
  onCoral: '#1C1917',
  event: '#F0A090',
  task: '#9EC1F0',
  strike: '#8FD0EA',
  chip: '#2A2622',
  button: '#F4EFE8',
  onButton: '#1C1917',
  overlay: 'rgba(0, 0, 0, 0.62)',
};
