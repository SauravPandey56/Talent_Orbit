import { useState } from "react";
import toast from "react-hot-toast";
import { ConfirmDialog } from "../components/ui/index.jsx";
import { apiErrorMessage } from "../utils/api.js";

/**
 * Runs admin changes one at a time, reports the outcome and reloads the list.
 * `ask` shows a confirmation first; render `dialog` once in the page.
 */
export default function useAdminAction(reload) {
  const [request, setRequest] = useState(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = async (action, success) => {
    setBusy(true);
    try {
      await action();
      toast.success(success);
      await reload();
      return true;
    } catch (error) {
      toast.error(apiErrorMessage(error, "The change could not be made"));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const ask = (next) => { setRequest(next); setOpen(true); };

  const dialog = (
    <ConfirmDialog open={open} title={request?.title || ""} confirmLabel={request?.confirmLabel} busy={busy} onCancel={() => setOpen(false)} onConfirm={async () => { if (await run(request.action, request.success)) setOpen(false); }}>
      {request?.body}
    </ConfirmDialog>
  );
  return { run, ask, busy, dialog };
}
