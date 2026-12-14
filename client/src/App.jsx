import { useState, useEffect, useCallback } from "react";

// GraphQL dependencies
import { ALL_GPUS } from "./graphql/queries";
import { useQuery } from "@apollo/client";

// Components
import GpuList from "./components/GpuList";
import SearchBar from "./components/SearchBar";

// React context
import GpuContext from "./GpuContext";

// CSS styles
import "./styles/App.css";

export default function App() {
  const { data, loading, error } = useQuery(ALL_GPUS);
  const [searchTerm, setSearchTerm] = useState("");
  const [gpus, setGpus] = useState([]);
  const [filteredGpus, setFilteredGpus] = useState([]);
  const [paginatedGpus, setPaginatedGpus] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(1);
  const [paginationMode, setPaginationMode] = useState("incremental");

  // Sets the initial list of available GPUs
  useEffect(() => {
    if (data?.allGpus) {
      setGpus(data.allGpus);

      // Set the first batch of GPUs to be displayed on the list
      setPaginatedGpus(data.allGpus.slice(0, 8));
    }
  }, [data?.allGpus]);

  // Handles filtering the list based on a user search term
  useEffect(() => {
    // Resets the current index to the first page
    setCurrentIndex(1);

    if (searchTerm) {
      // Handle filtering the list based on a search term
      const checkTerm = (text) => {
        return text
          .toLowerCase()
          .includes(searchTerm.trimStart().toLowerCase());
      };

      // Filter the original GPU list, storing the filtered version into its own state
      const searchResults = gpus.filter(
        (gpu) =>
          checkTerm(gpu.manufacturer) ||
          checkTerm(gpu.gpuline) ||
          checkTerm(gpu.model),
      );
      setFilteredGpus(searchResults);

      // Set the first batch of search results to be displayed
      setPaginatedGpus(searchResults.slice(0, 8));
    } else {
      setFilteredGpus([]);
      setPaginatedGpus(gpus.slice(0, 8));
    }
  }, [searchTerm, gpus]);

  // Handles the infinite scrolling
  const handleInfiniteScrolling = useCallback(() => {
    // useCallback - Prevents unnecessary event-listener registrations on every re-render
    if (paginationMode === "infinite") {
      // Calculate the total number of pages to define the final batch of data to be displayed
      const totalPages = searchTerm
        ? Math.ceil(filteredGpus.length / 8)
        : Math.ceil(gpus.length / 8);

      if (currentIndex < totalPages) {
        // If there is a search term available, go to the next page of the search results instead
        searchTerm
          ? setPaginatedGpus(filteredGpus.slice(0, (currentIndex + 1) * 8))
          : setPaginatedGpus(gpus.slice(0, (currentIndex + 1) * 8));

        // Keeps the current index state value synchronized
        setCurrentIndex(currentIndex + 1);
      }
    }
  }, [currentIndex, filteredGpus, gpus, searchTerm, paginationMode]);

  // Handles the incremental pagination
  function handleNextGpuPage() {
    if (paginationMode === "incremental") {
      // If there is a search term available, go to the next page of the search results instead
      searchTerm
        ? setPaginatedGpus(filteredGpus.slice(0, (currentIndex + 1) * 8))
        : setPaginatedGpus(gpus.slice(0, (currentIndex + 1) * 8));

      // Keeps the current index value synchronized
      setCurrentIndex(currentIndex + 1);
    }
  }

  // Handles switching the list mode into either Incremental or Infinite scrolling
  function handlePaginationModeSwitch() {
    paginationMode === "incremental"
      ? setPaginationMode("infinite")
      : setPaginationMode("incremental");

    // Reset to the first batch of data when switching through modes
    setCurrentIndex(1);
    searchTerm
      ? setPaginatedGpus(filteredGpus.slice(0, 8))
      : setPaginatedGpus(gpus.slice(0, 8));
  }

  // Loading message while the data is being fetch
  if (loading) {
    return <div>Loading data, please wait...</div>;
  }

  // API error message
  if (error) {
    return <div>Error: {error.message}</div>;
  }

  return (
    <main>
      <GpuContext.Provider
        value={{
          searchTerm,
          setSearchTerm,
          gpus,
          paginatedGpus,
          currentIndex,
          paginationMode,
        }}
      >
        <header>
          <a href="/alt/" className="swap-ui-link">
            Alternative UI
          </a>

          <h1 id="title-header">MongoDB GPUs</h1>
        </header>

        <section>
          {gpus.length === 0 ? (
            <h2>No GPUs are available</h2>
          ) : (
            <>
              <SearchBar />

              <button
                id="switch-pagination-mode-button"
                onClick={() => handlePaginationModeSwitch()}
              >
                {paginationMode === "incremental" &&
                  "Switch to Infinite scrolling"}
                {paginationMode === "infinite" &&
                  "Switch to Incremental pagination"}
              </button>

              <GpuList
                handleInfiniteScrolling={handleInfiniteScrolling}
                handleNextGpuPage={handleNextGpuPage}
                totalPages={
                  searchTerm
                    ? Math.ceil(filteredGpus.length / 8)
                    : Math.ceil(gpus.length / 8)
                }
              />
            </>
          )}
        </section>
      </GpuContext.Provider>
    </main>
  );
}
