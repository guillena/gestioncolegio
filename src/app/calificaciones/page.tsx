import { renderSelectorCursoPage } from "@/lib/services/selector-curso-page";

export const dynamic = "force-dynamic";

export default async function CalificacionesSelectorPage() {
  return renderSelectorCursoPage("calificaciones");
}
