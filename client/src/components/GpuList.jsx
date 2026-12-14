import { useContext, useEffect } from "react";
import GpuTable from "./GpuTable/GpuTable";
import GpuContext from "../GpuContext";

export default function GpuList({
  handleInfiniteScrolling,
  handleNextGpuPage,
  totalPages,
}) {
  const { paginatedGpus, searchTerm, currentIndex, paginationMode } =
    useContext(GpuContext);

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

  // No search results message
  if (searchTerm && paginatedGpus.length === 0) {
    return <h2>No GPUs were found</h2>;
  }

  return (
    <div>
      {paginatedGpus.map((gpu) => {
        return <GpuTable gpu={gpu} key={gpu._id} />;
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
