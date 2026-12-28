import type { SharedNotesSnapshot } from "@openbot/contracts/ipc";
import { fitGraph, type GraphView, sharedNoteGraph, zoomGraph } from "@openbot/team-client/shared-note-graph";
import { Button, IconButton, Maximize2, Minus, Plus } from "@openbot/ui";
import { useText } from "@openbot/ui/text";
import { createEffect, createMemo, createSignal, For, onCleanup, Show, untrack } from "solid-js";

const PADDING = 72;
const DRAG_START = 4;
const ZOOM_STEP = 1.3;
const LABELS_SHOWN = 60;
const LABEL_ZOOM = 0.9;

export function SharedNotesGraph(props: {
  snapshot: SharedNotesSnapshot;
  query: string;
  selectedPath: string | null;
  onOpen: (path: string) => void;
}) {
  const { t } = useText();
  const [size, setSize] = createSignal({ width: 0, height: 0 });
  const [moved, setMoved] = createSignal<GraphView | null>(null);
  const graph = createMemo(() => sharedNoteGraph(props.snapshot.notes));
  const fitted = createMemo(() => fitGraph(graph(), size().width, size().height, PADDING));
  const view = () => moved() ?? fitted();
  const wanted = () => props.query.trim().normalize("NFC").toLowerCase();
  const matches = (path: string) => wanted() !== "" && path.normalize("NFC").toLowerCase().includes(wanted());
  const labelled = () => graph().nodes.length <= LABELS_SHOWN || view().zoom >= LABEL_ZOOM;
  const lines = createMemo(() =>
    graph()
      .edges.map(({ from, to }) => `M${from.x.toFixed(1)} ${from.y.toFixed(1)}L${to.x.toFixed(1)} ${to.y.toFixed(1)}`)
      .join(""),
  );
  let frame: HTMLDivElement | undefined;
  let drag: { id: number; x: number; y: number; view: GraphView; active: boolean } | null = null;

  const observer = new ResizeObserver(([entry]) => {
    if (entry) setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
  });
  onCleanup(() => observer.disconnect());

  createEffect(graph, () => {
    setMoved(null);
  });

  function zoom(factor: number, x = size().width / 2, y = size().height / 2): void {
    setMoved(zoomGraph(untrack(view), factor, x, y));
  }

  function wheel(event: WheelEvent): void {
    if (!frame || !(event.ctrlKey || event.metaKey)) return;
    event.preventDefault();
    const box = frame.getBoundingClientRect();
    zoom(Math.exp(-event.deltaY / 200), event.clientX - box.left, event.clientY - box.top);
  }

  function pointerMove(event: PointerEvent): void {
    if (!frame || !drag || drag.id !== event.pointerId) return;
    const x = event.clientX - drag.x;
    const y = event.clientY - drag.y;
    if (!drag.active) {
      if (Math.hypot(x, y) < DRAG_START) return;
      drag.active = true;
      frame.setPointerCapture(event.pointerId);
    }
    setMoved({ ...drag.view, x: drag.view.x + x, y: drag.view.y + y });
  }

  return (
    <section class="shared-notes-graph" aria-label={t("conversation.notes.graphLabel")}>
      <div
        ref={(element) => {
          frame = element;
          observer.observe(element);
          element.addEventListener("wheel", wheel, { passive: false });
        }}
        class="shared-notes-graph-frame"
        onPointerDown={(event) => {
          if (event.button === 0)
            drag = { id: event.pointerId, x: event.clientX, y: event.clientY, view: view(), active: false };
        }}
        onPointerMove={pointerMove}
        onPointerUp={() => {
          drag = null;
        }}
        onPointerCancel={() => {
          drag = null;
        }}
      >
        <svg class="shared-notes-graph-lines" aria-hidden="true">
          <path d={lines()} transform={`translate(${view().x} ${view().y}) scale(${view().zoom})`} />
        </svg>
        <Show when={size().width > 0}>
          <For each={graph().nodes} keyed={(node) => node.path}>
            {(node) => (
              <Button
                type="button"
                variant="ghost"
                class="shared-notes-graph-node"
                aria-current={props.selectedPath === node().path ? "true" : undefined}
                aria-label={node().title}
                data-match={matches(node().path) ? "" : undefined}
                data-faded={wanted() !== "" && !matches(node().path) ? "" : undefined}
                data-labelled={labelled() || matches(node().path) ? "" : undefined}
                style={{
                  "--note-x": `${node().x * view().zoom + view().x}px`,
                  "--note-y": `${node().y * view().zoom + view().y}px`,
                  "--note-links": String(Math.min(node().links, 12)),
                }}
                onClick={() => props.onOpen(node().path)}
              >
                <span class="shared-notes-graph-dot" aria-hidden="true" />
                <span class="shared-notes-graph-label" dir="auto">
                  {node().title}
                </span>
              </Button>
            )}
          </For>
        </Show>
      </div>
      <div class="shared-notes-graph-controls">
        <IconButton variant="secondary" label={t("conversation.notes.zoomIn")} onClick={() => zoom(ZOOM_STEP)}>
          <Plus />
        </IconButton>
        <IconButton variant="secondary" label={t("conversation.notes.zoomOut")} onClick={() => zoom(1 / ZOOM_STEP)}>
          <Minus />
        </IconButton>
        <IconButton variant="secondary" label={t("conversation.notes.fit")} onClick={() => setMoved(null)}>
          <Maximize2 />
        </IconButton>
      </div>
    </section>
  );
}
