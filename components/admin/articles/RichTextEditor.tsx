"use client";

import * as React from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import { marked } from "marked";
import StarterKit from "@tiptap/starter-kit";
import LinkExtension from "@tiptap/extension-link";
import ImageExtension from "@tiptap/extension-image";
import {
  Table,
  TableCell,
  TableHeader,
  TableRow,
} from "@tiptap/extension-table";
import {
  Bold,
  Code,
  FileCode2,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Table as TableIcon,
  Undo2,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { uploadProjectImage } from "@/components/admin/projects/useImageUpload";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

const HTML_BLOCK_RE =
  /<\/?(?:p|div|h[1-6]|ul|ol|li|blockquote|pre|table|thead|tbody|tr|td|th|br|hr|strong|em|code|a|img)\b[^>]*>/i;
const MARKDOWN_RE =
  /(^|\n)\s{0,3}(#{1,6}\s|[-*+]\s|\d+[.)]\s|>\s|```|\|)|\*\*[^*\n]+\*\*|__[^_\n]+__|\[[^\]\n]+\]\([^)\n]+\)/;

// Ubah teks paste yang berisi markdown/HTML menjadi HTML yang bisa
// dipahami schema editor. Return null bila bukan markup.
// Markdown dicek DULU: dokumen markdown lazim memuat cuplikan HTML
// di dalam code fence (mis. contoh <div>), sehingga HTML_BLOCK_RE bisa
// ikut match padahal kontennya markdown.
function pastedTextToHtml(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  if (MARKDOWN_RE.test(trimmed)) {
    const html = marked.parse(trimmed, { async: false }) as string;
    // Heading levels editor hanya 2-4; turunkan h1 -> h2.
    return html
      .replace(/<h1>/g, "<h2>")
      .replace(/<\/h1>/g, "</h2>")
      .trim();
  }

  if (HTML_BLOCK_RE.test(trimmed)) {
    const body = new DOMParser().parseFromString(trimmed, "text/html").body;
    return body.innerHTML.trim() || null;
  }

  return null;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder,
}: RichTextEditorProps) {
  const [htmlMode, setHtmlMode] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  // view.pasteHTML() menjalankan doPaste() yang memanggil handlePaste
  // lagi dengan event clipboard yang sama — tanpa guard ini terjadi
  // rekursi tak hingga (stack overflow) dan paste batal total.
  const pasteGuard = React.useRef(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer",
        },
      }),
      ImageExtension.configure({
        HTMLAttributes: {
          class: "rounded-lg max-w-full h-auto",
        },
      }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: value,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "article-content min-h-[280px] p-4 focus:outline-none max-w-none",
      },
      handlePaste: (view, event) => {
        if (pasteGuard.current) return false;
        const text = event.clipboardData?.getData("text/plain") ?? "";
        const html = pastedTextToHtml(text);
        if (!html) return false;
        pasteGuard.current = true;
        try {
          view.pasteHTML(html, event);
        } finally {
          pasteGuard.current = false;
        }
        return true;
      },
    },
    onUpdate: ({ editor: instance }) => {
      onChange(instance.getHTML());
    },
  });

  // Sinkronkan bila value berubah dari luar (mis. switch tab atau reset)
  React.useEffect(() => {
    if (!editor || htmlMode) return;
    if (editor.getHTML() !== value) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [editor, value, htmlMode]);

  function handleSetLink() {
    if (!editor) return;
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Masukkan URL tautan:", prev ?? "https://");
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  }

  async function handleImageFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !editor) return;

    setUploadError(null);
    setUploading(true);
    try {
      const url = await uploadProjectImage(file);
      editor.chain().focus().setImage({ src: url, alt: file.name }).run();
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Gagal mengunggah gambar."
      );
    } finally {
      setUploading(false);
    }
  }

  function toggleHtmlMode() {
    if (htmlMode && editor) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
    setHtmlMode((prev) => !prev);
  }

  return (
    <div className="overflow-hidden rounded-lg border bg-background">
      <div className="flex flex-wrap items-center gap-1 border-b bg-muted/40 p-1.5">
        {!htmlMode && editor && (
          <>
            <ToolbarButton
              active={editor.isActive("heading", { level: 2 })}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 2 }).run()
              }
              title="Heading 2"
            >
              <Heading2 className="size-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("heading", { level: 3 })}
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 3 }).run()
              }
              title="Heading 3"
            >
              <Heading3 className="size-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("bold")}
              onClick={() => editor.chain().focus().toggleBold().run()}
              title="Bold"
            >
              <Bold className="size-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("italic")}
              onClick={() => editor.chain().focus().toggleItalic().run()}
              title="Italic"
            >
              <Italic className="size-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("strike")}
              onClick={() => editor.chain().focus().toggleStrike().run()}
              title="Strikethrough"
            >
              <Strikethrough className="size-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("code")}
              onClick={() => editor.chain().focus().toggleCode().run()}
              title="Inline Code"
            >
              <Code className="size-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("bulletList")}
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              title="Bullet List"
            >
              <List className="size-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("orderedList")}
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              title="Ordered List"
            >
              <ListOrdered className="size-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("blockquote")}
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              title="Quote"
            >
              <Quote className="size-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("codeBlock")}
              onClick={() => editor.chain().focus().toggleCodeBlock().run()}
              title="Code Block"
            >
              <FileCode2 className="size-4" />
            </ToolbarButton>
            <ToolbarButton
              active={false}
              onClick={() =>
                editor
                  .chain()
                  .focus()
                  .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
                  .run()
              }
              title="Sisipkan Tabel"
            >
              <TableIcon className="size-4" />
            </ToolbarButton>
            <ToolbarButton
              active={editor.isActive("link")}
              onClick={handleSetLink}
              title="Link"
            >
              <Link2 className="size-4" />
            </ToolbarButton>
            <ToolbarButton
              active={false}
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              title="Sisipkan Gambar"
            >
              {uploading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <ImagePlus className="size-4" />
              )}
            </ToolbarButton>
            <ToolbarButton
              active={false}
              disabled={!editor.can().undo()}
              onClick={() => editor.chain().focus().undo().run()}
              title="Undo"
            >
              <Undo2 className="size-4" />
            </ToolbarButton>
            <ToolbarButton
              active={false}
              disabled={!editor.can().redo()}
              onClick={() => editor.chain().focus().redo().run()}
              title="Redo"
            >
              <Redo2 className="size-4" />
            </ToolbarButton>
          </>
        )}

        <Button
          type="button"
          variant={htmlMode ? "secondary" : "ghost"}
          size="xs"
          onClick={toggleHtmlMode}
          className="ml-auto font-mono text-[11px]"
        >
          {htmlMode ? "Visual" : "HTML"}
        </Button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={handleImageFile}
        />
      </div>

      {uploadError && (
        <div className="border-b bg-destructive/10 px-3 py-1.5 text-xs text-destructive">
          {uploadError}
        </div>
      )}

      {htmlMode ? (
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? "<p>Tulis konten HTML artikel...</p>"}
          rows={14}
          className="rounded-none border-0 font-mono text-xs focus-visible:ring-0"
        />
      ) : (
        <EditorContent editor={editor} />
      )}
    </div>
  );
}

function ToolbarButton({
  active,
  disabled,
  onClick,
  title,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      variant={active ? "secondary" : "ghost"}
      size="icon-xs"
      disabled={disabled}
      onClick={onClick}
      title={title}
      aria-label={title}
    >
      {children}
    </Button>
  );
}
