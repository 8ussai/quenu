// Small line icons for the menu, drawn in the text colour

function Icon({ children }) {
  return <svg className="menu-icon" viewBox="0 0 24 24" aria-hidden="true">{children}</svg>
}

export function SearchIcon() {
  return <Icon><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Icon>
}

export function CloseIcon() {
  return <Icon><path d="M6 6l12 12M18 6 6 18" /></Icon>
}

export function MoonIcon() {
  return <Icon><path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z" /></Icon>
}

export function SunIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
    </Icon>
  )
}
