<template>
  <div class="post">
    <div v-if="postNotFound">No matching post was found.</div>
    <div v-else class="post-area">
      <div class="post-title-area">
        <h1>{{ postData.title }}</h1>
        <div class="sub-info post-date">{{ postDate }}</div>
      </div>
      <div v-if="postData.featured_image" class="post-featured-image">
        <img :src="postData.featured_image" alt="" aria-hidden="true">
      </div>
      <article v-if="!loadError" v-html="body"></article>
      <div v-else>Unable to load this post.</div>
    </div>
  </div>
</template>

<script>
import { computed, onMounted, ref, watch } from 'vue';
import { useHead } from '@unhead/vue';
import { useRoute } from 'vue-router';
import { useStore } from 'vuex';
import { formatDate } from '@/utils/format-date.js';
import { renderMarkdown } from '@/utils/markdown.js';

const SITE_URL = 'https://tmdesigned.com';
const SITE_NAME = 'tmdesigned';
const DEFAULT_DESCRIPTION = 'Join Taylor Morgan, software engineer, in an exploration of the techniques and technologies powering the modern web.';
const DEFAULT_IMAGE = SITE_URL + '/img/icons/android-chrome-512x512.png';

// Strip HTML tags so the excerpt is plain text for meta content.
function plainText(value) {
  return String(value || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function titleFor(post) {
  return post.title ? `${post.title} | ${SITE_NAME}` : SITE_NAME;
}

function absoluteUrl(value) {
  if (!value) return DEFAULT_IMAGE;
  if (/^https?:\/\//.test(value)) return value;
  return SITE_URL + (value.startsWith('/') ? '' : '/') + value;
}

export default {
  name: 'post',
  setup() {
    const store = useStore();
    const route = useRoute();

    const postData = computed(() => store.getters.postListingBySlug(route.params.slug) || {});
    const postNotFound = computed(() => !store.state.posts.hasOwnProperty(route.params.slug));
    const postDate = computed(() => formatDate(postData.value.date));

    // Full markdown is fetched per post; the card catalog only supplies metadata.
    const body = ref('');
    const loadError = ref(false);
    const loadBody = async () => {
      const file = postData.value.file;
      body.value = '';
      loadError.value = false;
      if (!file) return;
      try {
        const res = await fetch(file);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        body.value = renderMarkdown(await res.text());
      } catch (err) {
        loadError.value = true;
      }
    };
    watch(() => route.params.slug, loadBody);
    onMounted(loadBody);

    // Per-post title and social meta. Reactive, so tags update on navigation
    // (unhead replaces entries by id rather than duplicating them).
    useHead({
      title: () => titleFor(postData.value),
      meta: [
        { name: 'description', content: () => plainText(postData.value.excerpt) || DEFAULT_DESCRIPTION, id: 'desc' },
        { property: 'og:type', content: 'article', id: 'og-type' },
        { property: 'og:site_name', content: SITE_NAME, id: 'og-site' },
        { property: 'og:title', content: () => titleFor(postData.value), id: 'og-title' },
        { property: 'og:description', content: () => plainText(postData.value.excerpt) || DEFAULT_DESCRIPTION, id: 'og-desc' },
        { property: 'og:image', content: () => absoluteUrl(postData.value.featured_image), id: 'og-image' },
        { property: 'og:url', content: () => `${SITE_URL}/post/${route.params.slug}`, id: 'og-url' },
        { name: 'twitter:card', content: 'summary_large_image', id: 'tw-card' },
        { name: 'twitter:title', content: () => titleFor(postData.value), id: 'tw-title' },
        { name: 'twitter:description', content: () => plainText(postData.value.excerpt) || DEFAULT_DESCRIPTION, id: 'tw-desc' },
        { name: 'twitter:image', content: () => absoluteUrl(postData.value.featured_image), id: 'tw-image' }
      ]
    });

    const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'auto' });
    watch(() => route.fullPath, scrollToTop);
    onMounted(scrollToTop);

    return { postData, postNotFound, postDate, body, loadError };
  }
}
</script>
