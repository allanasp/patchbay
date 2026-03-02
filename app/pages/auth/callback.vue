<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const supabase = useSupabaseClient()
const route = useRoute()

onMounted(async () => {
  const { error } = await supabase.auth.exchangeCodeForSession(String(route.query.code || ''))
  if (error) {
    console.error('Auth callback error:', error)
  }
  await navigateTo(route.query.redirect as string || '/')
})
</script>

<template>
  <div class="text-center text-[var(--pb-text-dim)]">
    Finishing sign in...
  </div>
</template>
