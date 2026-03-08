<script setup lang="ts">
import { computed } from 'vue';
import RecentEntriesList from '@/components/RecentEntriesList.vue';
import { messages } from '@/i18n/es';
import { useDiscoveryStore } from '@/stores/discoveryStore';
import { useFlowStore } from '@/stores/flowStore';
import { useSessionStore } from '@/stores/sessionStore';
import { createEmptyDraft, type DiscoveryDraft, type DiscoveryEntryType } from '@/types/discovery';

const discoveryStore = useDiscoveryStore();
const flowStore = useFlowStore();
const sessionStore = useSessionStore();

const hallazgoOptions: Array<{ value: DiscoveryEntryType; label: string }> = [
  { value: 'note', label: 'Observación' },
  { value: 'business_rule', label: 'Regla de negocio' },
  { value: 'exception', label: 'Excepción' },
  { value: 'improvement', label: 'Mejora' },
  { value: 'pain_point', label: 'Riesgo' },
  { value: 'user_story', label: 'Duda' },
];

const actorOptions = [
  'Vendedor',
  'Cajero',
  'Planeador logístico',
  'Despachador',
  'Operador de bodega',
  'Autorizador',
  'Administrador',
  'Cliente',
];

const probabilityOptions = [
  { value: 'low', label: 'Baja' },
  { value: 'medium', label: 'Media' },
  { value: 'high', label: 'Alta' },
];

const tipoHallazgo = computed({
  get: () => discoveryStore.selectedEntryType,
  set: (value) => discoveryStore.setEntryType(value as DiscoveryEntryType),
});

const currentScreenName = computed(() => messages.screens[flowStore.currentScreenKey].name);
const draft = computed(() => discoveryStore.draft);
const storySource = computed(() =>
  tipoHallazgo.value === 'improvement' ? draft.value.improvement_idea : draft.value.rule_description,
);
const shouldShowStoryPreview = computed(
  () => tipoHallazgo.value === 'business_rule' || tipoHallazgo.value === 'improvement',
);

function getHallazgoLabel(entryType: DiscoveryEntryType) {
  return hallazgoOptions.find((option) => option.value === entryType)?.label ?? entryType;
}

function getFirstNonEmpty(...values: string[]) {
  return values.find((value) => value.trim())?.trim() ?? '';
}

function parseUserStory(rawStory: string, selectedActor: string) {
  const trimmedStory = rawStory.trim();
  const fallbackActor = selectedActor.trim();
  const storyPattern = /^Como\s+(.*?)\s+quiero\s+(.*?)(?:\s+para\s+(.*))?$/i;
  const matchedStory = trimmedStory.match(storyPattern);

  if (!matchedStory) {
    return {
      actor: fallbackActor,
      action: trimmedStory,
      benefit: '',
    };
  }

  return {
    actor: matchedStory[1]?.trim() || fallbackActor,
    action: matchedStory[2]?.trim() ?? '',
    benefit: matchedStory[3]?.trim() ?? '',
  };
}

function buildStoryText(actor: string, action: string, benefit: string) {
  const trimmedActor = actor.trim();
  const trimmedAction = action.trim();
  const trimmedBenefit = benefit.trim();

  if (!trimmedActor && !trimmedAction && !trimmedBenefit) {
    return '';
  }

  let story = `Como ${trimmedActor || '[actor]'} quiero ${trimmedAction || '[acción]'}`;
  if (trimmedBenefit) {
    story = `${story} para ${trimmedBenefit}`;
  } else {
    story = `${story} para [beneficio]`;
  }

  return story.trim();
}

const parsedStory = computed(() => parseUserStory(storySource.value, draft.value.actor));
const storyPreview = computed(() => {
  if (!shouldShowStoryPreview.value) {
    return '';
  }

  const benefit =
    tipoHallazgo.value === 'improvement'
      ? getFirstNonEmpty(draft.value.expected_benefit, parsedStory.value.benefit)
      : parsedStory.value.benefit;

  return buildStoryText(
    getFirstNonEmpty(draft.value.actor, parsedStory.value.actor),
    parsedStory.value.action,
    benefit,
  );
});

function buildMetadata(createdAt: string) {
  return JSON.stringify({
    pantalla_actual: currentScreenName.value,
    tipo_hallazgo: getHallazgoLabel(tipoHallazgo.value),
    actor: draft.value.actor.trim(),
    historia_usuario: storyPreview.value,
    descripcion: getDescriptionValue(),
    impacto: getImpactValue(),
    notas: getNotesValue(),
    fecha_creacion: createdAt,
    estado_refinamiento: draft.value.refinement_status,
  });
}

