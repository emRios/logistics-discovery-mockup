<script setup lang="ts">
import { messages } from '@/i18n/es';
import type { DiscoveryDraft, DiscoveryErrors } from '@/types/discovery';

const props = defineProps<{
  form: DiscoveryDraft;
  errors: DiscoveryErrors;
}>();

const priorityOptions = [
  { value: 'high', label: messages.options.priority.high },
  { value: 'medium', label: messages.options.priority.medium },
  { value: 'low', label: messages.options.priority.low },
];
</script>

<template>
  <div class="space-y-4">
    <div>
      <label class="input-label">{{ messages.fields.actor }} *</label>
      <input v-model="props.form.actor" class="text-input" type="text" />
      <p v-if="props.errors.actor" class="field-error">{{ props.errors.actor }}</p>
    </div>

    <div>
      <label class="input-label">{{ messages.fields.action }} *</label>
      <input v-model="props.form.action" class="text-input" type="text" />
      <p v-if="props.errors.action" class="field-error">{{ props.errors.action }}</p>
    </div>

    <div>
      <label class="input-label">{{ messages.fields.benefit }} *</label>
      <input v-model="props.form.benefit" class="text-input" type="text" />
      <p v-if="props.errors.benefit" class="field-error">{{ props.errors.benefit }}</p>
    </div>

    <div>
      <label class="input-label">{{ messages.fields.acceptance_criteria }}</label>
      <textarea v-model="props.form.acceptance_criteria" class="text-area" />
    </div>

    <div>
      <label class="input-label">{{ messages.fields.priority }}</label>
      <select v-model="props.form.priority" class="select-input">
        <option value="">{{ messages.options.all }}</option>
        <option v-for="option in priorityOptions" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
    </div>

    <div>
      <label class="input-label">{{ messages.fields.notes }}</label>
      <textarea v-model="props.form.notes" class="text-area" />
    </div>
  </div>
</template>
