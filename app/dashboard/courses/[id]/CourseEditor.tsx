"use client";

import dynamic from "next/dynamic";
import React from "react";
import "react-quill-new/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => (
    <div className="min-h-40 p-4 text-gray-500" role="status">
      Loading text editor...
    </div>
  ),
});

interface CourseEditorProps {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
}

export default function CourseEditor({
  value,
  onChange,
  readOnly = false,
}: CourseEditorProps) {
  return (
    <div className="min-h-40 rounded-lg border border-gray-200 bg-white">
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        placeholder="Write course content here..."
        className="min-h-40"
      />
    </div>
  );
}
