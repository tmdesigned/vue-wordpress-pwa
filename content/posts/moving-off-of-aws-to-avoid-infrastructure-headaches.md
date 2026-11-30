---
title: Moving off of AWS to avoid infrastructure headaches
slug: moving-off-aws-to-avoid-infrastructure-headaches
date: 2026-11-28
excerpt: With the big PHP vulnerability disclosed, I took my site offline and
  moved it off its old EC2 and headless WordPress setup. I rebuilt it as
  markdown in a git repo with Decap CMS and GitHub Pages, using an AI coding
  agent along the way, which pushed me to finally add issue tracking, code
  review, and a basic deployment pipeline.
image: /img/uploads/pexels-christian-hembert-1081250355-35298173.jpg
draft: false
---
This site used to run on an AWS EC2 instance with a headless WordPress backend managing the content (WordPress has a decent API). Two things happened this year that made that a problem: Bitnami was removed from the AWS Marketplace, so I couldn't easily upgrade the image I was running, and the big PHP vulnerability was disclosed. I didn't have time to upgrade, and I couldn't leave the old setup running, so I took the site offline for a bit while I moved to a new infrastructure.

## Moving off of AWS

Running the site and keeping it up to date meant patching the server, managing backups, and updating dependencies due to CVEs. That's a lot of upkeep for a mostly static personal site. I decided the primary goal as I brought the site back online was to offload the infrastructure and security management. 

Since I had a custom frontend and a headless WordPress backend, I couldn't easily migrate to a managed service. So an infrastructure change was necessary, and I decided to use that as an opportunity to bring agentic coding into the site's development. 

As the only developer I had not spent a lot of time setting up developer tooling or any set software lifecycle management processes. I committed changes straight to the main branch and there was no deployment pipeline. To publish, I manually uploaded files to the EC2 instance. 

I was not about to let an AI agent follow that pattern, though. And if I wanted observability, I was going to have to mature the SDLC approach of the project. So in addition to changing the infrastructure and architecture of the site, I began tracking issues, implemented a branching strategy, began a review process, and created a basic deployment pipeline (GitHub actions to GitHub pages, with some testing, so about as basic as possible).

### Trusting AI

AI-assisted development is a spectrum. On mission-critical work as part of a larger team, there's a good argument for deep human review, and that works better when changes are small and understandable. A mostly static personal site can sit further along the spectrum, closer to code that the agent writes and reviews itself.

I'm not ready to relinquish all control, nor do I think AI is. Issue creation is still led by me, and there's still a human review gate before anything merges. Several times the agent's changes needed corrections that only review caught. 

## Markdown in a git repo as the content source

For content, I now use markdown files in a git repo as the source, with Decap as the CMS on top. Some pros and cons:

### Pros

* Version history and diffs for every post change, using the same tools as for code.
* Easy to set up, and it works well with GitLab Pages.
* The CMS setup is reasonably easy. Login is GitHub OAuth, and Decap writes changes to the repo.

### Cons

* A build step is required, so every content change results in a git commit.
* Logic and content are in the same repo. I could split them into two repos, but that's a laborious setup with GitHub pages. This blending of purposes feels wrong and it's not hard to think of reasons why.
* The content path is an awkward mix of approaches. Markdown is the source, it gets brought into a JSON index file at build time, and then the markdown are read into a Vuex store on demand.

## Summary

But, you know, it works. The content from my previous site is carried over (with some 'transcription errors'). The new infrastructure is simple and needs very little Taylor management. Having an AI agent assist let me migrate the site without much pain. I took care of some "good first issue" type tasks with it as well, and it was a good impetus for maturing the software development lifecycle.

In a world where AI is exposing vulnerabilities faster and the security landscape is changing quickly, this is a better fit for a site that doesn't get updated often.
