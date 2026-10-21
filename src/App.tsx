import AccessPanel from "./AccessPanel"
import DesignD from "./designs/DesignD"
import { useCopyGen } from "./lib/copyGen"

/** Production-facing UI: only the approved Quiet Writing Desk design. */
export default function App() {
  const copy = useCopyGen()
  return <><AccessPanel /><DesignD c={copy} /></>
}
