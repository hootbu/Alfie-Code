import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { Crop, MoveUpRight, Pencil, Redo2, Square, Undo2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/shared/utils';

type Tool = 'crop' | 'box' | 'arrow' | 'pen';
type Point = { x: number; y: number };
type Rect = { x: number; y: number; w: number; h: number };
type Shape = { tool: Exclude<Tool, 'crop'>; color: string; width: number; points: Point[] };
type EditorState = { crop: Rect; shapes: Shape[] };
type Draft = { kind: 'shape'; shape: Shape } | { kind: 'crop'; start: Point; rect: Rect };

type ImageEditorProps = {
  file: File;
  onCancel: () => void;
  onDone: (file: File) => void;
};

const COLORS = [
  { key: 'red', value: '#ef4444' },
  { key: 'orange', value: '#d97757' },
  { key: 'yellow', value: '#facc15' },
  { key: 'green', value: '#22c55e' },
  { key: 'white', value: '#ffffff' },
] as const;

const TOOLS: { key: Tool; icon: LucideIcon }[] = [
  { key: 'crop', icon: Crop },
  { key: 'box', icon: Square },
  { key: 'arrow', icon: MoveUpRight },
  { key: 'pen', icon: Pencil },
];

const MIN_CROP_SIZE = 16;

const rectFrom = (a: Point, b: Point): Rect => ({
  x: Math.min(a.x, b.x),
  y: Math.min(a.y, b.y),
  w: Math.abs(a.x - b.x),
  h: Math.abs(a.y - b.y),
});

const drawShape = (ctx: CanvasRenderingContext2D, shape: Shape) => {
  const { points } = shape;
  const first = points[0];
  const last = points[points.length - 1];
  ctx.strokeStyle = shape.color;
  ctx.lineWidth = shape.width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (shape.tool === 'box') {
    const rect = rectFrom(first, last);
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
  } else if (shape.tool === 'arrow') {
    const angle = Math.atan2(last.y - first.y, last.x - first.x);
    const head = shape.width * 4;
    ctx.moveTo(first.x, first.y);
    ctx.lineTo(last.x, last.y);
    ctx.moveTo(last.x - head * Math.cos(angle - Math.PI / 6), last.y - head * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(last.x, last.y);
    ctx.lineTo(last.x - head * Math.cos(angle + Math.PI / 6), last.y - head * Math.sin(angle + Math.PI / 6));
  } else {
    ctx.moveTo(first.x, first.y);
    points.forEach((point) => ctx.lineTo(point.x, point.y));
  }
  ctx.stroke();
};

const toPngName = (name: string) => `${name.replace(/\.[^.]+$/, '') || 'image'}.png`;

export default function ImageEditor({ file, onCancel, onDone }: ImageEditorProps) {
  const { t } = useTranslation('chat');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [areaSize, setAreaSize] = useState({ w: 0, h: 0 });
  const [history, setHistory] = useState<EditorState[]>([]);
  const [step, setStep] = useState(0);
  const [tool, setTool] = useState<Tool>('box');
  const [color, setColor] = useState<string>(COLORS[0].value);
  const [draft, setDraft] = useState<Draft | null>(null);

  const current = history[step];
  const view = useMemo<Rect | undefined>(() => {
    if (!image || !current) return undefined;
    return tool === 'crop' ? { x: 0, y: 0, w: image.naturalWidth, h: image.naturalHeight } : current.crop;
  }, [image, current, tool]);
  const scale = view ? Math.min(areaSize.w / view.w, areaSize.h / view.h) : 0;

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const element = new Image();
    element.onload = () => {
      setImage(element);
      setHistory([{ crop: { x: 0, y: 0, w: element.naturalWidth, h: element.naturalHeight }, shapes: [] }]);
      setStep(0);
    };
    element.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    const observer = new ResizeObserver(() => setAreaSize({ w: area.clientWidth, h: area.clientHeight }));
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image || !current || !view || !scale) return;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(view.w * scale * ratio);
    canvas.height = Math.round(view.h * scale * ratio);
    canvas.style.width = `${view.w * scale}px`;
    canvas.style.height = `${view.h * scale}px`;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const factor = scale * ratio;
    ctx.setTransform(factor, 0, 0, factor, -view.x * factor, -view.y * factor);
    ctx.drawImage(image, 0, 0);
    current.shapes.forEach((shape) => drawShape(ctx, shape));
    if (draft?.kind === 'shape') drawShape(ctx, draft.shape);
    if (tool === 'crop') {
      const crop = draft?.kind === 'crop' ? draft.rect : current.crop;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.beginPath();
      ctx.rect(0, 0, image.naturalWidth, image.naturalHeight);
      ctx.rect(crop.x, crop.y, crop.w, crop.h);
      ctx.fill('evenodd');
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2 / scale;
      ctx.strokeRect(crop.x, crop.y, crop.w, crop.h);
    }
  }, [image, current, view, scale, draft, tool]);

  const commit = (next: EditorState) => {
    setHistory((previous) => [...previous.slice(0, step + 1), next]);
    setStep(step + 1);
  };

  const toImagePoint = (event: ReactPointerEvent<HTMLCanvasElement>): Point => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (view?.x ?? 0) + (event.clientX - bounds.left) / scale;
    const y = (view?.y ?? 0) + (event.clientY - bounds.top) / scale;
    return {
      x: Math.max(0, Math.min(image?.naturalWidth ?? 0, x)),
      y: Math.max(0, Math.min(image?.naturalHeight ?? 0, y)),
    };
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!image) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = toImagePoint(event);
    if (tool === 'crop') {
      setDraft({ kind: 'crop', start: point, rect: rectFrom(point, point) });
      return;
    }
    const width = Math.max(3, Math.round(Math.max(image.naturalWidth, image.naturalHeight) / 150));
    setDraft({ kind: 'shape', shape: { tool, color, width, points: [point, point] } });
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!draft) return;
    const point = toImagePoint(event);
    if (draft.kind === 'crop') {
      setDraft({ ...draft, rect: rectFrom(draft.start, point) });
      return;
    }
    const { shape } = draft;
    const points = shape.tool === 'pen' ? [...shape.points, point] : [shape.points[0], point];
    setDraft({ kind: 'shape', shape: { ...shape, points } });
  };

  const handlePointerUp = () => {
    if (!draft || !current) return;
    setDraft(null);
    if (draft.kind === 'crop') {
      const { rect } = draft;
      if (rect.w < MIN_CROP_SIZE || rect.h < MIN_CROP_SIZE) return;
      commit({ ...current, crop: { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.w), h: Math.round(rect.h) } });
      return;
    }
    const { points } = draft.shape;
    const first = points[0];
    const last = points[points.length - 1];
    if (draft.shape.tool !== 'pen' && Math.hypot(last.x - first.x, last.y - first.y) < draft.shape.width) return;
    commit({ ...current, shapes: [...current.shapes, draft.shape] });
  };

  const handleDone = () => {
    if (!image || !current) return;
    if (step === 0) {
      onCancel();
      return;
    }
    const { crop, shapes } = current;
    const output = document.createElement('canvas');
    output.width = crop.w;
    output.height = crop.h;
    const ctx = output.getContext('2d');
    if (!ctx) return;
    ctx.translate(-crop.x, -crop.y);
    ctx.drawImage(image, 0, 0);
    shapes.forEach((shape) => drawShape(ctx, shape));
    output.toBlob((blob) => {
      if (blob) onDone(new File([blob], toPngName(file.name), { type: 'image/png' }));
    }, 'image/png');
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('imageEditor.title')}
      className="fixed inset-0 z-[100] flex flex-col bg-background pb-safe-area-inset-bottom text-foreground land:grid land:grid-cols-[104px_minmax(0,1fr)_104px] land:grid-rows-[44px_44px_minmax(0,1fr)] land:p-3"
    >
      <div className="flex h-14 shrink-0 items-center gap-1 px-2 land:contents">
        <button type="button" onClick={onCancel} className="h-11 rounded-full px-3.5 text-base land:col-start-1 land:row-start-1">
          {t('imageEditor.cancel')}
        </button>
        <div className="flex-1 land:hidden" />
        <button
          type="button"
          onClick={() => setStep(step - 1)}
          disabled={step === 0}
          aria-label={t('imageEditor.undo')}
          className="grid h-11 w-11 place-items-center rounded-full disabled:opacity-40 land:col-start-3 land:row-start-2 land:justify-self-start"
        >
          <Undo2 className="h-[22px] w-[22px]" />
        </button>
        <button
          type="button"
          onClick={() => setStep(step + 1)}
          disabled={step >= history.length - 1}
          aria-label={t('imageEditor.redo')}
          className="grid h-11 w-11 place-items-center rounded-full disabled:opacity-40 land:col-start-3 land:row-start-2 land:justify-self-end"
        >
          <Redo2 className="h-[22px] w-[22px]" />
        </button>
        <button
          type="button"
          onClick={handleDone}
          disabled={!image}
          className="ml-1 h-10 rounded-full bg-foreground px-5 text-[15px] font-semibold text-background land:col-start-3 land:row-start-1 land:ml-0 land:self-start"
        >
          {t('imageEditor.done')}
        </button>
      </div>

      <div ref={areaRef} className="mx-4 my-3 flex min-h-0 flex-1 items-center justify-center land:col-start-2 land:row-span-3 land:row-start-1 land:my-0">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="touch-none rounded"
        />
      </div>

      <div className={cn('flex h-14 shrink-0 justify-center gap-1 land:col-start-3 land:row-start-3 land:h-auto land:min-h-0 land:flex-col land:items-center land:justify-end land:gap-0', tool === 'crop' && 'invisible')}>
        {COLORS.map((option) => (
          <button
            key={option.key}
            type="button"
            onClick={() => setColor(option.value)}
            aria-label={t(`imageEditor.colors.${option.key}`)}
            aria-pressed={color === option.value}
            className="grid h-11 w-11 place-items-center land:h-auto land:max-h-11 land:min-h-0 land:flex-1"
          >
            <span
              className={cn(
                'h-7 w-7 rounded-full shadow-[inset_0_0_0_1px_rgba(127,127,127,0.35)]',
                color === option.value && 'ring-2 ring-foreground ring-offset-2 ring-offset-background',
              )}
              style={{ backgroundColor: option.value }}
            />
          </button>
        ))}
      </div>

      <div className="mx-4 mb-4 mt-2 grid h-[84px] shrink-0 grid-cols-4 gap-2 land:col-start-1 land:row-span-2 land:row-start-2 land:mx-0 land:mb-0 land:h-auto land:min-h-0 land:grid-cols-1 land:grid-rows-4 land:gap-1.5">
        {TOOLS.map(({ key, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTool(key)}
            aria-pressed={tool === key}
            className={cn(
              'flex flex-col items-center justify-center gap-1.5 rounded-2xl land:gap-1 text-[13px] text-muted-foreground',
              tool === key && 'bg-muted font-semibold text-foreground',
            )}
          >
            <Icon className="h-[22px] w-[22px]" />
            {t(`imageEditor.tools.${key}`)}
          </button>
        ))}
      </div>
    </div>,
    document.body,
  );
}