function getDescriptionValue() {
  if (tipoHallazgo.value === 'note') {
    return draft.value.title.trim();
  }

  if (tipoHallazgo.value === 'business_rule') {
    return draft.value.rule_description.trim();
  }

  if (tipoHallazgo.value === 'improvement') {
    return draft.value.improvement_idea.trim();
  }

  if (tipoHallazgo.value === 'exception') {
    return draft.value.condition.trim();
  }

  if (tipoHallazgo.value === 'pain_point') {
    return draft.value.current_problem.trim();
  }

  return draft.value.title.trim();
}

function getImpactValue() {
  if (tipoHallazgo.value === 'improvement') {
    return draft.value.expected_benefit.trim();
  }

  if (tipoHallazgo.value === 'pain_point' || tipoHallazgo.value === 'exception' || tipoHallazgo.value === 'note') {
    return draft.value.impact.trim();
  }

  return draft.value.benefit.trim();
}

function getNotesValue() {
  if (tipoHallazgo.value === 'pain_point') {
    return draft.value.current_resolution.trim();
  }

  if (tipoHallazgo.value === 'user_story') {
    return draft.value.current_problem.trim();
  }

  return draft.value.notes.trim();
}

function buildDraftForSave(createdAt: string): DiscoveryDraft {
  const nextDraft: DiscoveryDraft = {
    ...createEmptyDraft(),
    ...draft.value,
    refinement_status: draft.value.refinement_status,
    current_tool: currentScreenName.value,
    affected_area: currentScreenName.value,
    tags: buildMetadata(createdAt),
    notes: draft.value.notes.trim(),
  };

  if (tipoHallazgo.value === 'note') {
    nextDraft.title = draft.value.title.trim();
    nextDraft.current_problem = draft.value.title.trim();
    nextDraft.impact = draft.value.impact.trim();
    nextDraft.notes = draft.value.notes.trim();
    return nextDraft;
  }

  if (tipoHallazgo.value === 'business_rule') {
    nextDraft.actor = getFirstNonEmpty(draft.value.actor, parsedStory.value.actor);
    nextDraft.rule_description = draft.value.rule_description.trim();
    nextDraft.action = parsedStory.value.action;
    nextDraft.benefit = parsedStory.value.benefit;
    nextDraft.title = getFirstNonEmpty(storyPreview.value, draft.value.rule_description, `Regla de negocio en ${currentScreenName.value}`);
    nextDraft.expected_result = storyPreview.value;
    nextDraft.notes = draft.value.notes.trim();
    return nextDraft;
  }

  if (tipoHallazgo.value === 'improvement') {
    nextDraft.actor = getFirstNonEmpty(draft.value.actor, parsedStory.value.actor);
    nextDraft.improvement_idea = draft.value.improvement_idea.trim();
    nextDraft.action = parsedStory.value.action;
    nextDraft.benefit = getFirstNonEmpty(draft.value.expected_benefit, parsedStory.value.benefit);
    nextDraft.expected_benefit = draft.value.expected_benefit.trim();
    nextDraft.title = getFirstNonEmpty(storyPreview.value, draft.value.improvement_idea, `Mejora en ${currentScreenName.value}`);
    nextDraft.impact = draft.value.expected_benefit.trim();
    nextDraft.notes = draft.value.notes.trim();
    return nextDraft;
  }

  if (tipoHallazgo.value === 'exception') {
    nextDraft.title = getFirstNonEmpty(draft.value.condition, `Excepción en ${currentScreenName.value}`);
    nextDraft.condition = draft.value.condition.trim();
    nextDraft.expected_result = draft.value.expected_result.trim();
    nextDraft.exception_case = draft.value.condition.trim();
    nextDraft.current_resolution = draft.value.expected_result.trim();
    nextDraft.impact = draft.value.impact.trim();
    nextDraft.notes = draft.value.notes.trim();
    return nextDraft;
  }

  if (tipoHallazgo.value === 'pain_point') {
    nextDraft.title = getFirstNonEmpty(draft.value.current_problem, `Riesgo en ${currentScreenName.value}`);
    nextDraft.current_problem = draft.value.current_problem.trim();
    nextDraft.priority = draft.value.priority.trim();
    nextDraft.impact = draft.value.impact.trim();
    nextDraft.current_resolution = draft.value.current_resolution.trim();
    nextDraft.notes = draft.value.current_resolution.trim();
    return nextDraft;
  }

  nextDraft.title = draft.value.title.trim();
  nextDraft.current_problem = draft.value.current_problem.trim();
  nextDraft.owner_area = draft.value.owner_area.trim();
  nextDraft.action = draft.value.title.trim();
  nextDraft.benefit = draft.value.current_problem.trim();
  nextDraft.notes = draft.value.current_problem.trim();
  return nextDraft;
}

