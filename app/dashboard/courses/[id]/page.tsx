"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  DragDropContext,
  Draggable,
  Droppable,
  type DropResult,
} from "@hello-pangea/dnd";
import CourseEditor from "./CourseEditor";
import CourseCreationComponents from "./CourseCreationComponents";
import {
  createCourseBlock,
  reorderCourseBlocks,
  type CourseBlock,
  type CourseComponentType,
  type CourseDraft,
} from "@/lib/courseDrafts";
import {
  deleteCourseDraft,
  getCourseDraft,
  saveCourseDraft,
} from "@/lib/idb";

const DEFAULT_TITLE = "Untitled course";

export default function CourseBuilderPage() {
  const params = useParams<{ id: string }>();
  const courseId = params?.id ?? "new-course";
  const [title, setTitle] = useState(DEFAULT_TITLE);
  const [description, setDescription] = useState("");
  const [blocks, setBlocks] = useState<CourseBlock[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const [saveStatus, setSaveStatus] = useState("Loading draft...");

  useEffect(() => {
    let cancelled = false;

    getCourseDraft(courseId)
      .then((draft) => {
        if (cancelled) return;
        if (draft) {
          setTitle(draft.title);
          setDescription(draft.description);
          setBlocks(draft.blocks);
        }
        setSaveStatus(draft ? "Draft restored" : "New local draft");
      })
      .catch(() => {
        if (!cancelled) {
          setSaveStatus("Local draft storage unavailable");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [courseId]);

  useEffect(() => {
    if (!isLoaded) return;

    const draft: CourseDraft = {
      courseId,
      title,
      description,
      blocks,
      updatedAt: new Date().toISOString(),
    };

    const timeout = window.setTimeout(() => {
      saveCourseDraft(draft)
        .then(() => setSaveStatus("Saved on this device"))
        .catch(() => setSaveStatus("Could not save draft on this device"));
    }, 500);

    return () => window.clearTimeout(timeout);
  }, [blocks, courseId, description, isLoaded, title]);

  const addBlock = useCallback((type: CourseComponentType, index?: number) => {
    const block = createCourseBlock(type);
    setBlocks((current) => {
      const next = [...current];
      const insertionIndex =
        typeof index === "number"
          ? Math.max(0, Math.min(index, next.length))
          : next.length;
      next.splice(insertionIndex, 0, block);
      return next;
    });
  }, []);

  const updateBlock = useCallback(
    (blockId: string, updates: Partial<CourseBlock>) => {
      setBlocks((current) =>
        current.map((block) =>
          block.id === blockId ? { ...block, ...updates } : block,
        ),
      );
    },
    [],
  );

  const removeBlock = useCallback((blockId: string) => {
    setBlocks((current) => current.filter((block) => block.id !== blockId));
  }, []);

  const moveBlock = useCallback((blockId: string, direction: -1 | 1) => {
    setBlocks((current) => {
      const sourceIndex = current.findIndex((block) => block.id === blockId);
      const destinationIndex = sourceIndex + direction;
      if (
        sourceIndex < 0 ||
        destinationIndex < 0 ||
        destinationIndex >= current.length
      ) {
        return current;
      }

      const next = [...current];
      [next[sourceIndex], next[destinationIndex]] = [
        next[destinationIndex],
        next[sourceIndex],
      ];
      return next;
    });
  }, []);

  const handleDragEnd = useCallback(
    (result: DropResult) => {
      const { source, destination, draggableId } = result;
      if (!destination) return;

      if (
        source.droppableId === "components" &&
        destination.droppableId === "content-area"
      ) {
        addBlock(draggableId as CourseComponentType, destination.index);
        return;
      }

      if (
        source.droppableId === "content-area" &&
        destination.droppableId === "content-area"
      ) {
        setBlocks((current) =>
          reorderCourseBlocks(current, source.index, destination.index),
        );
      }
    },
    [addBlock],
  );

  const resetDraft = async () => {
    if (!window.confirm("Clear this course draft on this device?")) return;

    try {
      await deleteCourseDraft(courseId);
      setTitle(DEFAULT_TITLE);
      setDescription("");
      setBlocks([]);
      setSaveStatus("Draft cleared");
    } catch {
      setSaveStatus("Could not clear the saved draft");
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex min-h-64 items-center justify-center text-gray-600" role="status">
        Loading course draft...
      </div>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl p-4 md:p-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500">Course builder</p>
          <h1 className="text-2xl font-bold text-gray-900">
            {isPreview ? "Course preview" : "Build your course"}
          </h1>
          <p className="mt-1 text-xs text-gray-500" role="status" aria-live="polite">
            {saveStatus}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setIsPreview((current) => !current)}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-600"
          >
            {isPreview ? "Back to editor" : "Preview"}
          </button>
          {!isPreview && (
            <button
              type="button"
              onClick={resetDraft}
              className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              Clear draft
            </button>
          )}
        </div>
      </header>

      <DragDropContext onDragEnd={handleDragEnd}>
      <div className={isPreview ? "mx-auto max-w-4xl" : "grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]"}>
        <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm md:p-6">
          {!isPreview ? (
            <div className="mb-6 space-y-3">
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-gray-700">
                  Course title
                </span>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={160}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-lg font-semibold focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-100"
                  placeholder="Enter a course title"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-gray-700">
                  Description
                </span>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={2}
                  maxLength={1000}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-100"
                  placeholder="What will learners learn?"
                />
              </label>
            </div>
          ) : (
            <div className="mb-6 border-b border-gray-200 pb-5">
              <h2 className="text-3xl font-bold text-gray-900">{title}</h2>
              {description && <p className="mt-2 text-gray-600">{description}</p>}
            </div>
          )}

          <Droppable droppableId="content-area">
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  data-block-order={blocks.map((block) => block.type).join(",")}
                  {...provided.droppableProps}
                  className={`min-h-72 space-y-4 rounded-lg border-2 border-dashed p-3 transition-colors md:p-4 ${
                    snapshot.isDraggingOver
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 bg-gray-50"
                  }`}
                >
                  {blocks.length === 0 && (
                    <div className="flex min-h-56 flex-col items-center justify-center text-center">
                      <p className="font-medium text-gray-700">
                        Your course is empty
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        Add a component from the panel or use its Add button.
                      </p>
                    </div>
                  )}

                  {blocks.map((block, index) => (
                    <Draggable
                      key={block.id}
                      draggableId={block.id}
                      index={index}
                      isDragDisabled={isPreview}
                    >
                      {(draggable, dragSnapshot) => (
                        <article
                          data-block-type={block.type}
                          ref={draggable.innerRef}
                          {...draggable.draggableProps}
                          className={`rounded-lg border bg-white p-4 shadow-sm ${
                            dragSnapshot.isDragging
                              ? "border-green-500 shadow-lg"
                              : "border-gray-200"
                          }`}
                        >
                          <div className="mb-3 flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-2">
                              {!isPreview && (
                                <button
                                  type="button"
                                  {...draggable.dragHandleProps}
                                  aria-label={`Reorder ${block.title}`}
                                  className="cursor-grab rounded px-2 py-1 text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-green-600"
                                >
                                  <span aria-hidden="true">⠿</span>
                                </button>
                              )}
                              <span className="truncate text-xs font-semibold uppercase tracking-wide text-green-800">
                                {block.type}
                              </span>
                            </div>
                            {!isPreview && (
                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  onClick={(event) => {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    setBlocks((current) => {
                                      const sourceIndex = current.findIndex((candidate) => candidate.id === block.id);
                                      if (sourceIndex <= 0) return current;
                                      const next = [...current];
                                      const [moved] = next.splice(sourceIndex, 1);
                                      next.splice(sourceIndex - 1, 0, moved);
                                      return next;
                                    });
                                  }}
                                  disabled={index === 0}
                                  aria-label={`Move ${block.title} up`}
                                  className="rounded px-2 py-1 text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-30"
                                >
                                  ↑
                                </button>
                                <button
                                  type="button"
                                  onClick={(event) => {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    setBlocks((current) => {
                                      const sourceIndex = current.findIndex((candidate) => candidate.id === block.id);
                                      if (sourceIndex < 0 || sourceIndex >= current.length - 1) return current;
                                      const next = [...current];
                                      const [moved] = next.splice(sourceIndex, 1);
                                      next.splice(sourceIndex + 1, 0, moved);
                                      return next;
                                    });
                                  }}
                                  disabled={index === blocks.length - 1}
                                  aria-label={`Move ${block.title} down`}
                                  className="rounded px-2 py-1 text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-30"
                                >
                                  ↓
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeBlock(block.id)}
                                  className="rounded px-2 py-1 text-sm text-red-700 hover:bg-red-50"
                                  aria-label={`Remove ${block.title}`}
                                >
                                  Remove
                                </button>
                              </div>
                            )}
                          </div>

                          {!isPreview && (
                            <label className="mb-3 block">
                              <span className="mb-1 block text-xs font-medium text-gray-600">
                                Block title
                              </span>
                              <input
                                value={block.title}
                                onChange={(event) =>
                                  updateBlock(block.id, { title: event.target.value })
                                }
                                className="w-full rounded border border-gray-300 px-3 py-2 font-medium focus:border-green-600 focus:outline-none"
                              />
                            </label>
                          )}

                          {block.type === "Text" ? (
                            <CourseEditor
                              value={block.content}
                              onChange={(content) => updateBlock(block.id, { content })}
                              readOnly={isPreview}
                            />
                          ) : block.type === "Assessment" ? (
                            <div className="space-y-3">
                              <label className="block">
                                <span className="mb-1 block text-sm font-medium text-gray-700">
                                  Question
                                </span>
                                <textarea
                                  value={block.question}
                                  onChange={(event) =>
                                    updateBlock(block.id, { question: event.target.value })
                                  }
                                  readOnly={isPreview}
                                  rows={2}
                                  className="w-full rounded border border-gray-300 px-3 py-2"
                                  placeholder="Enter the assessment question"
                                />
                              </label>
                              <label className="block">
                                <span className="mb-1 block text-sm font-medium text-gray-700">
                                  Answer options (one per line)
                                </span>
                                <textarea
                                  value={block.options}
                                  onChange={(event) =>
                                    updateBlock(block.id, { options: event.target.value })
                                  }
                                  readOnly={isPreview}
                                  rows={4}
                                  className="w-full rounded border border-gray-300 px-3 py-2"
                                  placeholder={"Option A\nOption B\nOption C"}
                                />
                              </label>
                            </div>
                          ) : block.type === "Chapter" ? (
                            <textarea
                              value={block.content}
                              onChange={(event) =>
                                updateBlock(block.id, { content: event.target.value })
                              }
                              readOnly={isPreview}
                              rows={3}
                              className="w-full rounded border border-gray-300 px-3 py-2"
                              placeholder="Add a chapter introduction or notes"
                            />
                          ) : (
                            <div className="space-y-3">
                              <label className="block">
                                <span className="mb-1 block text-sm font-medium text-gray-700">
                                  {block.type} URL
                                </span>
                                <input
                                  type="url"
                                  value={block.url}
                                  onChange={(event) =>
                                    updateBlock(block.id, { url: event.target.value })
                                  }
                                  readOnly={isPreview}
                                  className="w-full rounded border border-gray-300 px-3 py-2"
                                  placeholder="https://"
                                />
                              </label>
                              {(block.type === "Image" ||
                                block.type === "Video" ||
                                block.type === "3D Model") && (
                                <label className="block">
                                  <span className="mb-1 block text-sm font-medium text-gray-700">
                                    Caption
                                  </span>
                                  <input
                                    value={block.caption}
                                    onChange={(event) =>
                                      updateBlock(block.id, { caption: event.target.value })
                                    }
                                    readOnly={isPreview}
                                    className="w-full rounded border border-gray-300 px-3 py-2"
                                    placeholder="Optional caption"
                                  />
                                </label>
                              )}
                            </div>
                          )}

                          {isPreview && block.caption && (
                            <p className="mt-2 text-sm text-gray-600">{block.caption}</p>
                          )}
                          {isPreview && block.url && (
                            <a
                              href={block.url}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-2 inline-block break-all text-sm text-blue-700 underline"
                            >
                              {block.url}
                            </a>
                          )}
                        </article>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
        </section>

        {!isPreview && (
          <CourseCreationComponents onAdd={(type) => addBlock(type)} />
        )}
      </div>
      </DragDropContext>

      <p className="mt-4 text-xs text-gray-500">
        Drafts are stored locally in this browser. Server publishing and cross-device syncing are not connected yet.
      </p>
    </main>
  );
}
