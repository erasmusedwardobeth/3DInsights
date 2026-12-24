export const COURSE_COMPONENT_TYPES = [
  "Text",
  "Image",
  "Audio",
  "Video",
  "3D Model",
  "Files",
  "Links",
  "Assessment",
  "Chapter",
] as const;

export type CourseComponentType = (typeof COURSE_COMPONENT_TYPES)[number];

export interface CourseBlock {
  id: string;
  type: CourseComponentType;
  title: string;
  content: string;
  url: string;
  caption: string;
  question: string;
  options: string;
}

export interface CourseDraft {
  courseId: string;
  title: string;
  description: string;
  blocks: CourseBlock[];
  updatedAt: string;
}

export function createCourseBlock(type: CourseComponentType): CourseBlock {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `block-${Date.now()}-${Math.random().toString(36).slice(2)}`;

  return {
    id,
    type,
    title: type === "Text" ? "Text block" : type,
    content: "",
    url: "",
    caption: "",
    question: "",
    options: "",
  };
}

export function reorderCourseBlocks<T>(
  blocks: T[],
  sourceIndex: number,
  destinationIndex: number,
): T[] {
  if (
    sourceIndex < 0 ||
    destinationIndex < 0 ||
    sourceIndex >= blocks.length ||
    destinationIndex >= blocks.length ||
    sourceIndex === destinationIndex
  ) {
    return blocks;
  }

  const next = [...blocks];
  const [moved] = next.splice(sourceIndex, 1);
  next.splice(destinationIndex, 0, moved);
  return next;
}
