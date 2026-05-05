import { useMemo, useState } from "react";
import Lightbox from "react-image-lightbox";
import "react-image-lightbox/style.css";

export default function SectionImageGallery({
  eventId,
  sectionId,
  images,
  canEdit,
  onUpload,
  onDelete,
}) {
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const scopedImages = useMemo(
    () => images.filter((image) => image.sectionId === sectionId),
    [images, sectionId]
  );

  const current = selectedIndex >= 0 ? scopedImages[selectedIndex] : null;
  const nextSrc =
    scopedImages.length > 1 ? scopedImages[(selectedIndex + 1) % scopedImages.length]?.imageUrl : null;
  const prevSrc =
    scopedImages.length > 1
      ? scopedImages[(selectedIndex + scopedImages.length - 1) % scopedImages.length]?.imageUrl
      : null;

  return (
    <section className="mt-3 rounded-lg border border-border bg-surface-alt p-3">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-sm font-semibold">Снимки</h4>
        {canEdit ? (
          <label className="cursor-pointer rounded-lg border border-border px-3 py-1 text-xs">
            Качи снимка
            <input
              className="hidden"
              type="file"
              accept="image/*"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) onUpload(eventId, sectionId, file);
                event.target.value = "";
              }}
            />
          </label>
        ) : null}
      </div>

      {scopedImages.length === 0 ? (
        <p className="text-xs text-text-secondary">Все още няма качени снимки.</p>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {scopedImages.map((image, index) => (
            <div className="relative" key={image.id}>
              <button className="w-full" onClick={() => setSelectedIndex(index)} type="button">
                <img className="h-24 w-full rounded-md object-cover" src={image.imageUrl} alt="Снимка" />
              </button>
              {canEdit ? (
                <button
                  className="absolute right-1 top-1 rounded bg-black/60 px-2 py-1 text-xs"
                  onClick={() => onDelete(image.id)}
                  type="button"
                >
                  Изтрий
                </button>
              ) : null}
            </div>
          ))}
        </div>
      )}

      {current ? (
        <Lightbox
          mainSrc={current.imageUrl}
          nextSrc={nextSrc}
          prevSrc={prevSrc}
          onCloseRequest={() => setSelectedIndex(-1)}
          onMovePrevRequest={() => setSelectedIndex((selectedIndex + scopedImages.length - 1) % scopedImages.length)}
          onMoveNextRequest={() => setSelectedIndex((selectedIndex + 1) % scopedImages.length)}
        />
      ) : null}
    </section>
  );
}
