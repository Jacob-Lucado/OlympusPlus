let _youtubeEnabled = false;

export type YouTubeRoomBroadcastState = { videoId: string; senderName: string; playlist: string[] };

let _broadcast: YouTubeRoomBroadcastState = { videoId: '', senderName: '', playlist: [] };
let _watcherIds: number[] = [];

export const getYoutubeRoomEnabled = () => _youtubeEnabled;
export const setYoutubeRoomEnabled = (enabled: boolean) => {
    _youtubeEnabled = enabled;
};

// The toolbar records these, because the player window only mounts once the room turns the player on and would miss
// the video the server sends right after.
export const getYoutubeRoomBroadcast = () => _broadcast;
export const setYoutubeRoomBroadcast = (broadcast: YouTubeRoomBroadcastState) => {
    _broadcast = broadcast;
};

export const getYoutubeRoomWatchers = () => _watcherIds;
export const setYoutubeRoomWatchers = (watcherIds: number[]) => {
    _watcherIds = watcherIds;
};
