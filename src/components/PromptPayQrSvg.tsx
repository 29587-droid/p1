interface PromptPayQrSvgProps {
  bookingCode: string;
  amount: number;
}

/**
 * Generates a deterministic QR matrix visually styled for Thai PromptPay checkout
 * seeded by bookingCode and exact THB amount.
 */
export function PromptPayQrSvg({ bookingCode, amount }: PromptPayQrSvgProps) {
  const size = 25;
  const seedStr = `${bookingCode}-${amount}-DRIVEPLUS`;

  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinderCell = (r: number, c: number) => {
    const inTopLeft = r < 7 && c < 7;
    const inTopRight = r < 7 && c >= size - 7;
    const inBottomLeft = r >= size - 7 && c < 7;
    if (!inTopLeft && !inTopRight && !inBottomLeft) return null;

    const lr = r >= size - 7 ? r - (size - 7) : r;
    const lc = c >= size - 7 ? c - (size - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  const cells: boolean[][] = [];
  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) {
      const finder = isFinderCell(r, c);
      if (finder !== null) {
        row.push(finder);
        continue;
      }
      // Separator rings around finders
      if (
        (r === 7 && c < 8) ||
        (c === 7 && r < 8) ||
        (r === 7 && c >= size - 8) ||
        (c === size - 8 && r < 8) ||
        (r === size - 8 && c < 8) ||
        (c === 7 && r >= size - 8)
      ) {
        row.push(false);
        continue;
      }
      // Center emblem area reserved
      if (r >= 10 && r <= 14 && c >= 10 && c <= 14) {
        row.push(false);
        continue;
      }
      const mix = Math.imul(hash ^ (r * 31 + c * 17), 2654435761) >>> 0;
      row.push((mix & 1) === 1 || (mix % 5 === 0));
    }
    cells.push(row);
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 inline-flex flex-col items-center">
      <div className="w-full bg-[#113F67] text-white text-center py-1.5 px-3 rounded-md mb-3">
        <span className="text-xs font-bold tracking-wider">THAI QR PAYMENT · PROMPTPAY</span>
      </div>
      <div className="relative p-2 bg-white">
        <svg
          width="176"
          height="176"
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`QR Code ชำระเงิน PromptPay รหัส ${bookingCode}`}
          className="block"
        >
          <rect width={size} height={size} fill="#FFFFFF" />
          {cells.map((row, r) =>
            row.map((filled, c) =>
              filled ? (
                <rect
                  key={`${r}-${c}`}
                  x={c}
                  y={r}
                  width={1}
                  height={1}
                  fill="#0F172A"
                />
              ) : null
            )
          )}
          <rect x={10.5} y={10.5} width={4} height={4} rx={0.6} fill="#113F67" />
          <text
            x={12.5}
            y={13.1}
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="2.1"
            fontWeight="bold"
          >
            ฿
          </text>
        </svg>
      </div>
      <p className="mt-2 text-xs text-slate-500 font-mono tabular-nums">
        REF: {bookingCode}
      </p>
    </div>
  );
}
