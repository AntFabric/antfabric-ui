/**
 * The loading of an EmojiPicker's lazy set, apart from `emoji.ts` so that file (and `@antfabric/ui-core/emoji-data`, which reads it) stays free of
 * React and loads under any condition, a React Server Component's included.
 */
import { useEffect, useRef, useState } from "react";
import type { EmojiItem, EmojiSource } from "./emoji";

/**
 * The emoji a picker lists from its `emojis`: a set as it is, or, for a loader, nothing and `loading` until the loader's promise settles (a
 * loader that fails leaves the set empty, so the picker says nothing matched). The loader is called once, after the first render, so a
 * server render draws the loading state; a new function passed on a later render (an inline arrow) is not called again.
 */
export function useEmojiSource(emojis: EmojiSource): { emojis: readonly EmojiItem[]; loading: boolean } {
  const lazy = typeof emojis === "function";
  const [loaded, setLoaded] = useState<readonly EmojiItem[] | null>(null);
  const loader = useRef(emojis);
  loader.current = emojis;
  useEffect(() => {
    const load = loader.current;
    if (typeof load !== "function" || loaded) return;
    let live = true;
    load().then(
      (set) => live && setLoaded(set),
      () => live && setLoaded([]),
    );
    return () => {
      live = false;
    };
    // Called once a loader is given, not again for a new function on a later render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lazy]);
  if (!lazy) return { emojis, loading: false };
  return { emojis: loaded ?? [], loading: loaded === null };
}
