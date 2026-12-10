<script setup lang="ts">
// Lightweight in-page YouTube player: shows the thumbnail until played,
// then swaps in a YouTube iframe in the same 16:9 box. Changing videoId
// while playing switches the iframe to the new video.
//
// Uses www.youtube.com/embed, not youtube-nocookie: when YouTube asks
// "Sign in to confirm you're not a bot" (it does for some networks even on
// youtube.com), only the regular embed sees the viewer's YouTube sign-in
// and lets them play. Consumers also show a "Watch on YouTube" link.
const props = defineProps<{ videoId: string, title: string }>()
const playing = defineModel<boolean>('playing', { default: false })
const { t } = useI18n()

const src = computed(() => `https://www.youtube.com/embed/${props.videoId}?autoplay=1&rel=0&playsinline=1`)
</script>

<template>
  <div class="yt">
    <iframe
      v-if="playing"
      :key="videoId"
      :src="src"
      :title="title"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerpolicy="strict-origin-when-cross-origin"
      allowfullscreen
    />
    <button
      v-else
      type="button"
      class="poster"
      :aria-label="t('video.play', { title })"
      @click="playing = true"
    >
      <img :src="`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`" alt="" loading="lazy">
      <slot />
      <span class="play"><UIcon name="i-lucide-play" class="size-[42%] fill-current" /></span>
    </button>
  </div>
</template>

<style scoped>
.yt {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: inherit;
  background: #141823;
}
iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
.poster {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  cursor: pointer;
  color: #fff;
  text-align: left;
}
.poster img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
@media (prefers-reduced-motion: no-preference) {
  .poster img { transition: transform .4s, opacity .3s; }
  .poster:hover img { transform: scale(1.03); }
}
.play {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 2;
  display: grid;
  place-items: center;
  width: clamp(48px, 16%, 74px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--ui-primary);
  box-shadow: 0 0 0 10px color-mix(in oklab, var(--ui-primary) 25%, transparent);
  transform: translate(-50%, -50%);
}
.poster:focus-visible { outline: 2px solid var(--ui-primary); outline-offset: -2px; }
</style>
