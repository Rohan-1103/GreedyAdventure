import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/** Anchor a new message once. Streaming growth never moves the reader. */
export function useResponseScroll(latestId: string | undefined) {
  const viewport = useRef<HTMLDivElement>(null);
  const anchored = useRef<string | undefined>(undefined);
  const latest = useRef(latestId);
  const [hasMore, setHasMore] = useState(false);

  useLayoutEffect(() => { latest.current = latestId; }, [latestId]);
  useEffect(() => {
    const pane = viewport.current;
    if (!pane) return;
    let frame = 0;
    const measure = () => {
      if (!pane.clientHeight) return;
      const styles = getComputedStyle(pane);
      const padding = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom);
      pane.style.setProperty('--response-height', `${Math.max(0, pane.clientHeight - padding - 16)}px`);
      const target = pane.querySelector<HTMLElement>('[data-latest-message="true"]');
      if (target && latest.current !== anchored.current) {
        pane.scrollTop += target.getBoundingClientRect().top - pane.getBoundingClientRect().top - parseFloat(styles.paddingTop);
        anchored.current = latest.current;
      }
      // Measure real content, excluding the blank space used to anchor short replies.
      const content = target?.querySelector<HTMLElement>('.chat-message-content');
      setHasMore(Boolean(content && content.getBoundingClientRect().bottom > pane.getBoundingClientRect().bottom - 16));
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    const resize = new ResizeObserver(schedule);
    resize.observe(pane);
    const mutation = new MutationObserver(schedule);
    mutation.observe(pane, { subtree: true, childList: true, characterData: true });
    pane.addEventListener('scroll', schedule, { passive: true });
    // Images/videos can change height after their tool result first renders.
    pane.addEventListener('load', schedule, true);
    pane.addEventListener('loadedmetadata', schedule, true);
    schedule();
    return () => { cancelAnimationFrame(frame); resize.disconnect(); mutation.disconnect(); pane.removeEventListener('scroll', schedule); pane.removeEventListener('load', schedule, true); pane.removeEventListener('loadedmetadata', schedule, true); };
  }, []);

  const readMore = () => {
    const pane = viewport.current;
    if (pane) pane.scrollBy({ top: pane.clientHeight * .75, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  return { viewport, hasMore, readMore };
}
