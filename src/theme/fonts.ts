export const frauncesFamily = 'Fraunces';

/** Default face. Fraunces' variable file defaults to Black, so regular text must set 400. */
export const frauncesText = {
  fontFamily: frauncesFamily,
  fontWeight: '400' as const,
};

export const frauncesFaces = [
  {
    fontFamily: frauncesFamily,
    fontDefinitions: [
      {
        path: require('../../assets/fonts/Fraunces.ttf'),
        weight: '100 900',
        style: 'normal' as const,
      },
      {
        path: require('../../assets/fonts/Fraunces-Italic.ttf'),
        weight: '100 900',
        style: 'italic' as const,
      },
    ],
  },
];
