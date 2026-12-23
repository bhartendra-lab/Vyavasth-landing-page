/** The lazy YouTube player. Fills its parent, which sets the 16:9 frame. The blog's shortcode (scripts/build-blog.mjs) writes the same markup. */
export default function YoutubeEmbed({ id, title }: { id: string; title: string }) {
  return (
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
      title={title}
      loading="lazy"
      allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
  );
}
