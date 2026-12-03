// Kerngegeven bovenaan de briefing, uit de velden van de deal of lead (niet uit de tekst).
export type BriefingFact = { key: 'persoon' | 'bedrijf' | 'sector' | 'website' | 'linkedin'; text: string; href?: string };
