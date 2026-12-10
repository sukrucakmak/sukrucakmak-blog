<script setup lang="ts">
// Plays YouTube links in an on-site modal instead of leaving the site.
// One document-level click handler covers every YouTube link: homepage
// cards, the events table and links inside blog posts. Modified clicks
// (Ctrl/Cmd/Shift/middle) keep the browser's default and open YouTube.
const open = ref(false)
const videoId = ref<string | null>(null)
const title = ref('Video')

const src = computed(() => videoId.value
  ? `https://www.youtube-nocookie.com/embed/${videoId.value}?autoplay=1&rel=0`
  : undefined)

function videoTitle(a: HTMLAnchorElement): string {
  const fromData = a.closest<HTMLElement>('[data-video-title]')?.dataset.videoTitle
  // In the events table the link text is just "Video"; use the event column.
  const fromRow = a.closest('tr')?.querySelector('td:nth-child(2)')?.textContent
  return (fromData || fromRow || a.textContent || 'Video').trim()
}

function onClick(e: MouseEvent) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
  if (!a) return
  const id = youtubeId(a.href)
  if (!id) return
  e.preventDefault()
  videoId.value = id
  title.value = videoTitle(a)
  open.value = true
}

onMounted(() => document.addEventListener('click', onClick, true))
onBeforeUnmount(() => document.removeEventListener('click', onClick, true))

// Unload the iframe once the modal closes so playback stops.
watch(open, (isOpen) => {
  if (!isOpen) videoId.value = null
})
</script>

<template>
  <UModal
    v-model:open="open"
    :title="title"
    :ui="{ content: 'sm:max-w-5xl bg-black ring-0 overflow-visible' }"
  >
    <template #content="{ close }">
      <div class="relative">
        <UButton
          icon="i-lucide-x"
          color="neutral"
          variant="solid"
          size="sm"
          class="absolute -top-11 right-0 rounded-full"
          aria-label="Close"
          @click="close"
        />
        <div class="relative aspect-video w-full overflow-hidden rounded-[inherit]">
          <iframe
            v-if="src"
            :src="src"
            :title="title"
            class="absolute inset-0 size-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
          />
        </div>
      </div>
    </template>
  </UModal>
</template>
