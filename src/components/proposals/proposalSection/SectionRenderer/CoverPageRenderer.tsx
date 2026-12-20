export default function CoverPageRenderer({ data, setData, isEditing }: any) {
  const entries = Object.entries(data || {});

  const updateField = (key: string, value: string) => {
    setData({
      ...data,
      [key]: value,
    });
  };

  return (
    <div className="border-2 border-text/20">
      <div className="grid grid-cols-2 divide-x divide-y divide-text/20 lg:grid-cols-4">
        {entries.map(([key, value]: any) => {
          return (
            <div key={key} className="flex flex-col gap-2 bg-base p-6">
              <div className="text-sm uppercase tracking-[0.2em] text-accentThree font-bold">
                {key}
              </div>

              {isEditing ? (
                <input
                  className="border-none bg-transparent text-body font-semibold text-base outline-none"
                  value={value || ""}
                  onChange={(e) => updateField(key, e.target.value)}
                />
              ) : (
                <span className="text-body font-semibold text-text">
                  {value}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
