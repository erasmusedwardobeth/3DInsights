"use client";

import React from "react";
import { Droppable, Draggable } from "@hello-pangea/dnd";
import {
  Image as ImageIcon,
  Headphones,
  Video,
  Book as TextIcon,
  Link as LinkIcon,
  FileQuestion,
  CircleHelp,
  BookOpenText,
  Box,
} from "lucide-react";
import type { CourseComponentType } from "@/lib/courseDrafts";

const components: { name: CourseComponentType; icon: React.ReactNode }[] = [
  { name: "Image", icon: <ImageIcon size={20} /> },
  { name: "Audio", icon: <Headphones size={20} /> },
  { name: "Video", icon: <Video size={20} /> },
  { name: "3D Model", icon: <Box size={20} /> },
  { name: "Files", icon: <FileQuestion size={20} /> },
  { name: "Text", icon: <TextIcon size={20} /> },
  { name: "Links", icon: <LinkIcon size={20} /> },
  { name: "Assessment", icon: <CircleHelp size={20} /> },
  { name: "Chapter", icon: <BookOpenText size={20} /> },
];

interface CourseCreationComponentsProps {
  onAdd: (type: CourseComponentType) => void;
}

export default function CourseCreationComponents({
  onAdd,
}: CourseCreationComponentsProps) {
  return (
    <aside className="w-full shrink-0 rounded-lg bg-green-50 p-4 lg:sticky lg:top-6 lg:w-64 lg:self-start">
      <h2 className="mb-2 text-lg font-semibold">Course components</h2>
      <p className="mb-4 text-sm text-gray-600">
        Drag a block into the course or use Add for keyboard access.
      </p>
      <Droppable droppableId="components" isDropDisabled>
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="grid grid-cols-2 gap-2 lg:grid-cols-1"
          >
            {components.map((component, index) => (
              <Draggable
                key={component.name}
                draggableId={component.name}
                index={index}
              >
                {(draggable) => (
                  <div
                    ref={draggable.innerRef}
                    {...draggable.draggableProps}
                    className="flex min-w-0 items-center gap-2 rounded-lg border border-gray-200 bg-white p-3 shadow-sm"
                  >
                    <span
                      {...draggable.dragHandleProps}
                      aria-label={`Drag ${component.name}`}
                      className="flex min-w-0 flex-1 cursor-grab items-center gap-2 text-sm text-gray-800 active:cursor-grabbing"
                    >
                      {component.icon}
                      <span>{component.name}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onAdd(component.name)}
                      className="rounded px-2 py-1 text-xs font-medium text-green-800 hover:bg-green-100 focus:outline-none focus:ring-2 focus:ring-green-600"
                      aria-label={`Add ${component.name} block`}
                    >
                      Add
                    </button>
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </aside>
  );
}
