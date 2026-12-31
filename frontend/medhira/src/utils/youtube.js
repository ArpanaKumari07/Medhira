const HOSTS = ["youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com", "youtu.be"];

/** Turn any usual YouTube link into an embed address, or null if it isn't one. */
export const getYouTubeEmbedUrl = (link) => {
  let url;
  try {
    url = new URL(link.trim());
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "");
  if (!HOSTS.includes(host)) return null;

  const parts = url.pathname.split("/").filter(Boolean);
  let id = url.searchParams.get("v");
  if (host === "youtu.be") id = parts[0];
  else if (["embed", "shorts", "live"].includes(parts[0])) id = parts[1];

  return /^[\w-]{11}$/.test(id || "")
    ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`
    : null;
};
