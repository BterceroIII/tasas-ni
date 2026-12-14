type PageHeaderProps = {
  title: string;
  description: string;
};

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header className="space-y-1">
      <h1 className="text-2xl font-semibold text-balance">{title}</h1>
      <p className="max-w-[70ch] text-muted-foreground">{description}</p>
    </header>
  );
}
