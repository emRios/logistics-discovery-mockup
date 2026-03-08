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
      <label class="input-label">{{ messages.fields.rule_description }} *</label>
      <textarea v-model="props.form.rule_description" class="text-area" />
      <p v-if="props.errors.rule_description" class="field-error">
        {{ props.errors.rule_description }}
      </p>
    </div>

    <div>
      <label class="input-label">{{ messages.fields.condition }}</label>
      <textarea v-model="props.form.condition" class="text-area" />
    </div>

    <div>
      <label class="input-label">{{ messages.fields.expected_result }} *</label>
      <textarea v-model="props.form.expected_result" class="text-area" />
      <p v-if="props.errors.expected_result" class="field-error">
        {{ props.errors.expected_result }}
      </p>
    </div>

    <div>
      <label class="input-label">{{ messages.fields.owner_area }}</label>
      <input v-model="props.form.owner_area" class="text-input" type="text" />
    </div>

    <div>
      <label class="input-label">{{ messages.fields.notes }}</label>
      <textarea v-model="props.form.notes" class="text-area" />
    </div>
  </div>
</template>
