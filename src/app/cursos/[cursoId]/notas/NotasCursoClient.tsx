"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TaskList } from "@tiptap/extension-task-list";
import { TaskItem } from "@tiptap/extension-task-item";
import {
  Bold,
  Check,
  Italic,
  List,
  ListOrdered,
  ListTodo,
  Loader2,
  Save,
} from "lucide-react";
import { guardarNotasCursoAction } from "@/app/actions";

type SaveState = "idle" | "dirty" | "saving" | "saved" | "error";

export function NotasCursoClient({
  cursoId,
  initialNotas,
  initialUpdatedAtIso,
}: {
  cursoId: string;
  initialNotas: string;
  initialUpdatedAtIso: string | null;
}) {
  const [saveState, setSaveState] = useState<SaveState>(
    initialUpdatedAtIso ? "saved" : "idle"
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const lastSavedHtmlRef = useRef<string>(initialNotas);
  const latestHtmlRef = useRef<string>(initialNotas);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persistNotas = useCallback(
    async (htmlToSave: string) => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
      setSaveState("saving");
      setErrorMsg(null);

      const res = await guardarNotasCursoAction(cursoId, htmlToSave);
      if (!res.ok) {
        setSaveState("error");
        setErrorMsg(res.error ?? "No se pudieron guardar las notas.");
        return;
      }

      lastSavedHtmlRef.current = htmlToSave;
      if (latestHtmlRef.current === htmlToSave) {
        setSaveState("saved");
      } else {
        setSaveState("dirty");
      }
    },
    [cursoId]
  );

  const scheduleAutosave = useCallback(
    (nextHtml: string) => {
      latestHtmlRef.current = nextHtml;
      if (nextHtml === lastSavedHtmlRef.current) {
        return;
      }
      setSaveState("dirty");
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      debounceRef.current = setTimeout(() => {
        void persistNotas(nextHtml);
      }, 900);
    },
    [persistNotas]
  );

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        link: false,
        strike: false,
        underline: false,
      }),
      TaskList,
      TaskItem.configure({ nested: false }),
    ],
    content: initialNotas || "",
    editorProps: {
      attributes: {
        "aria-label": "Cuaderno de notas del curso",
        "data-testid": "notas-editor",
      },
    },
    onUpdate: ({ editor: ed }) => {
      scheduleAutosave(ed.getHTML());
    },
  });

  const currentBlockValue = (() => {
    if (!editor) return "p";
    if (editor.isActive("heading", { level: 1 })) return "h1";
    if (editor.isActive("heading", { level: 2 })) return "h2";
    if (editor.isActive("heading", { level: 3 })) return "h3";
    return "p";
  })();

  const handleChangeBlock = (val: string) => {
    if (!editor) return;
    const chain = editor.chain().focus();
    if (val === "h1") chain.setHeading({ level: 1 }).run();
    else if (val === "h2") chain.setHeading({ level: 2 }).run();
    else if (val === "h3") chain.setHeading({ level: 3 }).run();
    else chain.setParagraph().run();
  };

  const handleManualSave = () => {
    if (!editor) return;
    const html = editor.getHTML();
    latestHtmlRef.current = html;
    void persistNotas(html);
  };

  const toolbarBtnClass = (active: boolean) =>
    `inline-flex items-center justify-center rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
      active
        ? "border-brand-primary bg-brand-primary-soft text-brand-primary"
        : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]"
    }`;

  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-white shadow-xs overflow-hidden">
      {/* Barra de herramientas del cuaderno */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-slate-50/70 px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <select
            aria-label="Formato de texto"
            value={currentBlockValue}
            onChange={(e) => handleChangeBlock(e.target.value)}
            disabled={!editor}
            className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F172A] focus:border-brand-primary focus:outline-none"
          >
            <option value="p">Normal</option>
            <option value="h1">Título 1</option>
            <option value="h2">Título 2</option>
            <option value="h3">Título 3</option>
          </select>

          <span className="mx-1 h-5 w-px bg-[#E2E8F0]" aria-hidden="true" />

          <button
            type="button"
            aria-label="Negrita"
            title="Negrita"
            disabled={!editor}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor?.chain().focus().toggleBold().run()}
            className={toolbarBtnClass(Boolean(editor?.isActive("bold")))}
          >
            <Bold className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            aria-label="Cursiva"
            title="Cursiva"
            disabled={!editor}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            className={toolbarBtnClass(Boolean(editor?.isActive("italic")))}
          >
            <Italic className="h-3.5 w-3.5" />
          </button>

          <span className="mx-1 h-5 w-px bg-[#E2E8F0]" aria-hidden="true" />

          <button
            type="button"
            aria-label="Lista con viñetas"
            title="Lista con viñetas"
            disabled={!editor}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
            className={toolbarBtnClass(Boolean(editor?.isActive("bulletList")))}
          >
            <List className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            aria-label="Lista numerada"
            title="Lista numerada"
            disabled={!editor}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
            className={toolbarBtnClass(Boolean(editor?.isActive("orderedList")))}
          >
            <ListOrdered className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            aria-label="Lista de tareas"
            title="Lista de tareas"
            disabled={!editor}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor?.chain().focus().toggleTaskList().run()}
            className={toolbarBtnClass(Boolean(editor?.isActive("taskList")))}
          >
            <ListTodo className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <span
            data-testid="notas-save-status"
            className="inline-flex items-center gap-1 text-xs text-[#475569]"
          >
            {saveState === "saving" && (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-primary" />
                <span>Guardando...</span>
              </>
            )}
            {saveState === "dirty" && <span>Cambios sin guardar...</span>}
            {saveState === "saved" && (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-medium">Guardado</span>
              </>
            )}
            {saveState === "idle" && <span>Autoguardado activo</span>}
            {saveState === "error" && (
              <span className="text-brand-alert-text font-medium">
                Error al guardar
              </span>
            )}
          </span>

          <button
            type="button"
            aria-label="Guardar notas"
            disabled={!editor || saveState === "saving"}
            onClick={handleManualSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-primary-hover disabled:opacity-60 transition-colors"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Guardar</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="border-b border-amber-200 bg-[#FEF3C7] px-4 py-2 text-xs text-[#92400E]"
        >
          {errorMsg}
        </div>
      )}

      {/* Área de escritura tipo cuaderno */}
      <div
        onClick={() => {
          if (editor && !editor.isFocused) {
            editor.commands.focus("end");
          }
        }}
        className="notas-editor-content px-5 py-4 sm:px-7 sm:py-6 cursor-text"
      >
        {!editor ? (
          <div className="min-h-[360px] flex items-center gap-2 text-sm text-[#475569]">
            <Loader2 className="h-4 w-4 animate-spin text-brand-primary" />
            <span>Cargando cuaderno...</span>
          </div>
        ) : (
          <EditorContent editor={editor} />
        )}
      </div>
    </section>
  );
}
