type Phones = {
  primaryPhoneNumber: string | null;
  primaryPhoneCallingCode: string | null;
  primaryPhoneCountryCode: string | null;
} | null;

// De velden van een lead die ook op de deal staan. Optioneel, omdat oudere leads ze kunnen missen.
export type LeadDealSource = {
  naam?: { firstName: string | null; lastName: string | null } | null;
  functie?: string | null;
  email?: { primaryEmail: string | null } | null;
  mobiel?: Phones;
  linkedin?: { primaryLinkUrl: string | null } | null;
  herkomstContact?: string | null;
  bedrijfsnaam?: string | null;
  bedrijfsdomein?: string | null;
  vastNummer?: Phones;
  plaats?: string | null;
  bedrijfsgrootte?: string | null;
  sector?: string | null;
  kvkNummer?: string | null;
  verrijkingsstatus?: string | null;
  verrijktOp?: string | null;
  verrijkingsbron?: string | null;
  herkomstMobiel?: string | null;
  importbron?: string | null;
};
