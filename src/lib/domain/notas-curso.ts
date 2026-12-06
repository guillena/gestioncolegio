export const MAX_NOTAS_CURSO_LENGTH = 50_000;

const ALLOWED_TAGS = new Set([
  "p",
  "h1",
  "h2",
  "h3",
  "strong",
  "em",
  "ul",
  "ol",
  "li",
  "br",
  "label",
  "input",
  "div",
  "span",
]);

const VOID_TAGS = new Set(["br", "input"]);

export function sanitizarHtmlNotasCurso(rawHtml: string): string {
  if (!rawHtml || typeof rawHtml !== "string") return "";

  // 1. Eliminar bloques peligrosos completos y comentarios HTML
  let cleaned = rawHtml
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(
      /<(script|style|iframe|object|embed|svg|math|form|textarea|select|button)\b[\s\S]*?<\/\1>/gi,
      ""
    )
    .replace(
      /<(script|style|iframe|object|embed|svg|math|form|textarea|select|button)\b[^>]*\/?>/gi,
      ""
    );

  // 2. Filtrar etiquetas permitiendo únicamente la lista blanca y atributos seguros de taskList
  cleaned = cleaned.replace(
    /<(\/?)([a-zA-Z0-9]+)(?:\s+([^>]*))?\/?>/g,
    (_full, slash: string, rawTag: string, rawAttrs: string | undefined) => {
      const isClosing = slash === "/";
      let tag = rawTag.toLowerCase();
      if (tag === "b") tag = "strong";
      if (tag === "i") tag = "em";

      if (!ALLOWED_TAGS.has(tag)) {
        return "";
      }

      if (isClosing) {
        if (VOID_TAGS.has(tag)) return "";
        return `</${tag}>`;
      }

      const attrs = rawAttrs ?? "";

      if (tag === "br") {
        return "<br>";
      }

      if (tag === "ul") {
        if (/data-type\s*=\s*(?:"taskList"|'taskList'|taskList)/i.test(attrs)) {
          return '<ul data-type="taskList">';
        }
        return "<ul>";
      }

      if (tag === "li") {
        if (/data-type\s*=\s*(?:"taskItem"|'taskItem'|taskItem)/i.test(attrs)) {
          const isChecked =
            /data-checked\s*=\s*(?:"true"|'true'|true)/i.test(attrs);
          return `<li data-type="taskItem" data-checked="${isChecked ? "true" : "false"}">`;
        }
        return "<li>";
      }

      if (tag === "input") {
        if (!/type\s*=\s*(?:"checkbox"|'checkbox'|checkbox)/i.test(attrs)) {
          return "";
        }
        const checked = /\bchecked\b/i.test(attrs);
        return checked
          ? '<input type="checkbox" checked="checked">'
          : '<input type="checkbox">';
      }

      return `<${tag}>`;
    }
  );

  // 3. Si no hay texto visible ni casillas de tarea, normalizar a cadena vacía
  const plainText = cleaned
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .trim();
  const hasTaskItems = /data-type="taskItem"/.test(cleaned);

  if (!plainText && !hasTaskItems) {
    return "";
  }

  return cleaned.trim();
}
