export default function Input(props) {
  const { label, error, id, className = "", ...inputProps } = props;
  const inputId = id || inputProps.name;
  return <div className="grid gap-1.5">
    {label && <label htmlFor={inputId} className="text-sm font-medium text-slate-800">{label}</label>}
    <input id={inputId} className={`input-field ${className}`} aria-invalid={error ? "true" : undefined} aria-describedby={error ? `${inputId}-error` : undefined} {...inputProps} />
    {error && <p id={`${inputId}-error`} role="alert" className="text-sm font-medium text-red-700">{error}</p>}
  </div>;
}
