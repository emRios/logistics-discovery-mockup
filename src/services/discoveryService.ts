import type { DiscoveryEntryRow } from '@/types/discovery';
import { supabase } from './supabaseClient';

const discoveryTable = 'discovery_entries';

function normalizeText(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeEntry(entry: DiscoveryEntryRow) {
  const {
    refinement_status: _refinementStatus,
    ...persistedEntry
  } = entry;

  return {
    ...persistedEntry,
    title: normalizeText(persistedEntry.title),
    actor: normalizeText(persistedEntry.actor),
    action: normalizeText(persistedEntry.action),
    benefit: normalizeText(persistedEntry.benefit),
    acceptance_criteria: normalizeText(persistedEntry.acceptance_criteria),
    current_problem: normalizeText(persistedEntry.current_problem),
    current_process: normalizeText(persistedEntry.current_process),
    consequence: normalizeText(persistedEntry.consequence),
    current_tool: normalizeText(persistedEntry.current_tool),
    rule_description: normalizeText(persistedEntry.rule_description),
    condition: normalizeText(persistedEntry.condition),
    expected_result: normalizeText(persistedEntry.expected_result),
    owner_area: normalizeText(persistedEntry.owner_area),
    exception_case: normalizeText(persistedEntry.exception_case),
    current_resolution: normalizeText(persistedEntry.current_resolution),
    improvement_idea: normalizeText(persistedEntry.improvement_idea),
    expected_benefit: normalizeText(persistedEntry.expected_benefit),
    affected_area: normalizeText(persistedEntry.affected_area),
    frequency: normalizeText(persistedEntry.frequency),
    impact: normalizeText(persistedEntry.impact),
    priority: normalizeText(persistedEntry.priority),
    tags: normalizeText(persistedEntry.tags),
    notes: normalizeText(persistedEntry.notes),
  };
}

export async function createDiscoveryEntry(entry: DiscoveryEntryRow): Promise<DiscoveryEntryRow> {
  const payload = normalizeEntry(entry);
  const { data, error } = await supabase
    .from(discoveryTable)
    .insert(payload)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data as DiscoveryEntryRow;
}

export async function fetchRecentDiscoveryEntries(
  sessionId: string,
  limit = 6,
): Promise<DiscoveryEntryRow[]> {
  const { data, error } = await supabase
    .from(discoveryTable)
    .select('*')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw error;
  }

  return (data ?? []) as DiscoveryEntryRow[];
}
