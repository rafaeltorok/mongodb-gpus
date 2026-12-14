import { useContext } from "react";
import GpuContext from "../GpuContext";
import "../styles/SearchBar.css";

export default function SearchBar() {
  const { searchTerm, setSearchTerm } = useContext(GpuContext);

  return (
    <div>
      <input
        id="search-bar"
        type="search"
        placeholder="Search..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value.trimStart())}
      />
    </div>
  );
}
