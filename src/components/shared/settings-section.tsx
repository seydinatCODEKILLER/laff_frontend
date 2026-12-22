interface SettingsSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

/** Section de réglages : titre et explication à gauche, contenu à droite */
export function SettingsSection({ title, description, children }: SettingsSectionProps) {
  return (
    <section className="grid gap-6 py-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
      <div>
        <h2 className="font-heading text-lg font-bold tracking-tight">{title}</h2>
        {description && (
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
        )}
      </div>
      <div>{children}</div>
    </section>
  );
}