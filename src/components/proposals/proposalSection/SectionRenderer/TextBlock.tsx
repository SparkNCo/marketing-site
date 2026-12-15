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
      <p className="text-body leading-relaxed text-text/85">
        {block.content}
      </p>
    );
  }

  return (
    <textarea
      value={block.content}
      onChange={(e) => handleChange(e.target.value)}
      className="w-full rounded-none border border-base/30 bg-white p-3 text-smalltext text-text"
      rows={4}
    />
  );
}