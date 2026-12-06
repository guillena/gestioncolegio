import { describe, expect, it } from "vitest";
import { sanitizarHtmlNotasCurso } from "../notas-curso";

describe("sanitizarHtmlNotasCurso", () => {
  it("conserva títulos H1..H3, párrafo, negrita, cursiva, listas y checklist de tareas", () => {
    const input =
      '<h1>Plan anual</h1><h2>Unidad 1</h2><h3>Recordatorio</h3><p>Texto con <strong>negrita</strong> y <em>cursiva</em>.</p><ul><li><p>Viñeta</p></li></ul><ol><li><p>Paso 1</p></li></ol><ul data-type="taskList"><li data-type="taskItem" data-checked="true"><label><input type="checkbox" checked="checked"><span></span></label><div><p>Corregir TPs</p></div></li></ul>';
    const out = sanitizarHtmlNotasCurso(input);
    expect(out).toContain("<h1>Plan anual</h1>");
    expect(out).toContain("<h2>Unidad 1</h2>");
    expect(out).toContain("<h3>Recordatorio</h3>");
    expect(out).toContain("<strong>negrita</strong>");
    expect(out).toContain("<em>cursiva</em>");
    expect(out).toContain('<ul data-type="taskList">');
    expect(out).toContain('<li data-type="taskItem" data-checked="true">');
    expect(out).toContain('<input type="checkbox" checked="checked">');
  });

  it("elimina scripts, manejadores on*, iframes, inputs no checkbox y atributos peligrosos", () => {
    const malicioso =
      '<p onclick="alert(1)" style="color:red">Hola</p><script>alert("xss")</script><img src=x onerror=alert(1)><iframe src="https://evil.com"></iframe><input type="text" value="hack"><a href="javascript:alert(1)">Link</a>';
    const out = sanitizarHtmlNotasCurso(malicioso);
    expect(out).toBe("<p>Hola</p>Link");
    expect(out).not.toContain("script");
    expect(out).not.toContain("onclick");
    expect(out).not.toContain("onerror");
    expect(out).not.toContain("iframe");
    expect(out).not.toContain('type="text"');
  });

  it("normaliza párrafos vacíos a cadena vacía", () => {
    expect(sanitizarHtmlNotasCurso("<p>   </p><p><br></p>")).toBe("");
  });
});
