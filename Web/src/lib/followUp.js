/** Mirrors backend LeadFollowUpStage (JSON string enum). */
export const FOLLOW_UP_STAGES = [
  { value: 'Lead', label: 'Lead', badge: 'b-sky' },
  { value: 'QualifiedLead', label: 'Qualified Lead', badge: 'b-teal' },
  { value: 'Opportunity', label: 'Opportunity', badge: 'b-violet' },
  { value: 'InDiscussion', label: 'In Discussion', badge: 'b-amber' },
  { value: 'ConfirmedAllocated', label: 'Confirmed & Allocated', badge: 'b-live' },
  { value: 'Dropped', label: 'Dropped', badge: 'b-red' },
];

const byValue = Object.fromEntries(FOLLOW_UP_STAGES.map((s) => [s.value, s]));

export function followUpLabel(stage) {
  if (!stage) return '';
  return byValue[stage]?.label ?? stage;
}

export function followUpBadge(stage) {
  if (!stage) return 'b-draft';
  return byValue[stage]?.badge ?? 'b-draft';
}