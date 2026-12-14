import { useState, useEffect } from "react";

// GraphQL dependencies
import { useQuery } from "@apollo/client";
import { GET_GPUS } from "./graphql/queries";

// Components
import Gpu from "./components/Gpu";
import SearchBar from "./components/SearchBar";

// CSS styles
import "./styles/App.css";

export default function App() {
  const { loading, error, data } = useQuery(GET_GPUS);
  const [searchTerm, setSearchTerm] = useState("");
  const [gpus, setGpus] = useState([]);
  const [paginatedGpus, setPaginatedGpus] = useState([]);
  const [filteredGpus, setFilteredGpus] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(1);

  // Sets the initial list of available GPUs
  useEffect(() => {
    if (data?.gpus) {
      setGpus(data.gpus);

      // Set the first batch of GPUs to be displayed on the list
      setPaginatedGpus(data.gpus.slice(0, 8));
    }
  }, [data?.gpus]);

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

  // Handles the incremental pagination
  function handleNextGpuPage() {
    // If there is a search term available, go to the next page of the search results instead
    searchTerm
      ? setPaginatedGpus(filteredGpus.slice(0, (currentIndex + 1) * 8))
      : setPaginatedGpus(gpus.slice(0, (currentIndex + 1) * 8));

    // Keeps the current index value synchronized
    setCurrentIndex(currentIndex + 1);
  }

  // Loading message while the data is being fetch
  if (loading) {
    return <div>Loading data, please wait...</div>;
  }

  // API error message
  if (error) {
    return <div>Error: {error.message}</div>;
  }

  const totalPages = searchTerm
    ? Math.ceil(filteredGpus.length / 8)
    : Math.ceil(gpus.length / 8);

  return (
    <main>
      <header>
        <a href="/" className="swap-ui-link">
          Main UI
        </a>

        <h1 id="title-header">MongoDB GPUs</h1>
      </header>

      <section>
        {data.gpus.length === 0 ? (
          <h2>No GPUs are available</h2>
        ) : (
          <>
            <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />

            {searchTerm && paginatedGpus.length === 0 ? (
              <h2>No GPUs were found</h2>
            ) : (
              <>
                {paginatedGpus.map((gpu) => {
                  return <Gpu key={gpu._id} gpu={gpu} />;
                })}

                {currentIndex < totalPages && (
                  <button
                    id="load-more-button"
                    onClick={() => handleNextGpuPage()}
                  >
                    Load more
                  </button>
                )}

                <button id="back-to-top-button" onClick={() => scrollToIndex()}>
                  Back to top
                </button>
              </>
            )}
          </>
        )}
      </section>
    </main>
  );
}

function scrollToIndex() {
  const element = document.getElementById("title-header");
  if (element) {
    element.scrollIntoView({ behavior: "smooth" });
  }
}
