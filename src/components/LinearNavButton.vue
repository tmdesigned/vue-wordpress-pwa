
<template>
  <div class="linear-nav-button">
    <div v-bind:class="{ 'linear-nav-prev': type == 'prev', 'linear-nav-next' : type == 'next' }" v-if="show">
        <router-link class="highlight-animation linear-nav-button-inner" v-bind:class="{ 'highlight-from-left': type == 'prev', 'highlight-from-right' : type == 'next' }" :to="link" v-bind:title="linkText">
            <span v-if="showStartDate" class="start-text">
                <span class="link-text arrow-text-left">{{ linkText }}</span>
                <span class="sub-info start-date">{{ startDate }}</span>
            </span>
            <template v-else><span class="link-text arrow-text-left">{{ linkText }}</span></template>
            <i class="fa fa-fw" v-bind:class="{ 'fa-chevron-left': type == 'prev', 'fa-chevron-right' : type == 'next' }"></i>
        </router-link>
    </div>
  </div>
</template>

<script>
import { formatDate } from '@/utils/format-date.js';

export default {
  name: 'linear-nav-button',
  props :   {
      type :    {
                    default: 'next'
                }
  },
  computed : {
    posts : function(){
      return this.$store.state.posts;
    },
    // Derived from the current route on every render, so a direct page load
    // (where the watchers below may not fire) still knows its position.
    index : function(){
      if ( 'post' != this.$route.name || ! this.$route.params.slug ){
        return -1;
      }
      let indexCandidate = this.$store.getters.postIndex( this.$route.params.slug );
      return indexCandidate === null ? -1 : indexCandidate;
    },
    linkText : function(){
        if( this.type == 'prev' ){
            return 'Prev';
        }else if ( this.type == 'next' && 'home' == this.$route.name ){
            let newest = this.$store.state.postsByDate[0];
            return newest ? newest.title : 'Start';
        }else{
            return 'Next';
        }
    },
    link : function(){
        if( this.type == 'prev' ){
            //do not show if we are not on a post page
            if ( 'post' != this.$route.name ){
                return null;
            }
            //go back to home if we are on the first post page
            if ( this.index == 0 ){
                return '/';
            }
            if( this.index < 0 ){
                return;
            }
            let prevIndex = this.index - 1;

            if ( ! this.$store.state.postsByDate[ prevIndex ].hasOwnProperty('slug') ){
                return;
            }
            let prevSlug = this.$store.state.postsByDate[ prevIndex ].slug; 
            return { name: 'post', params: {slug: prevSlug } };
        }else if ( this.type == 'next' ){
            var nextIndex;
            //Do not show if there are no posts, we're on the last post,
            //or we aren't on a post page or the homepage
            if ( this.$store.state.numberOfPosts < 1 ||
                this.index == this.$store.state.numberOfPosts - 1 ||
                ( 'post' == this.$route.name && this.index < 0 ) || 
                ( 'post' != this.$route.name &&
                'home' != this.$route.name )
                ){
                return null;
            }
            if( 'home' == this.$route.name ){
                    nextIndex = 0;
            }else{
                nextIndex = this.index + 1;
            }

            let nextSlug = this.$store.state.postsByDate[ nextIndex ].slug; 
            return { name: 'post', params: {slug: nextSlug } };
        }else{
            return null;
        }
    },
    show : function(){
        return this.link != null;
    },
    // On the home page the Next button points at the newest post; show its date under the title.
    showStartDate : function(){
        return this.type == 'next' && 'home' == this.$route.name && this.$store.state.numberOfPosts > 0;
    },
    startDate : function(){
        return formatDate( this.$store.state.postsByDate[0].date );
    }
  },

}
</script>
