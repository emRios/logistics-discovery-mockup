<script setup lang="ts">
import { messages } from '@/i18n/es';
import type { DiscoveryDraft, DiscoveryErrors } from '@/types/discovery';

const props = defineProps<{
  form: DiscoveryDraft;
  errors: DiscoveryErrors;
}>();

const frequencyOptions = [
  { value: 'daily', label: messages.options.frequency.daily },
  { value: 'weekly', label: messages.options.frequency.weekly },
  { value: 'monthly', label: messages.options.frequency.monthly },
  { value: 'occasional', label: messages.options.frequency.occasional },
];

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
      <label class="input-label">{{ messages.fields.exception_case }} *</label>
      <textarea v-model="props.form.exception_case" class="text-area" />
      <p v-if="props.errors.exception_case" class="field-error">
        {{ props.errors.exception_case }}
      </p>
    </div>

    <div>
      <label class="input-label">{{ messages.fields.current_resolution }} *</label>
      <textarea v-model="props.form.current_resolution" class="text-area" />
      <p v-if="props.errors.current_resolution" class="field-error">
        {{ props.errors.current_resolution }}
      </p>
    </div>

    <div class="grid gap-4 md:grid-cols-2">
      <div>
        <label class="input-label">{{ messages.fields.frequency }}</label>
        <select v-model="props.form.frequency" class="select-input">
          <option value="">{{ messages.options.all }}</option>
          <option v-for="option in frequencyOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </div>

      <div>
        <label class="input-label">{{ messages.fields.impact }}</label>
        <select v-model="props.form.impact" class="select-input">
          <option value="">{{ messages.options.all }}</option>
          <option v-for="option in impactOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </div>
    </div>

    <div>
      <label class="input-label">{{ messages.fields.notes }}</label>
      <textarea v-model="props.form.notes" class="text-area" />
    </div>
  </div>
</template>
