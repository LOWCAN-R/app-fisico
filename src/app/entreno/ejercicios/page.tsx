import { Suspense } from "react";
import { Biblioteca } from "./Biblioteca";
export const metadata = { title: "Biblioteca de ejercicios" };
export default function Pagina() {
  return (
    <Suspense>
      <Biblioteca />
    </Suspense>
  );
}
