export type DealTask = {
  id: string;
  title: string;
  status: string;
  dueAt: string | null;
  assigneeId: string | null;
  activiteitType: string | null;
  updatedAt?: string;
  bodyV2?: { markdown: string | null } | null;
};
