interface LoadingScreenProps {
  title?: string;
  description?: string;
}

export function LoadingScreen({
  title = 'Diseñando tu rutina personalizada',
  description = 'Validando nivel, material disponible y tiempos de recuperación para crear una sesión segura.',
}: LoadingScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-8 sm:p-12 text-center"
    >
      <div className="mx-auto mb-5 relative h-14 w-14 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-[#287BFF]/20" />
        <div className="h-14 w-14 rounded-full border-2 border-transparent border-t-[#287BFF] border-r-[#55B6FF] animate-spin" />
      </div>
      <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mt-2 max-w-md mx-auto text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        {description}
      </p>
    </div>
  );
}
