import Link from "next/link";

/** Mantiene el enlace al catálogo también si la propiedad no existe o falla. */
export default function PropertyLayout({
  children,
}: LayoutProps<"/properties/[id]">) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-6 pb-20 sm:px-6">
      <Link
        href="/properties"
        className="mb-6 inline-block py-1 font-medium text-primary underline-offset-4 hover:underline"
      >
        <span aria-hidden="true">← </span>
        Ver todas las propiedades
      </Link>
      {children}
    </div>
  );
}
