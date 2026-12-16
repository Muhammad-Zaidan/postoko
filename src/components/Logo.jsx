// Etalase mark: a shop window with a scalloped awning.
export default function Logo({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" dangerouslySetInnerHTML={{ __html: '<defs><linearGradient id="eg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fb923c"/><stop offset=".55" stop-color="#f15a24"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#eg)"/><path d="M14 15h36l3 9H11z" fill="#fff"/><path d="M11 24a5.3 5.3 0 0 0 10.5 0a5.3 5.3 0 0 0 10.5 0a5.3 5.3 0 0 0 10.5 0a5.3 5.3 0 0 0 10.5 0z" fill="#fff"/><path d="M24 15l-2.5 9M32 15v9M40 15l2.5 9" stroke="#f15a24" stroke-width="2.2" opacity=".55"/><path fill="#fff" fill-rule="evenodd" d="M15 32h34v18a2 2 0 0 1-2 2H17a2 2 0 0 1-2-2zM19 36v8h13v-8zM36 37v15h8V37z"/>' }} />
  );
}
