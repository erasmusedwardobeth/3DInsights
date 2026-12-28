"use client";

import { useMemo, useState } from "react";
import CourseFilters from "@/app/courses/components/CourseFilters";
import CourseSearchBar from "@/app/courses/components/CourseSearchBar";
import CourseList from "@/app/courses/components/CourseList";
import { courses } from "@/app/data/db";
import Link from "next/link";
import { ArrowRight, Box, Filter, SlidersHorizontal } from "lucide-react";
import RelatedSpatialModels from "@/app/courses/components/RelatedSpatialModels";

type ActiveFilters = {
  [key: string]: string[];
  level: string[];
  category: string[];
  tags: string[];
};

const emptyFilters: ActiveFilters = { level: [], category: [], tags: [] };

export default function Page() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<ActiveFilters>(emptyFilters);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const filteredCourses = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return courses.filter((course) => {
      const matchesLevel = filters.level.length === 0 || filters.level.includes(course.level);
      const matchesCategory = filters.category.length === 0 || filters.category.includes(course.categoryId);
      const matchesTags = filters.tags.length === 0 || filters.tags.some((tag) => course.tags.includes(tag));
      const matchesSearch = !term || [course.name, course.description, ...course.tags]
        .some((value) => value.toLocaleLowerCase().includes(term));
      return matchesLevel && matchesCategory && matchesTags && matchesSearch;
    });
  }, [filters, query]);

  const updateFilters = (nextFilters: { [key: string]: string[] }) => {
    setFilters({
      level: nextFilters.level ?? [],
      category: nextFilters.category ?? [],
      tags: nextFilters.tags ?? [],
    });
  };

  const clearAll = () => {
    setQuery("");
    setFilters(emptyFilters);
  };

  const hasActiveFilters = Boolean(
    query.trim() || filters.level.length || filters.category.length || filters.tags.length,
  );

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-7 sm:px-6 lg:flex-row lg:gap-7 lg:px-8 lg:py-10">
      <aside className="hidden w-full shrink-0 lg:block lg:w-[260px]" aria-label="Course filters">
        <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-4">
            <SlidersHorizontal size={17} className="text-teal-700" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900">Refine courses</h2>
          </div>
          <CourseFilters onFilter={updateFilters} />
        </div>
      </aside>

      <section className="min-w-0 flex-1" aria-labelledby="courses-title">
        <div className="mb-5 flex flex-col gap-4">
          <div>
            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[.16em] text-teal-700">Structured learning</p>
            <h1 id="courses-title" className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Courses</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">Build understanding through guided lessons, practical explanations and visual learning material.</p>
          </div>

          <Link href="/models" className="courses-spatial-bridge"><span><Box size={19} /></span><div><strong>Learn visually with 3D models</strong><p>Explore real structures in the interactive spatial viewer, then return to guided courses.</p></div><ArrowRight size={17} /></Link>

          <RelatedSpatialModels />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1"><CourseSearchBar onSearch={setQuery} /></div>
            <button
              type="button"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-teal-300 hover:text-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 lg:hidden"
              onClick={() => setShowMobileFilters((value) => !value)}
              aria-expanded={showMobileFilters}
              aria-controls="mobile-course-filters"
            >
              <Filter size={16} aria-hidden="true" />
              {showMobileFilters ? "Hide filters" : "Filters"}
              {(filters.level.length + filters.category.length + filters.tags.length) > 0 && (
                <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-800">
                  {filters.level.length + filters.category.length + filters.tags.length}
                </span>
              )}
            </button>
          </div>

          {showMobileFilters && (
            <div id="mobile-course-filters" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:hidden">
              <CourseFilters onFilter={updateFilters} />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <p className="text-sm text-slate-500" aria-live="polite">
              <span className="font-bold text-slate-900">{filteredCourses.length}</span>
              {" "}{filteredCourses.length === 1 ? "course" : "courses"} found
            </p>
            {hasActiveFilters && (
              <button type="button" onClick={clearAll} className="text-xs font-semibold text-teal-700 underline underline-offset-4 hover:text-teal-900">
                Clear search and filters
              </button>
            )}
          </div>
        </div>

        {filteredCourses.length > 0 ? (
          <CourseList courses={filteredCourses} />
        ) : (
          <div className="grid min-h-64 place-items-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
            <div>
              <SlidersHorizontal size={26} className="mx-auto text-slate-300" aria-hidden="true" />
              <h2 className="mt-3 text-base font-bold text-slate-800">No courses match these criteria</h2>
              <p className="mt-1 text-sm text-slate-500">Try a different search or remove one or more filters.</p>
              <button type="button" onClick={clearAll} className="mt-4 rounded-full bg-teal-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-teal-800">Reset results</button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
