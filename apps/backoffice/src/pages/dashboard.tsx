export function DashboardPage() {
  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="font-recoleta text-3xl font-bold text-capston-black">
          Vue d'ensemble
        </h1>
        <p className="mt-1 text-sm text-capston-black/70">
          Bienvenue dans le backoffice Capston.
        </p>
      </header>

      <div className="rounded-lg border-2 border-capston-black bg-offwhite p-6 shadow-capston-3d-sm">
        <p className="text-sm text-capston-black/80">
          Le tableau de bord est en cours de construction. Les pages métier
          (clients, licences, tokens, SEO, images) seront ajoutées
          progressivement dans les prochaines itérations.
        </p>
      </div>
    </div>
  );
}
