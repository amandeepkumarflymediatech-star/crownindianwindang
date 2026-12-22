export function JsonLd({ items }: { items: unknown[] }) {
  if (!items || items.length === 0) return null;
  return (
    <>
      {items.map((schema, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  );
}
