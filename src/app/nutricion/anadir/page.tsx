import { Suspense } from "react";
import { Anadir } from "./Anadir";
export const metadata = { title: "Añadir alimento" };
export default function Pagina() {
  return (
    <Suspense>
      <Anadir />
    </Suspense>
  );
}
