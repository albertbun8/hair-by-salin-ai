// A short message above a step: why the visitor was sent back to it.
export default function BookingNotice({ children }: { children: string }) {
  return (
    <p role="status" className="mb-6 border-l-2 border-gold pl-4">
      {children}
    </p>
  );
}
