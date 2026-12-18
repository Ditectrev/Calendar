export type Palette = {
  bg: string;
  card: string;
  ink: string;
  muted: string;
  faint: string;
  line: string;
  /** Filled controls: buttons, selected chips, the calendar header. */
  primary: string;
  onPrimary: string;
  /** Red for text and icons sitting on the page, including the strike and today. */
  accent: string;
  header: string;
  onHeader: string;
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
  primary: '#B44949',
  onPrimary: '#FFFFFF',
  accent: '#A33D3D',
  header: '#B44949',
  onHeader: '#FFFFFF',
  coral: '#B44949',
  onCoral: '#FFFFFF',
  event: '#A33D3D',
  task: '#A33D3D',
  strike: '#A33D3D',
  chip: '#F3ECE4',
  button: '#B44949',
  onButton: '#FFFFFF',
  overlay: 'rgba(28, 25, 23, 0.45)',
};

export const dark: Palette = {
  bg: '#11100E',
  card: '#1C1A17',
  ink: '#F4EFE8',
  muted: '#C4BBB2',
  faint: '#8C847C',
  line: '#322E29',
  primary: '#E66B6B',
  onPrimary: '#1C1917',
  accent: '#F0A090',
  header: '#A33D3D',
  onHeader: '#F4EFE8',
  coral: '#E66B6B',
  onCoral: '#1C1917',
  event: '#F0A090',
  task: '#F0A090',
  strike: '#F0A090',
  chip: '#2A2622',
  button: '#E66B6B',
  onButton: '#1C1917',
  overlay: 'rgba(0, 0, 0, 0.62)',
};
