import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** New pages open at the top; /#section links wait briefly for that section to render. */
export default function useScrollToLocation() {
  const { pathname, hash } = useLocation();
  // Read, not watched: changing only the query string must not move the page.
  const navigationType = useRef();
  navigationType.current = useNavigationType();

  useEffect(() => {
    if (!hash) {
      if (navigationType.current !== "POP") window.scrollTo?.(0, 0);
      return undefined;
    }
    let attempts = 0;
    let timer;
    const find = () => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) target.scrollIntoView();
      else if (attempts++ < 30) timer = window.setTimeout(find, 100);
    };
    find();
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);
}
