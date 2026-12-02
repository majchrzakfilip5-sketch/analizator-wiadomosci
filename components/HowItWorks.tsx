const STEPS = [
  "Wiadomości z różnych kanałów trafiają w jedno miejsce.",
  "AI przypisuje każdą wiadomość do przyczyny problemu.",
  "Dla każdego produktu dostajesz główną przyczynę i rekomendację.",
];

export function HowItWorks() {
  return (
    <>
      <div className="section__head">
        <h2>Jak to działa</h2>
      </div>
      <div className="steps">
        {STEPS.map((text, index) => (
          <div className="step" key={text}>
            <span className="step__index">{index + 1}</span>
            <p className="step__text">{text}</p>
          </div>
        ))}
      </div>
    </>
  );
}

export function DataNote() {
  return (
    <p className="note">
      Dane są fikcyjne. W wersji docelowej wiadomości byłyby pobierane przez API marketplace&apos;ów
      i skrzynek e‑mail.
    </p>
  );
}
