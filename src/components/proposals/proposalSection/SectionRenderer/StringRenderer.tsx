export default function StringRenderer({ data, setData, isEditing }: any) {
  if (isEditing) {
    return (
      <textarea
        className="w-full border-none bg-transparent p-3 text-base outline-none focus:outline-none"
        value={data || ""}
        onChange={(e) => setData(e.target.value)}
      />
    );
  }

  return (
    <p className="text-body leading-relaxed text-text/85">
      {data}
    </p>
  );
}