const swatches = [
  ["ink", "bg-ink text-paper"],
  ["cobalt", "bg-cobalt text-white"],
  ["saffron", "bg-saffron text-ink"],
  ["mint", "bg-mint text-ink"],
  ["rose", "bg-rose text-white"],
  ["line", "bg-line text-ink"],
] as const;

const slotBase =
  "min-h-11 rounded-full border px-4 text-sm font-medium tabular-nums transition-colors";

const slotStates = [
  ["Müsait", `${slotBase} border-line bg-surface text-ink`],
  ["Seçili", `${slotBase} border-ink bg-ink text-paper`],
  ["Tutuluyor", `${slotBase} border-saffron bg-saffron-soft text-ink`],
  ["Dolu", `${slotBase} border-line bg-paper text-muted line-through`],
] as const;

export default function App() {
  return (
    <main className="mx-auto max-w-xl px-5 py-10">
      <p className="text-sm font-medium text-muted">Tasarım kontrolü</p>
      <h1 className="mt-1 text-4xl font-bold">BookSlot</h1>
      <p className="mt-3 text-muted">
        İstanbul, çarşamba, şişe, ığdır, Çağlar, Öğle, Üç, Ğ. İ ı Ş ş.
      </p>

      <h2 className="mt-10 text-xl font-semibold">Renkler</h2>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {swatches.map(([name, classes]) => (
          <div key={name} className={`${classes} rounded-control p-3 text-sm font-medium`}>
            {name}
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-xl font-semibold">Saat hapları</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {slotStates.map(([label, classes]) => (
          <button key={label} className={classes} type="button">
            {label === "Müsait" ? "09:15" : label === "Seçili" ? "10:00" : label === "Tutuluyor" ? "11:45" : "12:30"}
          </button>
        ))}
      </div>

      <h2 className="mt-10 text-xl font-semibold">Eylem</h2>
      <button
        type="button"
        className="mt-3 min-h-12 w-full rounded-control bg-cobalt px-5 font-semibold text-white active:opacity-90"
      >
        Randevuyu onayla
      </button>
    </main>
  );
}