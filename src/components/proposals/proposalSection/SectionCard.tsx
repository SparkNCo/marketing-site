import SectionRenderer from "./SectionRenderer/SectionRenderer";

export default function SectionCard({
  key,
  localData,
  setLocalData,
  isEditing,
}: any) {
  return (
    <div className="border-t-2 border-foreground/20 bg-background p-6 text-body text-foreground">
      <SectionRenderer
        sectionKey={key}
        data={localData}
        setData={setLocalData}
        isEditing={isEditing}
      />
    </div>
  );
}
