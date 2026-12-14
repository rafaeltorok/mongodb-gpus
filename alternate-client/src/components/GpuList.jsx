import Gpu from "./Gpu";
import { useEffect } from "react";

export default function GpuList({
  paginatedGpus,
  handleInfiniteScrolling,
  paginationMode,
  currentIndex,
  totalPages,
  handleNextGpuPage,
}) {
  // Listener to detect if the user has scrolled to the bottom, to load the next batch of cards
  useEffect(() => {
    const onscroll = () => {
      const scrolledTo = Math.round(window.scrollY + window.innerHeight);
      const totalHeight = document.documentElement.scrollHeight;
      if (scrolledTo >= totalHeight - 2) handleInfiniteScrolling(); // small buffer for mobile rounding
    };
    window.addEventListener("scroll", onscroll);

    // Clears the event listener
    return () => {
      window.removeEventListener("scroll", onscroll);
    };
  }, [handleInfiniteScrolling]);

  return (
    <div>
      {paginatedGpus.map((gpu) => {
        return <Gpu key={gpu._id} gpu={gpu} />;
      })}

      {paginationMode === "incremental" && currentIndex < totalPages && (
        <button id="load-more-button" onClick={() => handleNextGpuPage()}>
          Load more
        </button>
      )}

      <button id="back-to-top-button" onClick={() => scrollToIndex()}>
        Back to top
      </button>
    </div>
  );
}

// Handles scrolling to the top of the page, when clicking on "Back to top"
function scrollToIndex() {
  const element = document.getElementById("title-header");
  if (element) {
    element.scrollIntoView({ behavior: "smooth" });
  }
}
