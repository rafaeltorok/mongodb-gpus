import { useContext } from "react";
import GpuTable from "./GpuTable/GpuTable";
import GpuContext from "../GpuContext";

export default function GpuList({ handleNextGpuPage, totalPages }) {
  const { paginatedGpus, currentIndex, searchTerm } = useContext(GpuContext);

  // No search results message
  if (searchTerm && paginatedGpus.length === 0) {
    return <h2>No GPUs were found</h2>;
  }

  return (
    <div>
      {paginatedGpus.map((gpu) => {
        return <GpuTable gpu={gpu} key={gpu._id} />;
      })}

      {currentIndex < totalPages && (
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

function scrollToIndex() {
  const element = document.getElementById("title-header");
  if (element) {
    element.scrollIntoView({ behavior: "smooth" });
  }
}
