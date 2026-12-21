// lib/youtube.ts, PURE. VideoObject JSON-LD for the YouTube demo videos
// embedded on blog posts and feature pages.

export type YoutubeVideo = {
  id: string;
  title: string;
  /** YYYY-MM-DD */
  uploadDate: string;
  caption: string;
};

export function videoObject(v: YoutubeVideo) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.title,
    description: v.caption,
    thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
    uploadDate: v.uploadDate,
    embedUrl: `https://www.youtube.com/embed/${v.id}`,
    contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
    publisher: { "@id": "https://vyavasth.in/#organization" },
  };
}
