<script setup lang="ts">
// Events page layout: a sticky player on the left (~60%) and the events
// table on the right (~40%), restyled as a compact list. Clicking a YouTube
// link in the list plays it in the player instead of leaving the site; on
// narrow screens the player sits above the list and is scrolled into view
// when a video is picked.
const props = defineProps<{ video: string, title: string, meta?: string }>()
const { t } = useI18n()

const current = ref({ id: props.video, title: props.title, meta: props.meta ?? '' })
const playing = ref(false)
const root = ref<HTMLElement>()
const player = ref<HTMLElement>()

function cellText(row: Element | null | undefined, n: number) {
  return row?.querySelector(`td:nth-child(${n})`)?.textContent?.trim() ?? ''
}

// Highlight the playing row; mark rows without a video so the "—"
// placeholder can be hidden in the compact list.
function decorateRows() {
  root.value?.querySelectorAll('tbody tr').forEach((tr) => {
    const id = youtubeId(tr.querySelector<HTMLAnchorElement>('td:last-child a[href]')?.href)
    tr.classList.toggle('is-active', id === current.value.id)
    tr.classList.toggle('no-video', !id)
  })
}

function onClick(e: MouseEvent) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  // Only links in the list; the player's "Watch on YouTube" must leave.
  const a = (e.target as Element).closest<HTMLAnchorElement>('.list a[href]')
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
  decorateRows()
  const rect = player.value?.getBoundingClientRect()
  if (rect && (rect.top < 0 || rect.bottom > window.innerHeight)) {
    player.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

// Delegated listener: table links are real <a> elements, so Enter on a
// focused link fires this click too (keyboard users are covered).
onMounted(() => {
  decorateRows()
  root.value?.addEventListener('click', onClick)
})
onBeforeUnmount(() => root.value?.removeEventListener('click', onClick))
</script>

<template>
  <div ref="root" class="event-videos">
    <aside ref="player" class="player">
      <div class="frame">
        <YouTubeEmbed v-model:playing="playing" :video-id="current.id" :title="current.title" />
      </div>
      <div class="info">
        <div class="min-w-0">
          <p class="eyebrow">{{ t('video.nowPlaying') }}</p>
          <p class="title">{{ current.title }}</p>
          <p v-if="current.meta" class="meta">{{ current.meta }}</p>
        </div>
        <UButton
          :to="`https://www.youtube.com/watch?v=${current.id}`"
          target="_blank"
          :label="t('video.watchOnYoutube')"
          trailing-icon="i-lucide-external-link"
          color="neutral"
          variant="outline"
          size="sm"
          class="shrink-0"
        />
      </div>
      <p class="hint"><UIcon name="i-lucide-mouse-pointer-click" class="size-3.5" /> {{ t('video.hint') }}</p>
    </aside>
    <div class="list">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.event-videos {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  gap: 40px;
  align-items: start;
}
.player {
  position: sticky;
  top: calc(var(--ui-header-height, 64px) + 24px);
}
/* Keep the whole player block within short viewports. */
.frame {
  max-width: calc((100vh - var(--ui-header-height, 64px) - 220px) * 16 / 9);
  overflow: hidden;
  border: 1px solid var(--ui-border);
  border-radius: 14px;
}
.info { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-top: 14px; }
.player p { margin: 0; }
.eyebrow {
  font: 600 11px/1.4 var(--font-mono);
  letter-spacing: .14em;
  text-transform: uppercase;
  color: var(--ui-primary);
}
.title { margin-top: 4px !important; font-size: 17px; font-weight: 600; line-height: 1.35; color: var(--ui-text-highlighted); }
.meta { margin-top: 2px !important; font-size: 13px; color: var(--ui-text-muted); }
.hint {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px !important;
  font-size: 12.5px;
  color: var(--ui-text-dimmed);
}

/* The markdown table, shown as a compact list: "date · role   [video]"
   on top, the event title below. */
.list { min-width: 0; }
.list :deep(table),
.list :deep(tbody) { display: block; width: 100%; margin: 0; border: 0; }
.list :deep(thead) { display: none; }
.list :deep(tr) {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  grid-template-areas: "date role video" "title title title";
  column-gap: 8px;
  row-gap: 4px;
  padding: 12px 10px;
  border: 0;
  border-bottom: 1px solid var(--ui-border);
  border-radius: 0;
}
.list :deep(tr:first-child) { padding-top: 0; }
.list :deep(td) { display: block; padding: 0; border: 0; background: none; white-space: normal; }
.list :deep(td:nth-child(1)) { grid-area: date; font: 600 11.5px/1.5 var(--font-mono); color: var(--ui-primary); }
.list :deep(td:nth-child(3)) { grid-area: role; font-size: 12.5px; line-height: 1.5; color: var(--ui-text-dimmed); }
.list :deep(td:nth-child(3))::before { content: "· "; }
.list :deep(td:nth-child(2)) { grid-area: title; font-size: 14.5px; font-weight: 600; line-height: 1.4; color: var(--ui-text-highlighted); }
.list :deep(td:nth-child(2) a) { color: inherit; }
.list :deep(td:nth-child(2) a:hover) { color: var(--ui-primary); }
.list :deep(td:nth-child(4)) { grid-area: video; font-size: 12.5px; font-weight: 600; }
.list :deep(tr.no-video td:nth-child(4)) { visibility: hidden; }
.list :deep(tr.is-active) { background: color-mix(in oklab, var(--ui-primary) 8%, transparent); border-radius: 10px; }
.list :deep(tr.is-active td:nth-child(4) a) { text-decoration: underline; }

@media (max-width: 1023px) {
  .event-videos { grid-template-columns: 1fr; gap: 28px; }
  .player { position: static; scroll-margin-top: calc(var(--ui-header-height, 64px) + 12px); }
  .frame { max-width: none; }
}
</style>
