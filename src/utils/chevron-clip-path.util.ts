// Pijlvorm per fasesegment, zoals bij Pipedrive: het eerste segment heeft een rechte linkerkant,
// het laatste een rechte rechterkant; daartussen grijpen punt en inkeping in elkaar.
export const chevronClipPath = (isFirst: boolean, isLast: boolean, tip = 10): string => {
  const right = isLast
    ? ['100% 0', '100% 100%']
    : [`calc(100% - ${tip}px) 0`, '100% 50%', `calc(100% - ${tip}px) 100%`];
  const left = isFirst ? ['0 100%'] : ['0 100%', `${tip}px 50%`];
  return `polygon(0 0, ${[...right, ...left].join(', ')})`;
};
