<script setup lang="ts">
import { messages } from '@/i18n/es';
import type { DiscoveryDraft, DiscoveryErrors } from '@/types/discovery';

const props = defineProps<{
  form: DiscoveryDraft;
  errors: DiscoveryErrors;
}>();
</script>

<template>
  <div class="space-y-4">
    <div>
      <label class="input-label">{{ messages.fields.title }} *</label>
      <input v-model="props.form.title" class="text-input" type="text" />
      <p v-if="props.errors.title" class="field-error">{{ props.errors.title }}</p>
    </div>

    <div>
      <label class="input-label">{{ messages.fields.notes }} *</label>
      <textarea v-model="props.form.notes" class="text-area" />
      <p v-if="props.errors.notes" class="field-error">{{ props.errors.notes }}</p>
    </div>

    <div>
      <label class="input-label">{{ messages.fields.tags }}</label>
      <input v-model="props.form.tags" class="text-input" type="text" />
    </div>
  </div>
</template>
