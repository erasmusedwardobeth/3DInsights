"use client"; // Add this line at the top

import React, { useState, useCallback } from "react";
import CourseFilters from "@/app/courses/components/CourseFilters";
import CourseSearchBar from "@/app/courses/components/CourseSearchBar";
import CourseList from "@/app/courses/components/CourseList";
import { courses } from "@/app/data/db";
import { Filter } from "lucide-react";

export default function Page() {
  const [filteredCourses, setFilteredCourses] = useState(courses);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Filter courses based on selected filters
  const filterCourses = (filters: { [key: string]: string[] }) => {
    const filtered = courses.filter(
      (course) =>
        // Filter by level
        (!filters.level.length || filters.level.includes(course.level)) &&
        // Filter by category (using categoryId)
        (!filters.category.length ||
          filters.category.includes(course.categoryId)) &&
        // Filter by tags
        (!filters.tags.length ||
          filters.tags.some((tag) => course.tags.includes(tag)))
    );
    setFilteredCourses(filtered);
  };

  // Search courses based on query
  const searchCourses = (query: string) => {
    if (!query) {
      setFilteredCourses(courses); // Show all courses if query is empty
      return;
    }

    const lowercasedQuery = query.toLowerCase();
    const searched = courses.filter(
      (course) =>
        cou¶»§q«^