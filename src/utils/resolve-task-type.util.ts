export type TaskType = 'BELLEN' | 'MEETING' | 'EMAIL' | 'TAAK';

// Oudere taken hebben geen soort; dan bepaalt het begin van de titel het.
export const resolveTaskType = (task: {
  title: string;
  activiteitType: string | null;
}): TaskType => {
  if (
    task.activiteitType === 'BELLEN' ||
    task.activiteitType === 'MEETING' ||
    task.activiteitType === 'EMAIL' ||
    task.activiteitType === 'TAAK'
  ) {
    return task.activiteitType;
  }
  if (task.title.startsWith('Bellen')) return 'BELLEN';
  if (task.title.startsWith('Meeting')) return 'MEETING';
  if (task.title.startsWith('E-mail')) return 'EMAIL';
  return 'TAAK';
};
