<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')
const route = useRoute()
const supabase = useSupabaseClient()
const toast = useToast()

async function signIn(e?: Event) {
  e?.preventDefault()
  error.value = ''
  if (!email.value || !password.value) {
    error.value = 'Email and password required'
    toast.add({ title: error.value, color: 'error' })
    return
  }
  loading.value = true
  try {
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.value, password: password.value })
    if (err) throw err
    const redirect = (route.query.redirect as string) || '/'
    await navigateTo(redirect)
  }
  catch (e: unknown) {
    const msg = (e as { message?: string })?.message ?? (e instanceof Error ? e.message : String(e))
    error.value = msg || 'Login failed'
    toast.add({ title: error.value, color: 'error' })
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <UCard class="w-full max-w-sm">
    <template #header>
      <h1 class="text-lg font-semibold tracking-wider text-[var(--pb-full)] uppercase">
        Patchbay Login
      </h1>
    </template>

    <form class="flex flex-col gap-4" @submit.prevent="signIn">
      <UFormField label="Email">
        <UInput
          v-model="email"
          type="email"
          autocomplete="email"
          placeholder="you@example.com"
          :disabled="loading"
          size="lg"
        />
      </UFormField>
      <UFormField label="Password">
        <UInput
          v-model="password"
          type="password"
          autocomplete="current-password"
          placeholder="••••••••"
          :disabled="loading"
          size="lg"
        />
      </UFormField>
      <div
        v-if="error"
        role="alert"
        class="rounded-lg border-2 border-red-500 bg-red-50 p-3 text-sm font-medium text-red-800 dark:bg-red-950 dark:text-red-200"
      >
        {{ error }}
      </div>
      <button
        type="submit"
        :disabled="loading"
        class="w-full rounded-lg border px-4 py-2 text-sm font-medium uppercase tracking-wider disabled:opacity-50"
      >
        {{ loading ? 'Signing in...' : 'Sign in' }}
      </button>
    </form>
  </UCard>
</template>
