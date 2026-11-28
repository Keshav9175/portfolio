/**
 * The pictures on a service card, taken from real work where possible:
 * project thumbnails and posters from Firebase, or an image from public/images/services.
 * An image can carry a CSS filter ("tint") to shift its colours.
 */
const matches = (project, words) => words.test(`${project.tag} ${project.shortDesc}`);

function pick(media, projects, posters) {
  if (media.image) return [{ src: media.image, tint: media.tint }];
  if (media.posters) {
    return media.posters.map((i) => posters[i % posters.length]).filter(Boolean).map((src) => ({ src }));
  }
  // Projects whose tag or description fits the service.
  const found = projects.filter((p) => matches(p, new RegExp(media.projects, "i")));
  return (found.length ? found : projects).slice(0, media.count ?? 1).map((p) => ({ src: p.thumbnail, label: p.title }));
}

export default function ServiceMedia({ media, projects, posters }) {
  const pictures = pick(media, projects, posters);
  return (
    <div className={`hl-media hl-media--${pictures.length > 1 ? "split" : "single"}`}>
      {pictures.map((picture) => (
        <figure key={picture.src}>
          <img loading="lazy" decoding="async" src={picture.src} alt={picture.label ?? ""} style={picture.tint ? { filter: picture.tint } : undefined} />
          {picture.label && <figcaption>{picture.label}</figcaption>}
        </figure>
      ))}
    </div>
  );
}
