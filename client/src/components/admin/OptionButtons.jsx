// A row of buttons to choose one value.
// options: [{ value, label, icon, style }]; icon and style can be left out
function OptionButtons({ label, value, onChange, options, className = '' }) {
  return (
    <div className={`option-buttons ${className}`} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          type="button"
          key={option.value}
          aria-pressed={option.value === value}
          style={option.style}
          onClick={() => onChange(option.value)}
        >
          {option.icon}
          {option.label}
        </button>
      ))}
    </div>
  )
}

export default OptionButtons
