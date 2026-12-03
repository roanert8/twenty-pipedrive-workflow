export type TimelineKind = 'NOTE' | 'CALL' | 'MEETING' | 'TASK' | 'EMAIL';

export type TimelineEntry = {
  id: string;
  kind: TimelineKind;
  at: string;
  title: string;
  detail: string | null;
  record: { objectNameSingular: string; objectRecordId: string } | null;
  // De notitie die met het pin-icoon op deze regel wordt vastgepind, als die er is.
  noteId: string | null;
  pinned: boolean;
};

// vastgepind is een werkruimteveld op Note: niet in de app gedefinieerd, wel via REST te lezen.
export type TimelineNote = {
  id: string;
  title: string | null;
  createdAt: string;
  // Eigen datum (app-veld op note); leeg = aanmaakdatum.
  datum?: string | null;
  body: string | null;
  vastgepind: boolean | null;
};

export type TimelineMail = {
  id: string;
  subject: string | null;
  receivedAt: string;
  text: string | null;
  // E-mailadres van de afzender, als bekend.
  from?: string | null;
  // Thread om de mail in het zijpaneel te openen.
  threadId?: string | null;
};
