"use client";

import { CARO_KANN_LINES } from "@/lib/caro-kann-lines";
import { ChessOpeningLab } from "./chess-opening-lab";

export function CaroKannLab() {
  return (
    <ChessOpeningLab
      badgeLabel="Interactive Caro-Kann Board · 0 AI tokens"
      headline="Explore & Drill All 8 Core Lines as Black"
      description="Step through move-by-move master commentary, or switch to Drill Mode and play Black's exact responses on the board."
      playerSide="b"
      lines={CARO_KANN_LINES}
    />
  );
}
