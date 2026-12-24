"use client";

import React, { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";

type CourseSearchProps = {
  onSearch: (query: string) => void;
};

const CourseSearchBar: React.FC<CourseSearchProps> = ({ onSearch }) => {
  const [query, setQuery] = useState("");
  const debounceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, []);

  const handleSearch = () => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
      debounceTimeoutRef.current = null;
    }
    onSearch(query.trim());
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextQuery = event.target.value;
    setQuery(nextQuery);

    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(() => {
      onSearch(nextQuery.trim());
      debounceTimeoutRef.current = null;
    }, 300);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="flex items-center self-stretch w-full bg-white md:w-[50%] md:max-w-[50vw] justify-between h-12">
      <input
        type="text"
        value={query}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Search courses..."
        className="w-full rounded-lg pl-4 border focus-within:ring-lms-green focus-within:ring-1 bg-transparent outline-none self-stretch placeholder-slate-950"
      />
      <button
        type="button"
        onClick={handleSearch}
        className="bg-lms-green text-white ml-2 py-2 px-4 h-12 rounded-r-lg transition"
      >
        <Search className="text-xl" />
      </button>
    </div>
  );
};

export default CourseSearchBar;
