export default function TextBlock({
  block,
  index,
  data,
  setData,
  isEditing,
}: any) {
  const handleChange = (value: string) => {
    const updated = [...data];
    updated[index] = { ...block, content: value };
    setData(updated);
  };

  if (!isEditing) {
    return (
      <p className="text-body leading-relaxed text-foreground/85">
        {block.content}
      </p>
    );
  }

  return (
    <textarea
      value={block.content}
      onChange={(e) => handleChange(e.target.value)}
      className="w-full rounded-none border border-foreground/30 bg-secondary p-3 text-smalltext text-[#0d0d0e]"
      rows={4}
    />
  );
}