import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { cloneElement, useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ReactElement, RefObject } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

import type { Block } from '../../node_modules/@youversion/platform-react-native-expo-ui/build/native/scripture/parse-passage';
import type { PassageLook } from '../../node_modules/@youversion/platform-react-native-expo-ui/build/native/scripture/passage';

type Report = (index: number, top: number, height: number) => void;
type Paragraph = ReactElement<{ onBlockLayout?: Report }>;
const GUTTER = 48;
export const SPREAD_MAX_WIDTH = 1120;
export const READER_MARGIN = 32;

// Mirror the tab rail's inset so the center of the spread stays on the fold.
function spreadInsets(left: number, right: number) {
  return { marginLeft: Math.max(0, right - left), marginRight: Math.max(0, left - right) };
}

// Keep headings with the paragraph they introduce. An oversized paragraph gets
// its own column and extends the scrollable spread rather than clipping text.
function paginate(blocks: readonly Block[], heights: number[], limit: number) {
  const spreads = [];
  function pageEnd(start: number) {
    let end = start;
    let used = 0;
    while (end < blocks.length) {
      let next = end;
      let group = 0;
      do {
        group += heights[next++];
      } while (next < blocks.length && blocks[next - 1].heading);
      if (end > start && used + group > limit) break;
      used += group;
      end = next;
    }
    return end;
  }
  let start = 0;
  while (start < blocks.length) {
    let end = pageEnd(pageEnd(start));
    // Avoid leaving a lone paragraph opposite an empty page at chapter end.
    if (end === blocks.length - 1) {
      let previous = end - 1;
      while (previous > start && blocks[previous - 1].heading) previous--;
      if (blocks.slice(start, previous).filter((block) => !block.heading).length >= 2) {
        end = previous;
      }
    }
    const total = heights.slice(start, end).reduce((a, b) => a + b, 0);
    let split = end;
    let first = total;
    // Balance the two pages, especially at the end of a chapter.
    let sum = 0;
    for (let i = start + 1; i < end; i++) {
      sum += heights[i - 1];
      if (!blocks[i - 1].heading && Math.abs(total - 2 * sum) < Math.abs(total - 2 * first)) {
        first = sum;
        split = i;
      }
    }
    const height = Math.max(first, total - first);
    spreads.push({ start, split, end, height });
    start = end;
  }
  return spreads;
}

type PagesProps = {
  paragraphs: Paragraph[];
  blocks: readonly Block[];
  look: PassageLook;
  report: Report;
  limit: number;
  anchor: RefObject<number>;
  focus: RefObject<((index: number) => void) | null>;
  scroll: RefObject<ScrollView | null>;
};

function Pages({
  paragraphs,
  blocks,
  look,
  report,
  limit,
  anchor: anchorRef,
  focus: focusRef,
  scroll,
}: PagesProps) {
  const { left, right } = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const pager = useRef<ScrollView>(null);
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const [heights, setHeights] = useState<number[]>([]);
  const spreads = useMemo(
    () =>
      blocks.every((_, i) => heights[i] !== undefined) ? paginate(blocks, heights, limit) : [],
    [blocks, heights, limit],
  );
  const last = spreads.length - 1;
  const physical = useCallback(
    (index: number) => (look.rtl ? last - index : index),
    [last, look.rtl],
  );
  const turn = useCallback(
    (index: number, animated: boolean, block?: number) => {
      if (!spreads[index]) return;
      anchorRef.current = block ?? spreads[index].start;
      setPage(index);
      pager.current?.scrollTo({ x: physical(index) * width, animated });
      scroll.current?.scrollTo({ y: 0, animated: false });
    },
    [anchorRef, physical, scroll, spreads, width],
  );

  useLayoutEffect(() => {
    if (!width || !spreads.length) return;
    const show = (block: number) => {
      turn(
        spreads.findIndex(({ end }) => block < end),
        false,
        block,
      );
    };
    focusRef.current = show;
    show(anchorRef.current);
    return () => {
      focusRef.current = null;
    };
  }, [anchorRef, focusRef, spreads, turn, width]);

  // Measure at the final column width. The SDK uses each block's local y for verse focus.
  function column(start: number, end: number) {
    return (
      <View style={{ width: (width - GUTTER) / 2 }}>
        {paragraphs.slice(start, end).map((paragraph, i) => (
          <View
            key={start + i}
            onLayout={(event) => {
              const { height, y } = event.nativeEvent.layout;
              const index = start + i;
              if (spreads.length) report(index, y, height);
              if (heights[index] === height) return;
              setHeights((current) => {
                const next = current.slice();
                next[index] = height;
                return next;
              });
            }}
          >
            {cloneElement(paragraph, { onBlockLayout: undefined })}
          </View>
        ))}
      </View>
    );
  }

  function arrow(next: boolean) {
    const disabled = next ? page === last : page === 0;
    const Chevron = next !== look.rtl ? ChevronRight : ChevronLeft;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={next ? 'Next spread' : 'Previous spread'}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => turn(page + (next ? 1 : -1), !reduceMotion)}
        className="h-11 w-11 shrink-0 items-center justify-center rounded-full active:bg-muted motion-safe:active:scale-[0.97]"
      >
        <Chevron size={20} color={look.ink} opacity={disabled ? 0.22 : 0.85} />
      </Pressable>
    );
  }

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{
        direction: look.rtl ? 'rtl' : 'ltr',
        ...spreadInsets(left, right),
        opacity: spreads.length ? 1 : 0,
      }}
    >
      {width > GUTTER && !spreads.length && column(0, paragraphs.length)}
      {spreads.length > 0 && (
        <ScrollView
          horizontal
          pagingEnabled
          directionalLockEnabled
          ref={pager}
          contentContainerStyle={{ direction: look.rtl ? 'rtl' : 'ltr' }}
          showsHorizontalScrollIndicator={false}
          style={{ direction: 'ltr', height: Math.max(limit, spreads[page]?.height ?? 0) }}
          onMomentumScrollEnd={({ nativeEvent }) => {
            const index = physical(Math.round(nativeEvent.contentOffset.x / width));
            if (index !== page) turn(index, false);
          }}
        >
          {spreads.map(({ start, split, end }, i) => (
            <View
              key={start}
              accessibilityElementsHidden={page !== i}
              style={{ width, flexDirection: 'row', alignItems: 'flex-start', gap: GUTTER }}
            >
              {column(start, split)}
              {column(split, end)}
            </View>
          ))}
        </ScrollView>
      )}
      {last > 0 && (
        <View className="mb-10 mt-3 flex-row items-center justify-center gap-3">
          {arrow(false)}
          <Text
            accessibilityLabel={`Spread ${page + 1} of ${last + 1}`}
            style={{
              ...look.labelFace,
              color: look.ink,
              fontSize: 14,
              fontVariant: ['tabular-nums'],
              minWidth: 56,
              textAlign: 'center',
            }}
          >
            {page + 1} / {last + 1}
          </Text>
          {arrow(true)}
        </View>
      )}
    </View>
  );
}

