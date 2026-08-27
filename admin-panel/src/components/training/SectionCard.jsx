"use client";

export default function SectionCard({
  title,
  subtitle,
  children,
  right = null,
  className = "",
  bodyClassName = "",
}) {
  return (
    <section
      className={[
        "overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm",
        className,
      ].join(" ")}
    >
      <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:px-6 sm:py-5 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-1 text-sm leading-6 text-slate-500">{subtitle}</p>
          ) : null}
        </div>

        {right ? <div className="shrink-0">{right}</div> : null}
      </div>

      <div className={["p-5 sm:p-6", bodyClassName].join(" ")}>
        {children}
      </div>
    </section>
  );
}