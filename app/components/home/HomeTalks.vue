<script setup lang="ts">
const { t, locale } = useI18n()
const lang = computed(() => (locale.value === 'tr' ? 'tr' : 'en'))

const events = computed(() => recentEvents.map(e => ({
  ...e,
  ...eventDateParts(e.date, locale.value),
  videoId: youtubeId(e.video),
})))

// The player starts on the featured talk; an event's "Video" button loads
// that event's video into the same player and starts it in place.
const selected = ref<(typeof events.value)[number] | null>(null)
const playing = ref(false)
const player = ref<HTMLElement>()

const dateLabel = (date: string) => formatPostDate(date + 'T12:00:00', locale.value)

const current = computed(() => {
  const e = selected.value
  if (e?.videoId) {
    return {
      id: e.videoId,
      title: e.title[lang.value],
      eyebrow: [dateLabel(e.date), e.role[lang.value]].join(' · '),
    }
  }
  return {
    id: featuredTalk.youtubeId,
    title: featuredTalk.title,
    eyebrow: [t('home.latestTalk'), dateLabel(featuredTalk.date), featuredTalk.kind].join(' · '),
  }
})

function play(e: (typeof events.value)[number]) {
  selected.value = e
  playing.value = true
  // On narrow screens the player sits above the list: bring it into view.
  const rect = player.value?.getBoundingClientRect()
  if (rect && (rect.top < 0 || rect.bottom > window.innerHeight)) {
    player.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}
</script>

<template>
  <div class="talks">
    <div ref="player">
      <div class="video">
        <YouTubeEmbed v-model:playing="playing" :video-id="current.id" :title="current.title">
          <span class="vt">
            <span class="eyebrow">{{ current.eyebrow }}</span>
            <span class="vtitle">{{ current.title }}</span>
          </span>
        </YouTubeEmbed>
      </div>
      <ULink :to="`https://www.youtube.com/watch?v=${current.id}`" target="_blank" class="yt-link">
        {{ t('video.watchOnYoutube') }} <UIcon name="i-lucide-external-link" class="size-3.5" />
      </ULink>
    </div>
    <div>
      <div v-for="e in events" :key="e.date" class="e" :class="{ active: e.videoId === current.id }">
        <div class="cal">
          <b>{{ e.day }}</b><small>{{ e.month }}</small>
        </div>
        <div class="min-w-0">
          <h4>
            <ULink v-if="e.url" :to="e.url" target="_blank" class="hover:text-primary">{{ e.title[lang] }}</ULink>
            <template v-else>{{ e.title[lang] }}</template>
          </h4>
          <div class="role">{{ e.role[lang] }}</div>
        </div>
        <button
          v-if="e.videoId"
          type="button"
          class="vbtn"
          :aria-label="t('video.play', { title: e.title[lang] })"
          @click="play(e)"
        >
          <UIcon name="i-lucide-play" class="size-3" /> {{ t('home.video') }}
        </button>
        <ULink v-else-if="e.video" :to="e.video" target="_blank" class="vbtn">
          <UIcon name="i-lucide-play" class="size-3" /> {{ t('home.video') }}
        </ULink>
        <span v-else />
      </div>
    </div>
  </div>
</template>

<style scoped>
.talks { display: grid; grid-template-columns: 1.15fr 1fr; gap: 28px; align-items: start; }
.video {
  overflow: hidden;
  border-radius: 16px;
  background: #141823;
}
.video :deep(.poster img) { opacity: .35; }
.video :deep(.poster:hover img) { opacity: .6; }
.yt-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 10px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ui-text-muted);
}
.yt-link:hover { color: var(--ui-primary); }
.vt {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 26px;
  background: linear-gradient(180deg, rgba(20, 24, 35, .1) 30%, rgba(20, 24, 35, .92) 100%), radial-gradient(80% 90% at 85% 10%, rgba(91, 140, 255, .35), transparent 60%);
}
.eyebrow {
  display: block;
  font: 600 12px/1.4 "JetBrains Mono", ui-monospace, monospace;
  letter-spacing: .16em;
  text-transform: uppercase;
  color: #a8b4d6;
}
.vtitle { display: block; max-width: 520px; margin-top: 10px; font-size: 24px; font-weight: 700; line-height: 1.25; letter-spacing: -.02em; }
.e {
  display: grid;
  grid-template-columns: 64px 1fr auto;
  align-items: center;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid var(--ui-border);
}
.e:first-child { padding-top: 0; }
.cal { padding: 9px 0; border: 1px solid var(--ui-border); border-radius: 12px; background: var(--ui-bg); text-align: center; }
.cal b { display: block; font-size: 21px; font-weight: 800; line-height: 1; color: var(--ui-text-highlighted); }
.cal small { font: 600 10.5px/1 "JetBrains Mono", ui-monospace, monospace; letter-spacing: .1em; text-transform: uppercase; color: var(--ui-primary); }
h4 { font-size: 15.5px; font-weight: 600; line-height: 1.35; color: var(--ui-text-highlighted); }
.role { margin-top: 3px; font-size: 13px; color: var(--ui-text-dimmed); }
.vbtn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 7px 11px;
  border: 1px solid var(--ui-border);
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  color: var(--ui-primary);
  cursor: pointer;
}
.vbtn:hover, .e.active .vbtn { border-color: var(--ui-primary); }
.e.active .vbtn { background: var(--ui-primary); color: var(--ui-bg); }
@media (max-width: 1000px) {
  .talks { grid-template-columns: 1fr; }
}
@media (max-width: 480px) {
  .vt { padding: 18px; }
  .vtitle { font-size: 18px; }
  .e { grid-template-columns: 56px 1fr; }
  .vbtn { grid-column: 2; justify-self: start; }
}
</style>
