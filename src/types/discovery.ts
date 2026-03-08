import type { ScreenKey } from '@/utils/screenMeta';

export type DiscoveryEntryType =
  | 'user_story'
  | 'pain_point'
  | 'business_rule'
  | 'exception'
  | 'improvement'
  | 'note';

export type RefinementStatus =
  | 'pendiente'
  | 'analizado'
  | 'en_desarrollo'
  | 'validado'
  | 'implementado';

export interface DiscoveryDraft {
  title: string;
  actor: string;
  action: string;
  benefit: string;
  acceptance_criteria: string;
  current_problem: string;
  current_process: string;
  consequence: string;
  current_tool: string;
  rule_description: string;
  condition: string;
  expected_result: string;
  owner_area: string;
  exception_case: string;
  current_resolution: string;
  improvement_idea: string;
  expected_benefit: string;
  affected_area: string;
  frequency: string;
  impact: string;
  priority: string;
  tags: string;
  notes: string;
  refinement_status: RefinementStatus;
}

export type DiscoveryField = keyof DiscoveryDraft;

export type DiscoveryErrors = Partial<Record<DiscoveryField, string>>;

export type PersistedDiscoveryDraft = Omit<DiscoveryDraft, 'refinement_status'>;

export interface DiscoveryEntryRow extends PersistedDiscoveryDraft {
  id?: string;
  session_id: string;
  screen: ScreenKey;
  entry_type: DiscoveryEntryType;
  created_at: string;
  refinement_status?: RefinementStatus;
}

export interface DiscoveryFeedback {
  kind: 'success' | 'error' | null;
  message: string;
}

export const discoveryEntryTypes: DiscoveryEntryType[] = [
  'user_story',
  'pain_point',
  'business_rule',
  'exception',
  'improvement',
  'note',
];

export const requiredFieldsByType: Record<DiscoveryEntryType, DiscoveryField[]> = {
  user_story: ['title', 'current_problem', 'owner_area'],
  pain_point: ['current_problem', 'priority', 'impact', 'current_resolution'],
  business_rule: ['actor', 'rule_description'],
  exception: ['condition', 'expected_result', 'impact'],
  improvement: ['actor', 'improvement_idea', 'expected_benefit'],
  note: ['title', 'impact', 'notes'],
};

export function createEmptyDraft(): DiscoveryDraft {
  return {
    title: '',
    actor: '',
    action: '',
    benefit: '',
    acceptance_criteria: '',
    current_problem: '',
    current_process: '',
    consequence: '',
    current_tool: '',
    rule_description: '',
    condition: '',
    expected_result: '',
    owner_area: '',
    exception_case: '',
    current_resolution: '',
    improvement_idea: '',
    expected_benefit: '',
    affected_area: '',
    frequency: '',
    impact: '',
    priority: '',
    tags: '',
    notes: '',
    refinement_status: 'pendiente',
  };
}
