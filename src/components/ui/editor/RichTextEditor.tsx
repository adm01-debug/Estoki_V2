import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from "@tiptap/extensions";
import { Toggle } from "@/components/ui/toggle";
import { Bold, Italic, List, ListOrdered, Quote } from "lucide-react";
import { useId } from "react";
import { useTranslation } from "react-i18next";

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
  /** Nome acessível da área editável; o placeholder é só dica visual. */
  label: string;
}

export function RichTextEditor({ content, onChange, placeholder, label }: RichTextEditorProps) {
  const { t } = useTranslation();
  const areaId = useId();
  const editor = useEditor({
    extensions: [StarterKit, Placeholder.configure({ placeholder: placeholder ?? "" })],
    content,
    editorProps: {
      attributes: { id: areaId, "aria-label": label },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  if (!editor) return null;

  return (
    <div className="overflow-hidden rounded-md border bg-background">
      <div
        role="toolbar"
        aria-label={t("editor.formatting")}
        aria-controls={areaId}
        className="flex flex-wrap gap-1 border-b bg-muted/50 p-1"
      >
        <Toggle
          size="sm"
          aria-label={t("editor.bold")}
          pressed={editor.isActive("bold")}
          onPressedChange={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold aria-hidden="true" className="h-4 w-4" />
        </Toggle>
        <Toggle
          size="sm"
          aria-label={t("editor.italic")}
          pressed={editor.isActive("italic")}
          onPressedChange={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic aria-hidden="true" className="h-4 w-4" />
        </Toggle>
        <Toggle
          size="sm"
          aria-label={t("editor.bulletList")}
          pressed={editor.isActive("bulletList")}
          onPressedChange={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List aria-hidden="true" className="h-4 w-4" />
        </Toggle>
        <Toggle
          size="sm"
          aria-label={t("editor.orderedList")}
          pressed={editor.isActive("orderedList")}
          onPressedChange={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered aria-hidden="true" className="h-4 w-4" />
        </Toggle>
        <Toggle
          size="sm"
          aria-label={t("editor.blockquote")}
          pressed={editor.isActive("blockquote")}
          onPressedChange={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote aria-hidden="true" className="h-4 w-4" />
        </Toggle>
      </div>
      <EditorContent
        editor={editor}
        className="prose prose-sm dark:prose-invert min-h-[150px] max-w-none rounded-md p-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden"
      />
    </div>
  );
}