type Size = { width: number; height: number };
function fitsSpread({ width, height }: Size) {
  return width >= 720 && height >= 440;
}

export function useSpreadToolbar(width: number, height: number) {
  const { top, left, right } = useSafeAreaInsets();
  if (Platform.OS !== 'ios' || !fitsSpread({ width, height: height - top })) return;

  const { marginLeft, marginRight } = spreadInsets(left, right);
  const outer = Math.max(0, (width - SPREAD_MAX_WIDTH) / 2) + READER_MARGIN;
  const textWidth = width - 2 * outer - marginLeft - marginRight;
  return {
    row: { paddingStart: outer + marginLeft, paddingEnd: outer + marginRight },
    chapter: { maxWidth: (textWidth - GUTTER) / 2, marginEnd: 'auto' },
  };
}

export function useReaderPages(
  scroll: RefObject<ScrollView | null>,
  layouts: RefObject<{ key: string | null; byIndex: Map<number, { y: number; height: number }> }>,
  passageKey: string | null,
) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const wide = fitsSpread(size);
  const anchor = useRef(0);
  const pendingRestore = useRef(0);
  const focus = useRef<((index: number) => void) | null>(null);
  useLayoutEffect(() => {
    anchor.current = 0;
    pendingRestore.current = 0;
  }, [passageKey]);
  const restore = useCallback(
    (index: number, top: number) => {
      if (index > 0 && pendingRestore.current === index) {
        pendingRestore.current = 0;
        scroll.current?.scrollTo({ y: top, animated: false });
      }
    },
    [scroll],
  );
  return {
    wide,
    focus,
    restore,
    onLayout({ nativeEvent: { layout } }: LayoutChangeEvent) {
      if (Platform.OS !== 'ios') return;
      if (layout.width === size.width && layout.height === size.height) return;
      if (wide !== fitsSpread(layout)) pendingRestore.current = wide ? anchor.current : 0;
      setSize({ width: layout.width, height: layout.height });
    },
    onScroll({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
      // Capture the visible paragraph before unfolding changes its line breaks.
      if (
        wide ||
        nativeEvent.layoutMeasurement.width !== size.width ||
        layouts.current.key !== passageKey
      )
        return;
      let first = Infinity;
      for (const [index, { y, height }] of layouts.current.byIndex) {
        if (y + height > nativeEvent.contentOffset.y + 1) first = Math.min(first, index);
      }
      if (Number.isFinite(first)) anchor.current = first;
    },
    render: !wide
      ? undefined
      : (paragraphs: Paragraph[], blocks: Block[], look: PassageLook, report: Report) => {
          return (
            <Pages
              paragraphs={paragraphs}
              blocks={blocks}
              look={look}
              report={report}
              limit={size.height - 112}
              anchor={anchor}
              focus={focus}
              scroll={scroll}
            />
          );
        },
  };
}
