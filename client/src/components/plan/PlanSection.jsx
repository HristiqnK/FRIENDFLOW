import { useState } from "react";
import SectionEditor from "./SectionEditor";
import SectionImageGallery from "./SectionImageGallery";

export default function PlanSection({
  eventId,
  section,
  images,
  canEdit,
  relatedPolls,
  relatedTasks,
  onSave,
  onDelete,
  onUploadImage,
  onDeleteImage,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (payload) => {
    setIsSaving(true);
    await onSave(section.id, payload);
    setIsSaving(false);
    setIsEditing(false);
  };

  return (
    <article className="rounded-xl border border-border bg-surface p-4">
      {isEditing ? (
        <SectionEditor
          title={section.title}
          content={section.content}
          onSave={handleSave}
          onCancel={() => setIsEditing(false)}
          isLoading={isSaving}
        />
      ) : (
        <>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-semibold">{section.title}</h3>
            {canEdit ? (
              <div className="flex gap-2">
                <button
                  className="flex items-center gap-1.5 rounded-lg border border-border bg-surface-alt px-3 py-1.5 text-sm text-text-secondary transition-colors hover:border-primary/40 hover:text-text"
                  onClick={() => setIsEditing(true)}
                  type="button"
                >
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Редактирай
                </button>
                <button
                  className="flex items-center gap-1.5 rounded-lg border border-red-400/30 bg-red-500/5 px-3 py-1.5 text-sm text-red-300 transition-colors hover:bg-red-500/10 hover:text-red-200"
                  onClick={() => onDelete(section.id)}
                  type="button"
                >
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Изтрий
                </button>
              </div>
            ) : null}
          </div>

          <p className="whitespace-pre-wrap text-sm text-text-secondary">
            {section.content || "Няма добавено съдържание."}
          </p>

          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-accent/20 px-3 py-1 text-accent">
              Анкети: {relatedPolls.length}
            </span>
            <span className="rounded-full bg-primary/20 px-3 py-1 text-primary">
              Задачи: {relatedTasks.length}
            </span>
          </div>

          <SectionImageGallery
            eventId={eventId}
            sectionId={section.id}
            images={images}
            canEdit={canEdit}
            onUpload={onUploadImage}
            onDelete={onDeleteImage}
          />
        </>
      )}
    </article>
  );
}
