"use client";

import { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
} from "lucide-react";

interface Props {
  documentId: string;
  content: string;
  onChange: (html: string) => void;
}

export default function RichTextEditor({
  documentId,
  content,
  onChange,
}: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2] } }),
      Underline,
    ],
    content,
    immediatelyRender: false,
    onUpdate: ({ editor: e }) => {
      onChange(e.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (editor.getHTML() !== content) {
      editor.commands.setContent(content, false);
    }
  }, [documentId, content, editor]);

  if (!editor) {
    return (
      <div className="mx-auto max-w-3xl bg-white p-10 text-sm text-gray-400">
        Loading editor...
      </div>
    );
  }

  const btn = (active: boolean) =>
    `px-2 py-1 rounded text-xs font-medium transition ${
      active
        ? "bg-blue-50 text-blue-700"
        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
    }`;

  return (
    <div className="flex flex-1 flex-col">
      <div className="border-b border-gray-200 bg-white px-4 py-1.5">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={btn(editor.isActive("bold"))}
            title="Bold"
          >
            <Bold className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={btn(editor.isActive("italic"))}
            title="Italic"
          >
            <Italic className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            className={btn(editor.isActive("underline"))}
            title="Underline"
          >
            <UnderlineIcon className="h-4 w-4" />
          </button>

          <span className="mx-1.5 h-4 w-px bg-gray-200" />

          <button
            type="button"
            onClick={() => editor.chain().focus().setParagraph().run()}
            className={btn(editor.isActive("paragraph"))}
          >
            Normal
          </button>

          <button
            type="button"
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 1 }).run()
            }
            className={btn(editor.isActive("heading", { level: 1 }))}
          >
            H1
          </button>

          <button
            type="button"
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
            className={btn(editor.isActive("heading", { level: 2 }))}
          >
            H2
          </button>

          <span className="mx-1.5 h-4 w-px bg-gray-200" />

          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={btn(editor.isActive("bulletList"))}
            title="Bulleted list"
          >
            <List className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={btn(editor.isActive("orderedList"))}
            title="Numbered list"
          >
            <ListOrdered className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-gray-100/80 p-4 sm:p-8">
        <div className="mx-auto max-w-3xl rounded-sm border border-gray-200 bg-white px-8 py-10 shadow-xs sm:px-12">
          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  );
}
