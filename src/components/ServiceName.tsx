import { Fragment } from "react";

// Cormorant's "+" is small and sits low; Jost's matches the serif capitals.
export default function ServiceName({ name }: { name: string }) {
  return name.split("+").map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <span className="font-sans font-light">+</span>}
      {part}
    </Fragment>
  ));
}
