import Link from "next/link";

export default function NotFound() {
  return (
    <div className="empty" style={{ marginTop: 24 }}>
      <p className="empty__title">Nie ma takiej strony</p>
      <p className="empty__text">Adres mógł się zmienić albo zawiera literówkę.</p>
      <div className="btn-row" style={{ justifyContent: "center" }}>
        <Link href="/" className="btn">
          Wróć do rankingu produktów
        </Link>
      </div>
    </div>
  );
}
