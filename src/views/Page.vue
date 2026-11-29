<template>
  <div class="page">
    <div v-if="pageNotFound">No matching page was found.</div>
    <div v-else class="page-area">
      <div class="page-title-area">
        <h1>{{ pageData.title }}</h1>
      </div>
      <article v-if="!loadError" v-html="body"></article>
      <div v-else>Unable to load this page.</div>
    </div>
  </div>
</template>

<script>
import { renderMarkdown } from '@/utils/markdown.js';

export default {
  name: 'page',
  data() {
    return { body: '', loadError: false };
  },
  computed: {
    pageData() {
      return this.$store.state.pages[this.$route.meta.slug] || {};
    },
    pageNotFound() {
      return !this.$store.state.pages.hasOwnProperty(this.$route.meta.slug);
    }
  },
  watch: {
    pageData: {
      immediate: true,
      handler: 'loadBody'
    }
  },
  methods: {
    async loadBody() {
      const file = this.pageData.file;
      this.body = '';
      this.loadError = false;
      if (!file) return;
      try {
        const res = await fetch(file);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        this.body = renderMarkdown(await res.text());
      } catch (err) {
        this.loadError = true;
      }
    }
  }
}
</script>
