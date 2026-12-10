<script setup lang="ts">
// Events page layout: the events table (slot) beside a compact, sticky
// player. Clicking a YouTube link in the table plays it in that player
// instead of leaving the site; on narrow screens the player sits above
// the table and is scrolled into view when a video is picked.
const props = defineProps<{ video: string, title: string, meta?: string }>()
const { t } = useI18n()

const current = ref({ id: props.video, title: props.title, meta: props.meta ?? '' })
const playing = ref(false)
const root = ref<HTMLElement>()
const player = ref<HTMLElement>()

function cellText(row: Element | null | undefined, n: number) {
  return row?.querySelector(`td:nth-child(${n})`)?.textContent?.trim() ?? ''
}

function markActive() {
  root.value?.querySelectorAll('tr').forEach((tr) => {
    const href = tr.querySelector<HTMLAnchorElement>('td:last-child a[href]')?.href
    tr.classList.toggle('is-active', youtubeId(href) === current.value.id)
  })
}

function onClick(e: MouseEvent) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]')
  const id = youtubeId(a?.href)
  if (!a || !id) return
  e.preventDefault()
  const row = a.closest('tr')
  current.value = {
    id,
    title: cellText(row, 2) || a.textContent?.trim() || 'Video',
    meta: [cellText(row, 1), cellText(row, 3)].filter(Boolean).join(' · '),
  }
  playing.value = true
  markActive()
  const rect = player.value?.getBoundingClientRect()
  if (rect && (rect.top < 0 || rect.bottom > window.innerHeight)) {
    player.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

// Delegated listener: table links are real <a> elements, so Enter on a
// focused link fires this click too (keyboard users are covered).
onMounted(() => {
  markActive()
  root.value?.addEventListener('click', onClick)
})
onBeforeUnmount(() => root.value?.removeEventListener('click', onClick))
</script>

<template>
  <div ref="root" class="event-videos">
    <div class="list">
      <slot />
    </div>
    <aside ref="player" class="player">
      <div class="frame">
        <YouTubeEmbed v-model:playing="playing" :video-id="current.id" :title="current.title" />
      </div>
      <p class="eyebrow">{{ t('video.nowPlaying') }}</p>
      <p class="title">{{ current.title }}</p>
      <p v-if="current.meta" class="meta">{{ current.meta }}</p>
      <p class="hint"><UIcon name="i-lucide-mouse-pointer-click" class="size-3.5" /> {{ t('video.hint') }}</p>
    </aside>
  </div>
</template>

<style scoped>
.event-videos {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(320px, 30vw, 460px);
  gap: 32px;
  align-items: start;
}
.list { min-width: 0; }
.list :deep(table) { margin-top: 0; }
.list :deep(tr.is-active td) { background: color-mix(in oklab, var(--ui-primary) 8%, transparent); }
.list :deep(tr.is-active td:last-child a) { font-weight: 700; }
.player {
  position: sticky;
  top: calc(var(--ui-header-height, 64px) + 24px);
}
.frame { overflow: hidden; border-radius: 12px; border: 1px solid var(--ui-border); }
.player p { margin: 0; }
.eyebrow {
  margin-top: 14px !important;
  font: 600 11px/1.4 var(--font-mono);
  letter-spacing: .14em;
  text-transform: uppercase;
  color: var(--ui-primary);
}
.title { margin-top: 4px !important; font-weight: 600; line-height: 1.35; color: var(--ui-text-highlighted); }
.meta { margin-top: 2px !important; font-size: 13px; color: var(--ui-text-muted); }
.hint {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px !important;
  font-size: 12.5px;
  color: var(--ui-text-dimmed);
}
@media (max-width: 1023px) {
  .event-videos { grid-template-columns: 1fr; }
  .player { position: static; order: -1; max-width: 560px; scroll-margin-top: calc(var(--ui-header-height, 64px) + 12px); }
}
</style>
