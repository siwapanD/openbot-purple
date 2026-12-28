import { fitGraph, type GraphView, sharedNoteGraph, zoomGraph } from "@openbot/team-client/shared-note-graph";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { memo, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Svg, { Circle, G, Path, Text as SvgText } from "react-native-svg";
import { useCSSVariable } from "uniwind";
import { useSharedNotes } from "@/features/notes/model/use-shared-notes";
import { AndroidHeaderButton } from "@/shared/components/android-header-button";
import { haptics } from "@/shared/lib/haptics";
import { isAndroid } from "@/shared/lib/platform";
import { useText } from "@/shared/lib/text";
import { Maximize2 } from "@/shared/ui/icons";

const PADDING = 72;
const LABELS_SHOWN = 40;
const LABEL_ZOOM = 0.9;
const LABEL_SIZE = 12;
const LABEL_LENGTH = 24;
const TOUCH_RADIUS = 22;

export function SharedNotesGraphScreen() {
  const { t } = useText();
  const { serverId } = useLocalSearchParams<{ serverId: string }>();
  const { notes } = useSharedNotes(serverId);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [moved, setMoved] = useState<GraphView | null>(null);
  const graph = useMemo(() => sharedNoteGraph(notes), [notes]);
  const fitted = useMemo(() => fitGraph(graph, size.width, size.height, PADDING), [graph, size]);
  const view = moved ?? fitted;
  const pinched = useRef(1);
  const fit = () => {
    void haptics.impact("soft");
    setMoved(null);
  };
  const gesture = Gesture.Simultaneous(
    Gesture.Pan()
      .runOnJS(true)
      .averageTouches(true)
      .minDistance(6)
      .onChange((event) =>
        setMoved((current) => {
          const from = current ?? fitted;
          return { ...from, x: from.x + event.changeX, y: from.y + event.changeY };
        }),
      ),
    Gesture.Pinch()
      .runOnJS(true)
      .onBegin(() => {
        pinched.current = 1;
      })
      .onUpdate((event) => {
        const factor = event.scale / pinched.current;
        pinched.current = event.scale;
        setMoved((current) => zoomGraph(current ?? fitted, factor, event.focalX, event.focalY));
      }),
    Gesture.Tap()
      .runOnJS(true)
      .onEnd((event) => {
        const near = graph.nodes
          .map((node) => ({
            node,
            distance: Math.hypot(node.x * view.zoom + view.x - event.x, node.y * view.zoom + view.y - event.y),
          }))
          .sort((left, right) => left.distance - right.distance)[0];
        if (!near || near.distance > TOUCH_RADIUS) return;
        void haptics.selection();
        router.push({ pathname: "/server-notes/note", params: { serverId, path: near.node.path } });
      }),
  );

  return (
    <View className="flex-1 bg-sheet">
      <Stack.Screen options={{ title: t("mobile.notes.graph") }} />
      {isAndroid ? (
        <AndroidHeaderButton
          placement="right"
          glass
          icon={Maximize2}
          accessibilityLabel={t("mobile.notes.fit")}
          hidden={moved === null}
          onPress={fit}
        />
      ) : (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Button
            icon="arrow.up.left.and.arrow.down.right"
            accessibilityLabel={t("mobile.notes.fit")}
            hidden={moved === null}
            onPress={fit}
          />
        </Stack.Toolbar>
      )}
      <GestureDetector gesture={gesture}>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={t("mobile.notes.graphLabel")}
          className="flex-1"
          onLayout={({ nativeEvent }) =>
            setSize({ width: nativeEvent.layout.width, height: nativeEvent.layout.height })
          }
        >
          <Svg width={size.width} height={size.height}>
            <G x={view.x} y={view.y} scale={view.zoom}>
              <GraphDrawing
                graph={graph}
                scale={Math.max(fitted.zoom, 0.05)}
                labelled={graph.nodes.length <= LABELS_SHOWN || view.zoom >= LABEL_ZOOM}
              />
            </G>
          </Svg>
        </View>
      </GestureDetector>
    </View>
  );
}

const GraphDrawing = memo(function GraphDrawing({
  graph,
  scale,
  labelled,
}: {
  graph: ReturnType<typeof sharedNoteGraph>;
  scale: number;
  labelled: boolean;
}) {
  const [line, dot, label] = useCSSVariable([
    "--openbot-text-muted",
    "--openbot-accent-text",
    "--openbot-text-primary",
  ]).map(String);
  const unit = 1 / Math.min(1, Math.max(scale, 0.4));
  const lines = graph.edges.map(({ from, to }) => `M${from.x} ${from.y}L${to.x} ${to.y}`).join("");
  return (
    <>
      <Path d={lines} stroke={line} strokeOpacity={0.5} strokeWidth={unit} fill="none" />
      {graph.nodes.map((node) => {
        const radius = (5 + Math.min(node.links, 12) * 0.7) * unit;
        return (
          <G key={node.path}>
            <Circle cx={node.x} cy={node.y} r={radius} fill={dot} />
            {labelled ? (
              <SvgText
                x={node.x}
                y={node.y + radius + LABEL_SIZE * unit * 1.2}
                fill={label}
                fontSize={LABEL_SIZE * unit}
                textAnchor="middle"
              >
                {node.title.length > LABEL_LENGTH ? `${node.title.slice(0, LABEL_LENGTH)}…` : node.title}
              </SvgText>
            ) : null}
          </G>
        );
      })}
    </>
  );
});
