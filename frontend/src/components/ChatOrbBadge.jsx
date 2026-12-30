import { usePrefersReducedMotion } from "../utils/webgl";

function ChatOrbBadge() {
  const reducedMotion = usePrefersReducedMotion();
  return (
    <div
      className={`chat-orb-badge${reducedMotion ? " reduced-motion" : ""}`}
      aria-hidden="true"
    >
      <span className="chat-orb-ring" />
      <span className="chat-orb-core" />
    </div>
  );
}

export default ChatOrbBadge;
