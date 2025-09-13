// ... (importaciones y funciones auxiliares se mantienen igual) ...

export default function PigCard({ pig }: { pig: Pig }) {
  // ...
  const getStatusBadge = () => {
    switch (pig.status) {
      case 'vendido':
        return <span className="badge-vendido">Vendido</span>;
      case 'reservado':
        return <span className="badge-reservado">Reservado</span>;
      default:
        return <span className="badge-disponible">Disponible</span>;
    }
  };

  return (
    <article className="...">
      {/* ... */}
      <div className="absolute top-2 left-2 flex flex-wrap gap-2">
        {getStatusBadge()}
        {/* ... otros badges como sexo y edad ... */}
      </div>
      {/* ... */}
    </article>
  );
}