function fieldError(field: keyof DiscoveryDraft) {
  return discoveryStore.errors[field];
}

async function handleSave() {
  const sessionId = sessionStore.ensureSession();
  const createdAt = new Date().toISOString();
  discoveryStore.draft = buildDraftForSave(createdAt);
  await discoveryStore.saveEntry(sessionId, flowStore.currentScreenKey, createdAt);
}

function handleReset() {
  discoveryStore.resetForm();
}
</script>

<template>
  <div class="space-y-6">
    <div class="space-y-2">
      <p class="section-kicker">{{ messages.layout.discoveryTitle }}</p>
      <h2 class="panel-title">{{ messages.discovery.panelDescription }}</h2>
    </div>

    <div class="grid gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 md:grid-cols-2">
      <div>
        <p class="font-semibold text-slate-800">{{ messages.discovery.screenLabel }}</p>
        <p class="mt-1">{{ currentScreenName }}</p>
      </div>
      <div>
        <p class="font-semibold text-slate-800">{{ messages.discovery.sessionLabel }}</p>
        <p class="mt-1 break-all font-mono text-xs">
          {{ sessionStore.sessionId || messages.layout.noData }}
        </p>
      </div>
    </div>

    <div class="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <div>
        <label class="input-label">{{ messages.discovery.typeLabel }}</label>
        <select v-model="tipoHallazgo" class="select-input">
          <option v-for="option in hallazgoOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
        <p class="font-semibold text-slate-800">Estado de refinamiento</p>
        <p class="mt-2 font-semibold uppercase tracking-[0.18em] text-lagoon">
          {{ draft.refinement_status }}
        </p>
        <p class="mt-2 text-xs text-slate-500">
          Se registra por defecto como backlog pendiente sin alterar la estructura actual de Supabase.
        </p>
      </div>
    </div>

    <div v-if="tipoHallazgo === 'note'" class="space-y-4">
      <div>
        <label class="input-label">Descripción de observación</label>
        <textarea v-model="draft.title" rows="4" class="text-area" />
        <p v-if="fieldError('title')" class="field-error">{{ fieldError('title') }}</p>
      </div>

      <div>
        <label class="input-label">Impacto</label>
        <textarea v-model="draft.impact" rows="3" class="text-area" />
        <p v-if="fieldError('impact')" class="field-error">{{ fieldError('impact') }}</p>
      </div>

      <div>
        <label class="input-label">Notas</label>
        <textarea v-model="draft.notes" rows="4" class="text-area" />
        <p v-if="fieldError('notes')" class="field-error">{{ fieldError('notes') }}</p>
      </div>
    </div>

    <div v-else-if="tipoHallazgo === 'business_rule'" class="space-y-4">
      <div>
        <label class="input-label">Actor</label>
        <select v-model="draft.actor" class="select-input">
          <option value="">Selecciona un actor</option>
          <option v-for="actor in actorOptions" :key="actor" :value="actor">
            {{ actor }}
          </option>
        </select>
        <p v-if="fieldError('actor')" class="field-error">{{ fieldError('actor') }}</p>
      </div>

      <div>
        <label class="input-label">Historia de usuario</label>
        <textarea
          v-model="draft.rule_description"
          rows="4"
          class="text-area"
          placeholder="Como [actor] quiero [acción] para [beneficio]"
        />
        <p v-if="fieldError('rule_description')" class="field-error">{{ fieldError('rule_description') }}</p>
        <p class="mt-2 text-xs text-slate-500">
          Usa este formato para dejar el hallazgo listo como historia y mantener trazabilidad por actor.
        </p>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
        <p class="font-semibold text-slate-800">Resumen de historia</p>
        <p class="mt-2">{{ storyPreview || 'Como [actor] quiero [acción] para [beneficio]' }}</p>
      </div>

      <div>
        <label class="input-label">Notas</label>
        <textarea v-model="draft.notes" rows="4" class="text-area" />
      </div>
    </div>

    <div v-else-if="tipoHallazgo === 'improvement'" class="space-y-4">
      <div>
        <label class="input-label">Actor</label>
        <select v-model="draft.actor" class="select-input">
          <option value="">Selecciona un actor</option>
          <option v-for="actor in actorOptions" :key="actor" :value="actor">
            {{ actor }}
          </option>
        </select>
        <p v-if="fieldError('actor')" class="field-error">{{ fieldError('actor') }}</p>
      </div>

      <div>
        <label class="input-label">Historia de usuario</label>
        <textarea
          v-model="draft.improvement_idea"
          rows="4"
          class="text-area"
          placeholder="Como [actor] quiero [acción] para [beneficio]"
        />
        <p v-if="fieldError('improvement_idea')" class="field-error">{{ fieldError('improvement_idea') }}</p>
        <p class="mt-2 text-xs text-slate-500">
          Usa este formato para dejar el hallazgo listo como historia y mantener trazabilidad por actor.
        </p>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
        <p class="font-semibold text-slate-800">Resumen de historia</p>
        <p class="mt-2">{{ storyPreview || 'Como [actor] quiero [acción] para [beneficio]' }}</p>
      </div>

      <div>
        <label class="input-label">Beneficio esperado</label>
        <textarea v-model="draft.expected_benefit" rows="3" class="text-area" />
        <p v-if="fieldError('expected_benefit')" class="field-error">{{ fieldError('expected_benefit') }}</p>
      </div>

      <div>
        <label class="input-label">Notas</label>
        <textarea v-model="draft.notes" rows="4" class="text-area" />
      </div>
    </div>

    <div v-else-if="tipoHallazgo === 'exception'" class="space-y-4">
      <div>
        <label class="input-label">Condición</label>
        <textarea v-model="draft.condition" rows="3" class="text-area" />
        <p v-if="fieldError('condition')" class="field-error">{{ fieldError('condition') }}</p>
      </div>

      <div>
        <label class="input-label">Resultado esperado</label>
        <textarea v-model="draft.expected_result" rows="3" class="text-area" />
        <p v-if="fieldError('expected_result')" class="field-error">{{ fieldError('expected_result') }}</p>
      </div>

      <div>
        <label class="input-label">Impacto operativo</label>
        <textarea v-model="draft.impact" rows="3" class="text-area" />
        <p v-if="fieldError('impact')" class="field-error">{{ fieldError('impact') }}</p>
      </div>

      <div>
        <label class="input-label">Notas</label>
        <textarea v-model="draft.notes" rows="4" class="text-area" />
      </div>
    </div>

    <div v-else-if="tipoHallazgo === 'pain_point'" class="space-y-4">
      <div>
        <label class="input-label">Descripción del riesgo</label>
        <textarea v-model="draft.current_problem" rows="4" class="text-area" />
        <p v-if="fieldError('current_problem')" class="field-error">{{ fieldError('current_problem') }}</p>
      </div>

      <div>
        <label class="input-label">Probabilidad</label>
        <select v-model="draft.priority" class="select-input">
          <option value="">Selecciona una probabilidad</option>
          <option v-for="option in probabilityOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
        <p v-if="fieldError('priority')" class="field-error">{{ fieldError('priority') }}</p>
      </div>

      <div>
        <label class="input-label">Impacto</label>
        <textarea v-model="draft.impact" rows="3" class="text-area" />
        <p v-if="fieldError('impact')" class="field-error">{{ fieldError('impact') }}</p>
      </div>

      <div>
        <label class="input-label">Mitigación propuesta</label>
        <textarea v-model="draft.current_resolution" rows="3" class="text-area" />
        <p v-if="fieldError('current_resolution')" class="field-error">{{ fieldError('current_resolution') }}</p>
      </div>
    </div>

    <div v-else class="space-y-4">
      <div>
        <label class="input-label">Pregunta</label>
        <textarea v-model="draft.title" rows="3" class="text-area" />
        <p v-if="fieldError('title')" class="field-error">{{ fieldError('title') }}</p>
      </div>

      <div>
        <label class="input-label">Contexto</label>
        <textarea v-model="draft.current_problem" rows="4" class="text-area" />
        <p v-if="fieldError('current_problem')" class="field-error">{{ fieldError('current_problem') }}</p>
      </div>

      <div>
        <label class="input-label">A quién consultar</label>
        <input v-model="draft.owner_area" type="text" class="text-input" />
        <p v-if="fieldError('owner_area')" class="field-error">{{ fieldError('owner_area') }}</p>
      </div>
    </div>

    <div
      v-if="discoveryStore.feedback.message"
      class="rounded-2xl px-4 py-3 text-sm font-medium"
      :class="
        discoveryStore.feedback.kind === 'success'
          ? 'bg-emerald-50 text-emerald-700'
          : 'bg-rose-50 text-rose-700'
      "
    >
      {{ discoveryStore.feedback.message }}
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      <button type="button" class="secondary-button" @click="handleReset">
        {{ messages.buttons.clear }}
      </button>
      <button type="button" class="primary-button" :disabled="discoveryStore.isSaving" @click="handleSave">
        {{ discoveryStore.isSaving ? messages.buttons.saving : messages.buttons.save }}
      </button>
    </div>

    <RecentEntriesList />
  </div>
</template>
