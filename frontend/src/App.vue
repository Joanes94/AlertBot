<script setup lang="ts">
import { computed, ref } from 'vue'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

const form = ref({
  name: '',
  incidentType: 'Urgence',
  priority: 'Critique',
  description: '',
})

const isSending = ref(false)
const statusMessage = ref('')
const errorMessage = ref('')

const priorities = [
  { label: 'Faible', value: 'Faible', color: 'bg-emerald-500/20 text-emerald-200 border-emerald-400' },
  { label: 'Moyen', value: 'Moyen', color: 'bg-amber-500/20 text-amber-200 border-amber-400' },
  { label: 'Critique', value: 'Critique', color: 'bg-red-500/20 text-red-200 border-red-400' },
]

const priorityPill = computed(() => {
  const map: Record<string, string> = {
    Faible: '🟢 FAIBLE',
    Moyen: '🟠 MOYEN',
    Critique: '🔴 CRITIQUE',
  }
  return map[form.value.priority] || '🔴 CRITIQUE'
})

const previewMessage = computed(() => {
  const date = new Date()
  const datePart = date.toLocaleDateString('fr-FR')
  const timePart = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

  const name = form.value.name || 'Nom Prénom'
  const type = form.value.incidentType || 'Urgence'
  const description = form.value.description || 'Décrivez brièvement l’incident...'

  return [
    '🚨 NOUVELLE ALERTE',
    '────────────────',
    `👤 ${name}`,
    `📌 Type : ${type}`,
    `⚡ Priorité : ${priorityPill.value}`,
    `📝 ${description}`,
    '────────────────',
    `📅 Reçu le : ${datePart} à ${timePart}`,
  ].join('\n')
})

const canSubmit = computed(() =>
  form.value.name.trim() && form.value.description.trim() && !isSending.value,
)

async function submitAlert() {
  if (!canSubmit.value) return

  isSending.value = true
  statusMessage.value = ''
  errorMessage.value = ''

  try {
    const response = await fetch(`${apiBaseUrl}/api/alerts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: form.value.name,
        incidentType: form.value.incidentType,
        priority: form.value.priority,
        description: form.value.description,
      }),
    })

    if (!response.ok) {
      const errorPayload = await response.json().catch(() => ({}))
      throw new Error(errorPayload?.details || 'Erreur lors de l’envoi')
    }

    statusMessage.value = 'Signalement envoyé avec succès.'
    form.value.description = ''
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Erreur inattendue.'
  } finally {
    isSending.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-night">
    <div class="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-12 lg:flex-row">
      <section
        class="w-full rounded-3xl bg-slateCard/90 p-8 shadow-2xl shadow-black/40 backdrop-blur lg:flex-1"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm uppercase tracking-[0.3em] text-slate-400">AlertBot</p>
            <h1 class="mt-2 text-3xl font-semibold text-white">Signalement d’incident</h1>
            <p class="mt-2 text-sm text-slate-300">
              Remplissez le formulaire pour alerter l’équipe en temps réel.
            </p>
          </div>
          <div class="flex items-center gap-2 rounded-full bg-emerald-500/10 px-4 py-2">
            <span class="relative flex h-3 w-3">
              <span
                class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60"
              ></span>
              <span class="relative inline-flex h-3 w-3 rounded-full bg-emerald-400"></span>
            </span>
            <span class="text-xs font-medium text-emerald-200">System Operational</span>
          </div>
        </div>

        <form class="mt-8 space-y-6" @submit.prevent="submitAlert">
          <div>
            <label class="text-sm font-medium text-slate-200">Nom / Prénom</label>
            <input
              v-model="form.name"
              type="text"
              placeholder="Jean Dupont"
              class="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/40"
            />
          </div>

          <div>
            <label class="text-sm font-medium text-slate-200">Type d’incident</label>
            <select
              v-model="form.incidentType"
              class="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/40"
            >
              <option>Urgence</option>
              <option>Information</option>
              <option>Alerte</option>
              <option>Autre</option>
            </select>
          </div>

          <div>
            <label class="text-sm font-medium text-slate-200">Niveau de priorité</label>
            <div class="mt-2 flex flex-wrap gap-3">
              <button
                v-for="priority in priorities"
                :key="priority.value"
                type="button"
                @click="form.priority = priority.value"
                class="rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wide transition"
                :class="[
                  form.priority === priority.value
                    ? `${priority.color} shadow-glow`
                    : 'border-slate-700 text-slate-300 hover:border-slate-500',
                ]"
              >
                {{ priority.label }}
              </button>
            </div>
          </div>

          <div>
            <label class="text-sm font-medium text-slate-200">Description libre</label>
            <textarea
              v-model="form.description"
              rows="4"
              placeholder="Décrivez l’incident avec précision..."
              class="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-3 text-sm text-white outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/40"
            ></textarea>
          </div>

          <div class="flex items-center gap-4">
            <button
              type="submit"
              :disabled="!canSubmit"
              class="relative inline-flex items-center gap-2 rounded-full bg-electric px-6 py-3 text-sm font-semibold text-slate-900 shadow-glow transition hover:-translate-y-0.5 hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span v-if="isSending" class="inline-flex h-4 w-4 animate-spin rounded-full border-2 border-slate-900 border-t-transparent"></span>
              <span>{{ isSending ? 'Envoi...' : 'Envoyer' }}</span>
            </button>
            <div class="text-sm">
              <p v-if="statusMessage" class="text-emerald-300">{{ statusMessage }}</p>
              <p v-if="errorMessage" class="text-red-300">{{ errorMessage }}</p>
            </div>
          </div>
        </form>
      </section>

      <section class="w-full lg:w-[420px]">
        <div class="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-white">Live Preview</h2>
            <span class="text-xs uppercase tracking-[0.3em] text-slate-500">Telegram</span>
          </div>
          <div class="mt-6 rounded-2xl bg-slate-950/70 p-4">
            <div class="flex items-start gap-3">
              <div class="h-10 w-10 rounded-full bg-electric/20 text-center text-lg leading-10">🤖</div>
              <div class="flex-1 rounded-2xl bg-slate-900/80 p-4 text-sm text-slate-200 whitespace-pre-line">
                {{ previewMessage }}
              </div>
            </div>
          </div>
          <p class="mt-4 text-xs text-slate-400">
            Les messages sont envoyés instantanément au groupe Telegram configuré.
          </p>
        </div>
      </section>
    </div>
  </div>
</template>
