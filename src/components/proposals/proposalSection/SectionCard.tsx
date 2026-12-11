import SectionRenderer from "./SectionRenderer/SectionRenderer";

export default function SectionCard({
  key,
  localData,
  setLocalData,
  isEditing,
}: any) {
  return (
    <div className="border-t-2 border-text/20 bg-base p-6 text-body text-text">
      <SectionRenderer
        sectionKey={key}
        data={localData}
        setData={setLocalData}
        isEditing={isEditing}
      />
    </div>
  );
}
