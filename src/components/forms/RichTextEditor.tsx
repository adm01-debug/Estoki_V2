import React, { useId } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Button } from "@/components/ui/button";
import { Bold, Italic, List, ListOrdered } from "lucide-react";
import { useTranslation } from "react-i18next";

interface RichTextEditorProps {
  value?: string;
  onChange?: (html: string) => void;
  placeholder?: string;
  /** Nome acessível da área editável no formulário que embute o editor. */
  ariaLabel: string;
}

export function RichTextEditor({ value = "", onChange, ariaLabel }: RichTextEditorProps) {
  const { t } = useTranslation();
  const areaId = useId();
  const editor = useEditor({
    // Tiptap 3 não re-renderiza a cada transação por padrão; a barra usa
    // editor.isActive() e precisa refletir a formatação atual do cursor.
    shouldRerenderOnTransaction: true,
    extensions: [StarterKit],
    content: value,
    editorProps: {
      attributes: { id: areaId, "aria-label": ariaLabel },
    },
    onUpdate: ({ editor }) => onChange?.(editor.getHTML()),
  });
  if (!editor) return null;
  return (
    <div className="rounded-md border">
      <div
        role="toolbar"
        aria-label={t("editor.formatting")}
        aria-controls={areaId}
        className="flex gap-1 border-b p-2"
      >
        <Button
          aria-label={t("editor.bold")}
          aria-pressed={editor.isActive("bold")}
          size="icon"
          variant={editor.isActive("bold") ? "default" : "ghost"}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          aria-label={t("editor.italic")}
          aria-pressed={editor.isActive("italic")}
          size="icon"
          variant={editor.isActive("italic") ? "default" : "ghost"}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button
          aria-label={t("editor.bulletList")}
          aria-pressed={editor.isActive("bulletList")}
          size="icon"
          variant={editor.isActive("bulletList") ? "default" : "ghost"}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          aria-label={t("editor.orderedList")}
          aria-pressed={editor.isActive("orderedList")}
          size="icon"
          variant={editor.isActive("orderedList") ? "default" : "ghost"}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
      </div>
      <EditorContent
        editor={editor}
        className="prose min-h-[150px] max-w-none p-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden"
      />
    </div>
  );
}
