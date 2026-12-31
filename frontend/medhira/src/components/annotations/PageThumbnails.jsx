import { useEffect, useRef, useState } from "react";
import { Thumbnail } from "react-pdf";

/* Draws a page only once it scrolls near, so long PDFs stay fast. */
const PageThumbnail = ({ page, isCurrent, isAnnotated, onSelect }) => {
  const ref = useRef(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isCurrent) return;
    // Scroll only the list itself, never the page around it.
    const list = ref.current.parentElement;
    const { offsetTop, offsetHeight } = ref.current;
    if (offsetTop < list.scrollTop || offsetTop + offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTo({ top: offsetTop - 12, behavior: "smooth" });
    }
  }, [isCurrent]);

  return (
    <div ref={ref} className="text-center">
      <div
        className={`mx-auto w-[104px] min-h-[134px] rounded-lg overflow-hidden bg-white border-2 transition-colors ${
          isCurrent ? "border-primary shadow-glow" : "border-neutral-800 hover:border-primary/50"
        }`}
      >
        {near && <Thumbnail pageNumber={page} width={100} loading="" onItemClick={() => onSelect(page)} />}
      </div>
      <button
        type="button"
        onClick={() => onSelect(page)}
        aria-current={isCurrent ? "page" : undefined}
        aria-label={`Go to page ${page}${isAnnotated ? ", has annotations" : ""}`}
        className={`mt-1.5 px-2 text-xs font-medium tabular-nums ${isCurrent ? "text-primary" : "text-neutral-400 hover:text-ink"}`}
      >
        {page}
        {isAnnotated && <span className="inline-block w-1.5 h-1.5 ml-1.5 rounded-full bg-primary align-middle" />}
      </button>
    </div>
  );
};

const PageThumbnails = ({ numPages, currentPage, annotatedPages, onSelect }) => (
  <div className="relative h-full overflow-y-auto px-3 py-4 space-y-3">
    {Array.from({ length: numPages }, (_, i) => i + 1).map((page) => (
      <PageThumbnail
        key={page}
        page={page}
        isCurrent={page === currentPage}
        isAnnotated={annotatedPages.has(page)}
        onSelect={onSelect}
      />
    ))}
  </div>
);

export default PageThumbnails;
