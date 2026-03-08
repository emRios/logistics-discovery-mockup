<script setup lang="ts">
import { messages } from '@/i18n/es';
import type { DiscoveryDraft, DiscoveryErrors } from '@/types/discovery';

const props = defineProps<{
  form: DiscoveryDraft;
  errors: DiscoveryErrors;
}>();

const impactOptions = [
  { value: 'critical', label: messages.options.impact.critical },
  { value: 'high', label: messages.options.impact.high },
  { value: 'medium', label: messages.options.impact.medium },
  { value: 'low', label: messages.options.impact.low },
];
</script>

<template>
  <div class="space-y-4">
    <div>
      <label class="input-label">{{ messages.fields.title }} *</label>
      <input v-model="props.form.title" class="text-input" type="text" />
      <p v-if="props.errors.title" class="field-error">{{ props.errors.title }}</p>
    </div>

    <div>
      <label class="input-label">{{ messages.fields.improvement_idea }} *</label>
      <textarea v-model="props.form.improvement_idea" class="text-area" />
      <p v-if="props.errors.improvement_idea" class="field-error">
        {{ props.errors.improvement_idea }}
      </p>
    </div>

    <div>
      <label class="input-label">{{ messages.fields.expected_benefit }} *</label>
      <textarea v-model="props.form.expected_benefit" class="text-area" />
      <p v-if="props.errors.expected_benefit" class="field-error">
        {{ props.errors.expected_benefit }}
      </p>
    </div>

    <div class="grid gap-4 md:grid-cols-2">
      <div>
        <label class="input-label">{{ messages.fields.impact }}</label>
        <select v-model="props.form.impact" class="select-input">
          <option value="">{{ messages.options.all }}</option>
          <option v-for="option in impactOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </div>

      <div>
        <label class="input-label">{{ messages.fields.affected_area }}</label>
        <input v-model="props.form.affected_area" class="text-input" type="text" />
      </div>
    </div>

    <div>
      <label class="input-label">{{ messages.fields.notes }}</label>
      <textarea v-model="props.form.notes" class="text-area" />
    </div>
  </div>
</template>
