export default function PropertyNotFound() {
  return (
    <div className="py-10">
      <h1 className="text-3xl font-semibold tracking-tight">
        No encontramos esta propiedad
      </h1>
      <p className="mt-3 text-muted-foreground">
        Es posible que ya no esté disponible o que la dirección no sea correcta.
      </p>
    </div>
  );
}
