"use client";

import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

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
  const editor = useEditor({
    extensions: [StarterKit],
    content: value || "<p></p>",
    editable: !readOnly,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "min-h-40 p-4 focus:outline-none [&_p]:mb-3 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6",
        "aria-label": "Course text content",
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      onChange(currentEditor.isEmpty ? "" : currentEditor.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;

    const currentContent = editor.getHTML();
    if (!value && editor.isEmpty) return;
    if (currentContent !== value) {
      editor.commands.setContent(value || "<p></p>", { emitUpdate: false });
    }
  }, [editor, value]);

  useEffect(() => {
    editor?.setEditable(!readOnly);
  }, [editor, readOnly]);

  if (!editor) {
    return (
      <div className="min-h-40 p-4 text-sm text-gray-500" role="status">
        Loading text editor...
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      {!readOnly && (
        <div
          className="flex flex-wrap gap-1 border-b border-gray-200 bg-gray-50 p-2"
          role="toolbar"
          aria-label="Text formatting"
        >
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            aria-label="Bold"
            aria-pressed={editor.isActive("bold")}
            className="rounded px-3 py-1.5 text-sm font-bold hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-green-600"
          >
            B
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            aria-label="Italic"
            aria-pressed={editor.isActive("italic")}
            className="rounded px-3 py-1.5 text-sm italic hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-green-600"
          >
            I
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            aria-label="Heading"
            aria-pressed={editor.isActive("heading", { level: 2 })}
            className="rounded px-3 py-1.5 text-sm font-semibold hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-green-600"
          >
            H2
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            aria-label="Bulleted list"
            aria-pressed={editor.isActive("bulletList")}
            className="rounded px-3 py-1.5 text-sm hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-green-600"
          >
            • List
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            aria-label="Numbered list"
            aria-pressed={editor.isActive("orderedList")}
            className="rounded px-3 py-1.5 text-sm hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-green-600"
          >
            1. List
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            className="rounded px-3 py-1.5 text-sm hover:bg-gray-200 disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-green-600"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            className="rounded px-3 py-1.5 text-sm hover:bg-gray-200 disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-green-600"
          >
            Redo
          </button>
        </div>
      )}
      <EditorContent editor={editor} />
    </div>
  );
}
