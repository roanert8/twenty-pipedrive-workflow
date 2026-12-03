// Afgeleid project-id per deal: dezelfde deal geeft altijd hetzelfde id, zodat
// twee snelle klikken op Gewonnen nooit twee projecten kunnen maken (primaire sleutel).
const SALT = 0x5a17c0de;

export const deriveProjectId = (opportunityId: string): string => {
  const [head, ...rest] = opportunityId.split('-');
  const derived = (parseInt(head, 16) ^ SALT) >>> 0;
  return [derived.toString(16).padStart(8, '0'), ...rest].join('-');
};
