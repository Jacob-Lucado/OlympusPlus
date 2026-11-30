import { HotelAppName, localizeWithFallback } from '../../../api';

const count = (key: string, fallback: string, value: number) => localizeWithFallback(key, fallback).replace('%count%', String(value));

/* Texts of the gram app, with the Italian fallback used until the hotel packs carry the key. */
export const gramText = {
    title: () => localizeWithFallback('gram.phone.title', HotelAppName('gram')),
    yourStory: () => localizeWithFallback('gram.story.mine', 'Your story'),
    direct: () => localizeWithFallback('gram.header.direct', 'Messages'),
    loading: () => localizeWithFallback('gram.feed.loading', 'Loading posts...'),
    empty: () => localizeWithFallback('gram.feed.empty', 'No posts yet: tap + to post the first one.'),
    emptyHome: () => localizeWithFallback('gram.feed.home.empty', 'No posts from people you follow: find someone with the magnifier or post the first one.'),
    tabHome: () => localizeWithFallback('gram.tab.home', 'Home'),
    tabSearch: () => localizeWithFallback('gram.tab.search', 'Search'),
    tabMe: () => localizeWithFallback('gram.tab.me', 'My profile'),
    searchPlaceholder: () => localizeWithFallback('gram.search.placeholder', 'Search users'),
    searchEmpty: () => localizeWithFallback('gram.search.empty', 'No user with this name.'),
    explore: () => localizeWithFallback('gram.explore.title', 'Popolari in hotel'),
    followers: (value: number) => count(value === 1 ? 'gram.profile.followers.one' : 'gram.profile.followers', value === 1 ? '%count% follower' : '%count% follower', value),
    following: (value: number) => count('gram.profile.following', '%count% following', value),
    follow: () => localizeWithFallback('gram.profile.follow', 'Follow'),
    unfollow: () => localizeWithFallback('gram.profile.unfollow', 'Following'),
    message: () => localizeWithFallback('gram.profile.message', 'Message'),
    post: () => localizeWithFallback('gram.post.title', 'Post'),
    emptyProfile: () => localizeWithFallback('gram.profile.empty', 'No posts yet.'),
    error: () => localizeWithFallback('gram.feed.error', 'Could not load posts. Try again.'),
    loadMore: () => localizeWithFallback('gram.feed.load_more', 'Load more'),
    back: () => localizeWithFallback('gram.back', 'Back'),
    like: () => localizeWithFallback('gram.post.like', 'Like'),
    unlike: () => localizeWithFallback('gram.post.unlike', 'Unlike'),
    likes: (value: number) => count(value === 1 ? 'gram.post.likes.one' : 'gram.post.likes', value === 1 ? '%count% likes' : '%count% likes', value),
    comments: () => localizeWithFallback('gram.post.comments', 'Comments'),
    allComments: (value: number) => count(value === 1 ? 'gram.post.all_comments.one' : 'gram.post.all_comments', value === 1 ? 'See %count% comment' : 'See all %count% comments', value),
    addComment: () => localizeWithFallback('gram.post.add_comment', 'Add a comment...'),
    noComments: () => localizeWithFallback('gram.comments.empty', 'No comments yet. Write the first one.'),
    commentPlaceholder: () => localizeWithFallback('gram.comments.placeholder', 'Write a comment'),
    send: () => localizeWithFallback('gram.comments.send', 'Send'),
    deleteComment: () => localizeWithFallback('gram.comments.delete', 'Delete comment'),
    posts: (value: number) => count(value === 1 ? 'gram.profile.posts.one' : 'gram.profile.posts', value === 1 ? '%count% post' : '%count% post', value),
    openProfile: () => localizeWithFallback('gram.post.open_profile', 'Open profile'),
    goToRoom: () => localizeWithFallback('gram.post.go_to_room', 'Go to the room'),
    create: () => localizeWithFallback('gram.create.title', 'New post'),
    createPhoto: () => localizeWithFallback('gram.create.photo', 'Photo taken in the hotel'),
    createPhotoHint: () => localizeWithFallback('gram.create.photo.hint', 'One of the photos you bought with the camera'),
    createText: () => localizeWithFallback('gram.create.text', 'Text post'),
    createTextHint: () => localizeWithFallback('gram.create.text.hint', 'Two lines to tell the hotel something'),
    pickPhoto: () => localizeWithFallback('gram.create.pick_photo', 'Choose a photo'),
    noPhotos: () => localizeWithFallback('gram.create.no_photos', 'You have no photos: take one with the camera and buy it.'),
    textPlaceholder: () => localizeWithFallback('gram.create.text.placeholder', 'What\'s happening in the hotel?'),
    publish: () => localizeWithFallback('gram.create.publish', 'Post'),
    publishFailed: () => localizeWithFallback('gram.create.failed', 'Could not post. Try again.'),
    cameraPublish: () => localizeWithFallback('gram.camera.publish', 'Post to %app%').replace('%app%', HotelAppName('gram'))
};

const MINUTE = 60;
const HOUR = 3600;
const DAY = 86400;

/** Relative age for recent posts, short date beyond a week. */
export const formatGramAge = (timestamp: number, now = Math.floor(Date.now() / 1000)): string => {
    const age = Math.max(0, now - timestamp);

    if (age < MINUTE) return localizeWithFallback('gram.age.now', 'now');
    if (age < HOUR) return localizeWithFallback('gram.age.minutes', '%n% min').replace('%n%', String(Math.floor(age / MINUTE)));
    if (age < DAY) return localizeWithFallback('gram.age.hours', '%n% h').replace('%n%', String(Math.floor(age / HOUR)));
    if (age < 7 * DAY) return localizeWithFallback('gram.age.days', '%n% g').replace('%n%', String(Math.floor(age / DAY)));

    return new Date(timestamp * 1000).toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' });
};
