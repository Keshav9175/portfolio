// Where admin uploads live in Firebase Storage.
//   admin-uploads/projects/<project>/   one folder per project: cover-<when>.png, case-study-<when>.svg
//   admin-uploads/graphics/, skill-icons/, clients/, lens/   one folder per section
//   admin-uploads/resume/, resume-preview/                  the resume PDF and its picture

/** A folder name from a project title: "EZ Mix" becomes "ez-mix". */
export const projectFolder = (title) =>
  (title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "untitled";

/** The project folder a file link points into, or "" when it is not in one. */
export const folderFromUrl = (url) => {
  const match = /\/o\/admin-uploads%2Fprojects%2F([^%?]+)%2F/.exec(url || "");
  return match ? decodeURIComponent(match[1]) : "";
};

/** The folder a project already uses: saved on it, or read from where its images are. */
export const folderOf = (project) =>
  project?.folder || folderFromUrl(project?.thumbnail) || folderFromUrl(project?.images) || "";

/**
 * The folder for a project. An existing project keeps its folder even after a rename,
 * so its images never split across two folders. A new one gets a folder from its
 * title, with -2, -3 added if another project already uses that name.
 */
export function folderFor(project, title, projects) {
  const current = folderOf(project);
  if (current) return current;
  const taken = new Set(projects.filter((p) => p.id !== project?.id).map(folderOf).filter(Boolean));
  const base = projectFolder(title);
  let name = base;
  for (let n = 2; taken.has(name); n += 1) name = `${base}-${n}`;
  return name;
}

/** A readable, sortable time for file names: 20261128-104512. */
export const stamp = () => new Date().toISOString().replace(/[-:]/g, "").replace("T", "-").slice(0, 15);
