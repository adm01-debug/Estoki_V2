import React, { useId, useState } from "react";
import { sanitizeHTML } from "@/lib/sanitize";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, Edit } from "lucide-react";
import { useTranslation } from "react-i18next";

interface MarkdownEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  /** Nome acessível do campo no formulário que embute o editor. */
  label: string;
  id?: string;
}

export const parseMarkdown = (md: string): string => {
  const raw = md
    .replace(/^### (.*$)/gm, "<h3>$1</h3>")
    .replace(/^## (.*$)/gm, "<h2>$1</h2>")
    .replace(/^# (.*$)/gm, "<h1>$1</h1>")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`(.*?)`/g, "<code>$1</code>")
    .replace(/\n/g, "<br/>");

  return sanitizeHTML(raw);
};

export function MarkdownEditor({ value = "", onChange, label, id }: MarkdownEditorProps) {
  const { t } = useTranslation();
  const gerado = useId();
  const campoId = id ?? `markdown-${gerado}`;
  const [content, setContent] = useState(value);

  const handleChange = (v: string) => {
    setContent(v);
    onChange?.(v);
  };

  const sanitizedHtml = parseMarkdown(content);

  return (
    <Tabs defaultValue="edit" className="w-full">
      <label htmlFor={campoId} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <TabsList aria-label={t("editor.modes")}>
        <TabsTrigger value="edit">
          <Edit aria-hidden="true" className="mr-1 h-4 w-4" />
          {t("editor.edit")}
        </TabsTrigger>
        <TabsTrigger value="preview">
          <Eye aria-hidden="true" className="mr-1 h-4 w-4" />
          {t("editor.preview")}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="edit">
        <Textarea
          id={campoId}
          aria-label={label}
          value={content}
          onChange={(e) => handleChange(e.target.value)}
          className="min-h-[200px] font-mono"
        />
      </TabsContent>
      <TabsContent value="preview">
        <div
          aria-label={t("editor.preview")}
          className="prose min-h-[200px] max-w-none rounded-md border p-4"
          dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
        />
      </TabsContent>
    </Tabs>
  );
}
