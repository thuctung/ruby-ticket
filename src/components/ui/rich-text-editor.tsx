"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, List, ListOrdered, Redo2, Undo2 } from "lucide-react";
import { RICH_CLS } from "@/lib/description";

type Props = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
};

export default function RichTextEditor({ value, onChange }: Props) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    immediatelyRender: false, // tránh lỗi hydration trong Next.js
    shouldRerenderOnTransaction: true, // để nút toolbar cập nhật trạng thái active
    editorProps: {
      attributes: {
        class: `min-h-[160px] max-h-[260px] overflow-y-auto px-3 py-2 text-sm leading-relaxed text-slate-800 outline-none ${RICH_CLS}`,
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  if (!editor) return <div className="h-[220px] animate-pulse rounded-md bg-slate-100" />;

  const btn = (active: boolean, disabled = false) =>
    `grid size-8 place-items-center rounded-md text-slate-600 transition hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40 ${
      active ? "bg-rose-100 text-rose-700" : ""
    }`;

  return (
    <div className="overflow-hidden rounded-md border border-slate-300 bg-white focus-within:border-rose-700 focus-within:ring-2 focus-within:ring-rose-700/20">
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 p-1.5">
        <button
          type="button"
          title="In đậm"
          className={btn(editor.isActive("bold"))}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold size={16} />
        </button>
        <button
          type="button"
          title="In nghiêng"
          className={btn(editor.isActive("italic"))}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic size={16} />
        </button>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <button
          type="button"
          title="Danh sách gạch đầu dòng"
          className={btn(editor.isActive("bulletList"))}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List size={16} />
        </button>
        <button
          type="button"
          title="Danh sách số"
          className={btn(editor.isActive("orderedList"))}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered size={16} />
        </button>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <button
          type="button"
          title="Hoàn tác"
          className={btn(false)}
          disabled={!editor.can().undo()}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 size={16} />
        </button>
        <button
          type="button"
          title="Làm lại"
          className={btn(false)}
          disabled={!editor.can().redo()}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 size={16} />
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
