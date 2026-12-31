export default function HoneypotField({ value, onChange }) {
  return (
    <label className="hp-field" aria-hidden="true">
      <span>Leave blank</span>
      <input
        type="text"
        name="hp_leave_blank"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}
