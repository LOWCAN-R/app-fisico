/** Se monta de nuevo en cada navegación: la página entra con un fundido y desenfoque. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="cambio-pagina">{children}</div>;
}
