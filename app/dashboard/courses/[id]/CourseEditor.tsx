"use client";

import dynamic from "next/dynamic";
import React, { useState } from "react";
import "react-quill-new/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => (
    <div className="min-h-[50vh] p-4 text-gray-500">
      Loading editor...
    </div>
  ),
});

const CourseEditor: React.FC = () => {
  const [content, setContent] = useState("");

  const handleContentChange = (value: string) => {
    setContent(value);
  };

  return (
    <div className="flex-grow min-h-[50vh] p-4 border border-dashed border-gray-300 rounded-lg">
      <ReactQuill
        value={content}
        onChange={handleContentChange}
        placeholder="Compose your course content here..."
        className="min-h-[50vh] border-none"
      />
    </div>
  );
};

export default CourseEditor;
