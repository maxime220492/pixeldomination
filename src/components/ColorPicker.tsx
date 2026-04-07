"use client";

import { COLORS, EMPTY_COLOR } from "@/lib/game";

type Props = {
  selected: string;
  onSelect: (color: string) => void;
};

export default function ColorPicker({ selected, onSelect }: Props) {
  const gameColors = COLORS.filter((c) => c !== EMPTY_COLOR);

  return (
    <div className="flex gap-1.5 flex-wrap justify-center">
      {gameColors.map((color) => (
        <button
          key={color}
          onClick={() => onSelect(color)}
          className={`w-8 h-8 rounded-md border-2 transition-transform hover:scale-110 ${
            selected === color ? "border-white scale-110" : "border-transparent"
          }`}
          style={{ backgroundColor: color }}
          title={color}
        />
      ))}
    </div>
  );
}
