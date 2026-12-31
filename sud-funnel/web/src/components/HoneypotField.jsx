export default function HoneypotField({ value, onChange }) {
  return (
    <label className="hp-field" aria-hidden="true">
      <span>Company website</span>
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}
