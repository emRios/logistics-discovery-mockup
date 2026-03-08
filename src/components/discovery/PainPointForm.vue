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
      <label class="input-label">{{ messages.fields.current_problem }} *</label>
      <textarea v-model="props.form.current_problem" class="text-area" />
      <p v-if="props.errors.current_problem" class="field-error">
        {{ props.errors.current_problem }}
      </p>
    </div>

    <div>
      <label class="input-label">{{ messages.fields.current_process }} *</label>
      <textarea v-model="props.form.current_process" class="text-area" />
      <p v-if="props.errors.current_process" class="field-error">
        {{ props.errors.current_process }}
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
        <label class="input-label">{{ messages.fields.impact }} *</label>
        <select v-model="props.form.impact" class="select-input">
          <option value="">{{ messages.options.all }}</option>
          <option v-for="option in impactOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
        <p v-if="props.errors.impact" class="field-error">{{ props.errors.impact }}</p>
      </div>
    </div>

    <div>
      <label class="input-label">{{ messages.fields.consequence }}</label>
      <textarea v-model="props.form.consequence" class="text-area" />
    </div>

    <div>
      <label class="input-label">{{ messages.fields.current_tool }}</label>
      <input v-model="props.form.current_tool" class="text-input" type="text" />
    </div>

    <div>
      <label class="input-label">{{ messages.fields.notes }}</label>
      <textarea v-model="props.form.notes" class="text-area" />
    </div>
  </div>
</template>
