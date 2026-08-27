"use client";

function Spinner() {
  return (
    <span
      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
      aria-hidden="true"
    />
  );
}

const variants = {
  primary:
    "border border-blue-600 bg-blue-600 text-white hover:bg-blue-700 hover:border-blue-700 focus-visible:ring-blue-200",
  secondary:
    "border border-slate-900 bg-slate-900 text-white hover:bg-slate-800 hover:border-slate-800 focus-visible:ring-slate-200",
  ghost:
    "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 focus-visible:ring-slate-200",
  success:
    "border border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700 hover:border-emerald-700 focus-visible:ring-emerald-200",
  danger:
    "border border-red-600 bg-red-600 text-white hover:bg-red-700 hover:border-red-700 focus-visible:ring-red-200",
};

const sizes = {
  sm: "h-9 rounded-lg px-3 text-sm",
  md: "h-11 rounded-xl px-4 text-sm",
  lg: "h-12 rounded-xl px-5 text-sm",
};

export default function ActionButton({
  children,
  onClick,
  type = "button",
  loading = false,
  disabled = false,
  variant = "primary",
  size = "md",
  className = "",
  fullWidth = false,
  icon = null,
}) {
  const isDisabled = disabled || loading;
  const variantClass = variants[variant] || variants.primary;
  const sizeClass = sizes[size] || sizes.md;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      className={[
        "inline-flex items-center justify-center gap-2 font-medium",
        "whitespace-nowrap transition duration-200",
        "focus-visible:outline-none focus-visible:ring-4",
        "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-inherit",
        fullWidth ? "w-full" : "",
        variantClass,
        sizeClass,
        className,
      ].join(" ")}
    >
      {loading ? (
        <>
          <Spinner />
          <span>Please wait...</span>
        </>
      ) : (
        <>
          {icon ? <span className="shrink-0">{icon}</span> : null}
          <span>{children}</span>
        </>
      )}
    </button>
  );
}