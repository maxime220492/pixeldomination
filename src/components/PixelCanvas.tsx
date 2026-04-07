"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { MAP_SIZE, PIXEL_SIZE, EMPTY_COLOR, fetchAllPixels, placePixel, subscribeToPixels } from "@/lib/game";
import { useAuth } from "@/lib/auth";
import type { Pixel } from "@/lib/database.types";

type Props = {
  selectedColor: string;
  onPixelPlaced: () => void;
  cooldownActive: boolean;
};

export default function PixelCanvas({ selectedColor, onPixelPlaced, cooldownActive }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pixelMapRef = useRef<Map<string, Pixel>>(new Map());
  const { user, profile } = useAuth();

  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState<{ x: number; y: number } | null>(null);

  const key = (x: number, y: number) => `${x},${y}`;

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const pixelRenderSize = PIXEL_SIZE * zoom;

    // Calculate visible range
    const startX = Math.max(0, Math.floor(-offset.x / pixelRenderSize));
    const startY = Math.max(0, Math.floor(-offset.y / pixelRenderSize));
    const endX = Math.min(MAP_SIZE, Math.ceil((w - offset.x) / pixelRenderSize));
    const endY = Math.min(MAP_SIZE, Math.ceil((h - offset.y) / pixelRenderSize));

    // Draw pixels
    for (let x = startX; x < endX; x++) {
      for (let y = startY; y < endY; y++) {
        const pixel = pixelMapRef.current.get(key(x, y));
        ctx.fillStyle = pixel?.color ?? EMPTY_COLOR;
        ctx.fillRect(
          offset.x + x * pixelRenderSize,
          offset.y + y * pixelRenderSize,
          pixelRenderSize,
          pixelRenderSize
        );
      }
    }

    // Draw grid lines when zoomed in enough
    if (zoom >= 2) {
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 0.5;
      for (let x = startX; x <= endX; x++) {
        ctx.beginPath();
        ctx.moveTo(offset.x + x * pixelRenderSize, offset.y + startY * pixelRenderSize);
        ctx.lineTo(offset.x + x * pixelRenderSize, offset.y + endY * pixelRenderSize);
        ctx.stroke();
      }
      for (let y = startY; y <= endY; y++) {
        ctx.beginPath();
        ctx.moveTo(offset.x + startX * pixelRenderSize, offset.y + y * pixelRenderSize);
        ctx.lineTo(offset.x + endX * pixelRenderSize, offset.y + y * pixelRenderSize);
        ctx.stroke();
      }
    }

    // Hover highlight
    if (hovered && !cooldownActive) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.strokeRect(
        offset.x + hovered.x * pixelRenderSize,
        offset.y + hovered.y * pixelRenderSize,
        pixelRenderSize,
        pixelRenderSize
      );
      ctx.fillStyle = selectedColor + "80";
      ctx.fillRect(
        offset.x + hovered.x * pixelRenderSize,
        offset.y + hovered.y * pixelRenderSize,
        pixelRenderSize,
        pixelRenderSize
      );
    }
  }, [offset, zoom, hovered, selectedColor, cooldownActive]);

  // Load initial pixels
  useEffect(() => {
    fetchAllPixels().then((pixels) => {
      pixels.forEach((p) => pixelMapRef.current.set(key(p.x, p.y), p));
      draw();
    });

    // Subscribe to real-time changes
    const channel = subscribeToPixels((pixel) => {
      pixelMapRef.current.set(key(pixel.x, pixel.y), pixel);
      draw();
    });

    return () => {
      channel.unsubscribe();
    };
  }, []);

  // Redraw on state change
  useEffect(() => {
    draw();
  }, [draw]);

  // Resize canvas
  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = canvas.parentElement?.clientWidth ?? window.innerWidth;
      canvas.height = canvas.parentElement?.clientHeight ?? window.innerHeight - 120;
      draw();
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [draw]);

  const getGridPos = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const pixelRenderSize = PIXEL_SIZE * zoom;
    const x = Math.floor((e.clientX - rect.left - offset.x) / pixelRenderSize);
    const y = Math.floor((e.clientY - rect.top - offset.y) / pixelRenderSize);
    if (x < 0 || x >= MAP_SIZE || y < 0 || y >= MAP_SIZE) return null;
    return { x, y };
  };

  const handleClick = async (e: React.MouseEvent) => {
    if (!user || !profile || cooldownActive) return;
    const pos = getGridPos(e);
    if (!pos) return;

    try {
      const pixel = await placePixel(pos.x, pos.y, selectedColor, user.id, profile.clan_id);
      pixelMapRef.current.set(key(pos.x, pos.y), pixel);
      draw();
      onPixelPlaced();
    } catch (err) {
      console.error("Failed to place pixel:", err);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || e.button === 2 || e.shiftKey) {
      setDragging(true);
      setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (dragging) {
      setOffset({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
    } else {
      setHovered(getGridPos(e));
    }
  };

  const handleMouseUp = () => setDragging(false);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(0.5, Math.min(8, zoom * delta));

    // Zoom toward cursor
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const newOffsetX = mx - (mx - offset.x) * (newZoom / zoom);
    const newOffsetY = my - (my - offset.y) * (newZoom / zoom);

    setZoom(newZoom);
    setOffset({ x: newOffsetX, y: newOffsetY });
  };

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full cursor-crosshair block"
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => { setDragging(false); setHovered(null); }}
      onWheel={handleWheel}
      onContextMenu={(e) => e.preventDefault()}
    />
  );
}
