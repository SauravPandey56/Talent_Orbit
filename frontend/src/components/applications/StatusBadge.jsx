import { Badge } from "../ui/index.jsx";
import { statusLabel } from "../../utils/format.js";

const TONES = { selected: "good", rejected: "neutral", withdrawn: "neutral", job_closed: "neutral" };

export default function StatusBadge({ status }) {
  return <Badge tone={TONES[status] || "accent"}>{statusLabel(status)}</Badge>;
}
