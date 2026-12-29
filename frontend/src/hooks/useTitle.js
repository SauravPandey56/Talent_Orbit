import { useEffect } from "react";

export default function useTitle(title) {
  useEffect(() => {
    if (!title) return undefined;
    const previous = document.title;
    document.title = `${title} | TalentOrbit`;
    return () => { document.title = previous; };
  }, [title]);
}
