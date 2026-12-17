import { useEffect } from "react";

export default function useWarnOnUnsavedChanges(isDirty) {
  useEffect(() => {
    if (!isDirty) return undefined;
    const warn = (event) => { event.preventDefault(); event.returnValue = ""; };
    const confirmInternalNavigation = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.("a[href]");
      if (!link || link.target || link.origin !== window.location.origin || link.hash && link.pathname === window.location.pathname) return;
      if (!window.confirm("You have unsaved changes. Leave this page?")) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", confirmInternalNavigation, true);
    return () => { window.removeEventListener("beforeunload", warn); document.removeEventListener("click", confirmInternalNavigation, true); };
  }, [isDirty]);
}
