import { createStore as createVuexStore } from 'vuex'
import catalog from '@/content/card-catalog.json'

// Post and page metadata comes from the card catalog generated at build time
// (see scripts/build-content.js). Full markdown bodies are fetched by the views.
export function createStoreOptions (data = catalog) {
  const postsBySlug = {}
  data.posts.forEach((post) => { postsBySlug[post.slug] = post })
  const pagesBySlug = {}
  data.pages.forEach((page) => { pagesBySlug[page.slug] = page })

  return {
    state: {
      numberOfPosts: data.posts.length,
      posts: postsBySlug, // dictionary keyed on slug
      pages: pagesBySlug, // dictionary keyed on slug
      postsByDate: data.posts, // array, newest first
      postsLoaded: true
    },
    getters: {
      postsLoaded: (state) => state.postsLoaded,
      totalPosts: (state) => state.numberOfPosts,
      posts: (state) => state.posts,
      postPage: (state) => (page, perPage) => {
        const offset = (page - 1) * perPage
        const to = Math.min(page * perPage, state.postsByDate.length)
        return state.postsByDate.slice(offset, to)
      },
      postIndex: (state) => (slug) => {
        for (let i = 0; i < state.postsByDate.length; i++) {
          if (state.postsByDate[i].slug === slug) return i
        }
        return null
      },
      postListingBySlug: (state) => (slug) => {
        for (let i = 0; i < state.postsByDate.length; i++) {
          if (state.postsByDate[i].slug === slug) return state.postsByDate[i]
        }
        return null
      }
    },
    mutations: {},
    actions: {}
  }
}

export function createStore (data = catalog) {
  return createVuexStore(createStoreOptions(data))
}

export default createStore()
