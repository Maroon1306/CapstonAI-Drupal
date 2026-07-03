interface PageHeaderProps {
  title: string;
  description?: string;
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <div className="mb-4">
      <h1 className="font-recoleta text-base font-semibold text-capston-black">{title}</h1>
      {description && (
        <p className="mt-0.5 text-xs text-capston-black/60">{description}</p>
      )}
    </div>
  );
}