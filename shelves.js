"use strict";

// The shelf types users can hide. Shared by the page script (to label shelves)
// and the settings panel (to list them). Titles are matched in English.
//
//   id      - stored setting key and data-ns-kind label
//   label   - shown in settings
//   where   - shown in settings
//   title   - regex for the shelf's heading
//   content - CSS selector: the shelf contains one of these
//   def     - hidden by default?
const SHELF_KINDS = [
  { id: "shorts", label: "Shorts", where: "Everywhere: shelves, videos, menu and tabs", def: true,
    content: "ytm-shorts-lockup-view-model, ytm-shorts-lockup-view-model-v2, ytd-reel-item-renderer, ytd-rich-shelf-renderer[is-shorts]",
    title: /^(latest )?shorts\b/i },
  { id: "mostRelevant", label: "Most relevant", where: "Subscriptions", title: /^most relevant/i },
  { id: "latestFrom", label: "Latest from [channel]", where: "Search", title: /^latest (videos )?from /i },
  { id: "posts", label: "Posts", where: "Search, home, subscriptions", title: /\bposts\b/i,
    content: "ytd-post-renderer, ytd-backstage-post-thread-renderer, ytd-backstage-post-renderer, ytd-shared-post-renderer" },
  { id: "peopleAlsoWatched", label: "People also watched", where: "Search", title: /^people also watched/i },
  { id: "forYou", label: "For you", where: "Search", title: /^for you\b/i },
  { id: "previouslyWatched", label: "Previously watched", where: "Search", title: /^previously watched/i },
  { id: "channelsNewToYou", label: "Channels new to you", where: "Search", title: /^channels new to you/i },
  { id: "relatedSearches", label: "Related searches", where: "Search", title: /^(searches related to|people also search for|related searches)/i },
  { id: "news", label: "News", where: "Home, search", title: /\bnews\b/i },
  { id: "games", label: "Games (Playables)", where: "Home", title: /\b(playables|games?)\b/i,
    content: "ytd-mini-game-card-view-model, ytd-game-card-renderer" },
  { id: "other", label: "Any other shelf", where: "Shelves not listed above" },
];
