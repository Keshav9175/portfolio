import { useState } from "react";
import { serverTimestamp } from "firebase/firestore";
import { FiExternalLink, FiFileText, FiRefreshCw, FiUploadCloud } from "react-icons/fi";
import { checkPdf, deleteUploadedFile, uploadResume, uploadToPath } from "./admin-firebase";
import { renderFirstPage } from "./resume-preview";
import { sectionFor } from "./sections";
import { Button, ConfirmDelete, Dropzone, Notice, PageHeader, Progress, Skeleton, Touch } from "./ui";
import { useDocument, useToast } from "./hooks";

const SECTION = sectionFor("resume");
const sizeOf = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
const dateOf = (value) => (value?.toDate ? value.toDate() : new Date()).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export default function ResumeManager() {
  const { data: resume, loading, error, setError, save, remove } = useDocument("settings", "resume");
  const [progress, setProgress] = useState(null);
  const toast = useToast();

  // A picture of page 1 for the resume card on the Connect page. If it can't be
  // made, the upload still works and the card shows its placeholder.
  const makePreview = async (file) => {
    try {
      setProgress({ value: 1, label: "Making the preview…" });
      const picture = await renderFirstPage(file);
      return await uploadToPath(`admin-uploads/resume-preview/${Date.now()}.webp`, picture, "image/webp");
    } catch (e) {
      console.warn("Resume preview failed:", e);
      return "";
    }
  };

  const upload = async ([file]) => {
    const old = resume?.url;
    const oldPreview = resume?.preview;
    try {
      const url = await uploadResume(file, (p) => setProgress({ value: p, label: "Uploading resume…" }));
      const preview = await makePreview(file);
      await save({ url, preview, fileName: file.name, size: file.size, updatedAt: serverTimestamp() });
      deleteUploadedFile(old);
      deleteUploadedFile(oldPreview);
      toast(old ? "Resume replaced. The site links to the new one." : "Resume uploaded. “View resume” now opens it.");
    } catch (e) {
      toast(`Upload failed: ${e.message}`, "error");
    }
    setProgress(null);
  };

  const removeResume = async () => {
    try {
      const { url, preview } = resume;
      await remove();
      deleteUploadedFile(url);
      deleteUploadedFile(preview);
      toast("Resume removed.");
    } catch (e) {
      toast(`Couldn't remove it: ${e.message}`, "error");
    }
  };

  return (
    <>
      <PageHeader title="Resume" description={SECTION.about}>
        {resume && <Button href="/connect" target="_blank" rel="noreferrer" icon={FiExternalLink}>See it on the site</Button>}
      </PageHeader>
      <Notice onClose={() => setError("")}>{error}</Notice>

      {loading && <Skeleton className="h-[420px] w-full rounded-[28px]" />}

      {!loading && !resume && (
        <Dropzone accept="application/pdf" check={checkPdf} onFiles={upload} disabled={!!progress} className="rounded-[28px] border-2 border-dashed border-[var(--line-strong)] bg-white px-5 py-12 text-center md:px-6 md:py-16">
          {progress ? (
            <div className="flex justify-center"><Progress value={progress.value} label={progress.label} /></div>
          ) : (
            <span className="flex flex-col items-center">
              <span className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-[var(--ink)] text-white"><FiUploadCloud className="h-6 w-6" aria-hidden="true" /></span>
              <span className="text-xl font-bold"><Touch mouse="Drop your resume here, or click to choose" touch="Tap to choose your resume PDF" /></span>
              <span className="mt-2 max-w-[52ch] text-[15px] text-[var(--muted)]">
                PDF up to 10 MB. Until you upload one, the “View resume” button on the Connect page points to a file that doesn't exist.
              </span>
            </span>
          )}
        </Dropzone>
      )}

      {!loading && resume && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
          <div className="overflow-hidden rounded-[28px] border border-[var(--line)] bg-white">
            {/* Phone browsers can't show a PDF inside the page, so phones get the picture of page 1. */}
            {resume.preview && <img src={resume.preview} alt="Page 1 of the resume" className="aspect-[1/1.414] w-full object-cover object-top md:hidden" />}
            <iframe src={`${resume.url}#toolbar=0&navpanes=0&view=FitH`} title="Resume preview" className={`aspect-[1/1.414] w-full ${resume.preview ? "hidden md:block" : ""}`} />
          </div>

          <div className="grid min-w-0 content-start gap-5 rounded-[28px] bg-white p-5 md:p-7">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-[var(--canvas)]"><FiFileText className="h-5 w-5" aria-hidden="true" /></span>
              <div className="min-w-0">
                <p className="truncate text-lg font-bold" title={resume.fileName}>{resume.fileName}</p>
                <p className="text-sm text-[var(--muted)]">{sizeOf(resume.size)} · Updated {dateOf(resume.updatedAt)}</p>
              </div>
            </div>

            <p className="text-[15px] text-[var(--muted)]">
              Visitors open this from “View resume” in the Hire me section of the Connect page. Replacing it keeps the button working; the new file shows within a few minutes.
            </p>

            {progress && <Progress value={progress.value} label={progress.label} />}

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary" href={resume.url} target="_blank" rel="noreferrer" icon={FiExternalLink}>Open PDF</Button>
              <Dropzone accept="application/pdf" check={checkPdf} onFiles={upload} disabled={!!progress} className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--line-strong)] bg-white px-5 text-sm font-medium hover:border-[var(--ink)]">
                <FiRefreshCw className="h-[18px] w-[18px]" aria-hidden="true" /> Replace
              </Dropzone>
              <span className="ml-auto"><ConfirmDelete what="the resume" onConfirm={removeResume} /></span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
