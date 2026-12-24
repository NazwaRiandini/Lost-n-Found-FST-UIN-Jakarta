import { useMemo, useState } from "react";

const STATUS_OPTIONS = ["Semua", "LOST", "FOUND"];
const TYPE_OPTIONS = [
  { label: "Semua Tipe", value: "ALL" },
  { label: "Barang Temuan", value: "Barang Temuan" },
  { label: "Barang Hilang", value: "Barang Hilang" },
];
const CATEGORY_OPTIONS = [
  "Semua Kategori",
  "Dompet",
  "Elektronik",
  "Kunci",
  "Botol Minum",
];

// Format tanggal tampilan (contoh: "12 Des 2026")
function formatTanggal(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function FilterableItemGrid({
  items = [],
  onSelectDetail,
  dateField = "date", // ganti sesuai nama field di API/SQLite kamu (misal: "createdAt" / "tanggal")
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Semua");
  const [type, setType] = useState("ALL");
  const [category, setCategory] = useState("Semua Kategori");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const startMs = startDate ? new Date(`${startDate}T00:00:00`).getTime() : -Infinity;
    const endMs = endDate ? new Date(`${endDate}T23:59:59.999`).getTime() : Infinity;

    return items.filter((item) => {
      // 1. Search kata kunci (nama barang / lokasi)
      const title = (item.title || item.name || "").toLowerCase();
      const location = (item.location || "").toLowerCase();
      if (q && !title.includes(q) && !location.includes(q)) return false;

      // 2. Status (LOST / FOUND)
      if (status !== "Semua" && (item.status || "").toUpperCase() !== status) {
        return false;
      }

      // 3. Tipe (Barang Temuan / Barang Hilang)
      if (type !== "ALL" && item.type !== type) return false;

      // 4. Kategori
      if (category !== "Semua Kategori" && item.category !== category) return false;

      // 5. Rentang tanggal kejadian
      if (startDate || endDate) {
        const rawDate = item[dateField];
        if (!rawDate) return false;
        const itemMs = new Date(rawDate).getTime();
        if (Number.isNaN(itemMs)) return false;
        if (itemMs < startMs || itemMs > endMs) return false;
      }

      return true;
    });
  }, [items, search, status, type, category, startDate, endDate, dateField]);

  const handleReset = () => {
    setSearch("");
    setStatus("Semua");
    setType("ALL");
    setCategory("Semua Kategori");
    setStartDate("");
    setEndDate("");
  };

  return (
    <div style={styles.container}>
      {/* Search Bar */}
      <div style={styles.searchWrap}>
        <span style={styles.searchIcon}>🔍</span>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari barang temuan (contoh: tumblr, dompet)..."
          style={styles.searchInput}
        />
      </div>

      {/* Baris Status & Tipe */}
      <div style={styles.filterRow}>
        <div style={styles.pillGroup}>
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setStatus(opt)}
              style={{
                ...styles.pillBtn,
                ...(status === opt ? styles.pillBtnActive : {}),
              }}
            >
              {opt}
            </button>
          ))}
        </div>

        <div style={styles.pillGroup}>
          {TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setType(opt.value)}
              style={{
                ...styles.pillBtn,
                ...(type === opt.value ? styles.pillBtnBlue : {}),
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Baris Filter Tanggal Kejadian */}
      <div style={styles.dateRow}>
        <span style={styles.dateLabel}>Tanggal kejadian:</span>
        <input
          type="date"
          value={startDate}
          max={endDate || undefined}
          onChange={(e) => setStartDate(e.target.value)}
          style={styles.dateInput}
        />
        <span style={styles.dateLabel}>s/d</span>
        <input
          type="date"
          value={endDate}
          min={startDate || undefined}
          onChange={(e) => setEndDate(e.target.value)}
          style={styles.dateInput}
        />
        <button type="button" onClick={handleReset} style={styles.resetBtn}>
          Reset
        </button>
      </div>

      {/* Baris Kategori */}
      <div style={styles.categoryRow}>
        {CATEGORY_OPTIONS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            style={{
              ...styles.catBtn,
              ...(category === cat ? styles.pillBtnBlue : {}),
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Counter Hasil */}
      <p style={styles.counterText}>
        Menampilkan <strong style={{ color: "#fff" }}>{filteredItems.length}</strong> laporan barang
      </p>

      {/* Grid Kartu Barang */}
      {filteredItems.length === 0 ? (
        <div style={styles.emptyBox}>
          Tidak ada laporan barang yang sesuai dengan filter.
        </div>
      ) : (
        <div style={styles.grid}>
          {filteredItems.map((item) => {
            const isFound = (item.status || "").toUpperCase() === "FOUND";
            return (
              <div key={item.id} style={styles.card}>
                <div style={styles.cardTop}>
                  <span style={styles.typeBadge}>
                    {item.type || "Barang Temuan"}
                  </span>
                  <span
                    style={{
                      ...styles.statusBadge,
                      backgroundColor: isFound ? "#16a34a" : "#e11d48",
                    }}
                  >
                    {(item.status || "LOST").toUpperCase()}
                  </span>
                  <span style={styles.cubeIcon}>📦</span>
                </div>

                <div style={styles.cardBody}>
                  <h3 style={styles.cardTitle}>{item.title || item.name}</h3>
                  <p style={styles.cardMeta}>
                    Lokasi ditemukan: {item.location || "-"}
                  </p>
                  <p style={styles.cardMeta}>
                    Tanggal ditemukan: {formatTanggal(item[dateField])}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectDetail?.(item)}
                    style={styles.detailBtn}
                  >
                    Detail
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: "#0a0f1f",
    color: "#e2e8f0",
    padding: "24px",
    borderRadius: "16px",
    fontFamily: "Inter, system-ui, sans-serif",
  },
  searchWrap: {
    position: "relative",
    marginBottom: "16px",
  },
  searchIcon: {
    position: "absolute",
    left: "16px",
    top: "50%",
    transform: "translateY(-50%)",
    opacity: 0.7,
    fontSize: "14px",
  },
  searchInput: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 16px 12px 42px",
    borderRadius: "999px",
    border: "1px solid #334155",
    backgroundColor: "#0f172a",
    color: "#f8fafc",
    fontSize: "14px",
    outline: "none",
  },
  filterRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "14px",
  },
  pillGroup: {
    display: "inline-flex",
    backgroundColor: "#131c31",
    padding: "4px",
    borderRadius: "999px",
    gap: "4px",
  },
  pillBtn: {
    border: "none",
    background: "transparent",
    color: "#cbd5e1",
    padding: "8px 16px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "pointer",
  },
  pillBtnActive: {
    backgroundColor: "#283552",
    color: "#ffffff",
  },
  pillBtnBlue: {
    backgroundColor: "#5b86e5",
    color: "#ffffff",
  },
  dateRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "10px",
    marginBottom: "14px",
  },
  dateLabel: {
    fontSize: "13px",
    color: "#cbd5e1",
  },
  dateInput: {
    backgroundColor: "#0f172a",
    color: "#f8fafc",
    border: "1px solid #5b86e5",
    borderRadius: "999px",
    padding: "8px 14px",
    fontSize: "13px",
    colorScheme: "dark",
  },
  resetBtn: {
    backgroundColor: "#24304d",
    color: "#f8fafc",
    border: "none",
    borderRadius: "999px",
    padding: "8px 18px",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "pointer",
  },
  categoryRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginBottom: "18px",
  },
  catBtn: {
    backgroundColor: "#17223b",
    color: "#cbd5e1",
    border: "none",
    borderRadius: "999px",
    padding: "8px 16px",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "pointer",
  },
  counterText: {
    fontSize: "13px",
    color: "#94a3b8",
    margin: "0 0 14px 0",
  },
  emptyBox: {
    backgroundColor: "#131c31",
    borderRadius: "14px",
    padding: "32px",
    textAlign: "center",
    color: "#94a3b8",
    fontSize: "14px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
    gap: "16px",
  },
  card: {
    backgroundColor: "#141d33",
    borderRadius: "16px",
    overflow: "hidden",
    border: "1px solid #1e293b",
    display: "flex",
    flexDirection: "column",
  },
  cardTop: {
    position: "relative",
    height: "110px",
    backgroundColor: "#1e2947",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  typeBadge: {
    position: "absolute",
    top: "10px",
    left: "10px",
    backgroundColor: "#090d16",
    color: "#f8fafc",
    fontSize: "11px",
    fontWeight: 600,
    padding: "4px 10px",
    borderRadius: "999px",
  },
  statusBadge: {
    position: "absolute",
    top: "10px",
    right: "10px",
    color: "#ffffff",
    fontSize: "11px",
    fontWeight: 700,
    padding: "4px 10px",
    borderRadius: "999px",
  },
  cubeIcon: {
    fontSize: "30px",
    opacity: 0.5,
  },
  cardBody: {
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  cardTitle: {
    margin: "0 0 4px 0",
    fontSize: "16px",
    color: "#f8fafc",
  },
  cardMeta: {
    margin: 0,
    fontSize: "12px",
    color: "#94a3b8",
  },
  detailBtn: {
    marginTop: "12px",
    alignSelf: "flex-start",
    backgroundColor: "#facc15",
    color: "#0f172a",
    border: "none",
    borderRadius: "999px",
    padding: "8px 22px",
    fontSize: "13px",
    fontWeight: 700,
    cursor: "pointer",
  },
};