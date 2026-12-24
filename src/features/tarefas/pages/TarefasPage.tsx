/**
 * Tela do módulo de tarefas do kit (E077). Rota de convivência: não substitui
 * `GestaoTarefas`/`public.tarefas` do WMS — as duas telas vivem lado a lado.
 */
import { Suspense } from "react";
import { RouteErrorBoundary } from "@/components/common/RouteErrorBoundary";
import { LoadingFallback } from "@/components/common/LoadingFallback";
import { TasksModule } from "@/vendor/promo-tarefas";
import { registrarModuloTarefas } from "../registrar";

// O adaptador precisa estar registrado antes do primeiro render do módulo.
registrarModuloTarefas();

const TarefasPage = () => (
  <RouteErrorBoundary>
    <Suspense fallback={<LoadingFallback />}>
      <TasksModule />
    </Suspense>
  </RouteErrorBoundary>
);

export default TarefasPage;
