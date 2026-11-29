import {
  Pencil,
  Save,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { Button } from "../../ui/button";

type DbUser = {
  role?: string;
};

type SectionHeaderProps = Readonly<{
  title: string;
  isOpen: boolean;
  toggleOpen: () => void;
  isEditing: boolean;
  toggleEdit: () => void;
  dbUser?: DbUser | null;
}>;

export default function SectionHeader({
  title,
  isOpen,
  toggleOpen,
  isEditing,
  toggleEdit,
  dbUser,
}: SectionHeaderProps) {
  const handleEditClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    toggleEdit();
  };

  return (
    <button
      type="button"
      onClick={toggleOpen}
      className="flex w-full cursor-pointer items-center justify-between bg-background p-4 text-left text-foreground"
    >
      <div className="flex items-center gap-3">
        <h2 className="text-body font-semibold text-foreground">{title}</h2>
      </div>

      <div className="flex flex-row gap-6 text-foreground ">
        {isOpen && dbUser?.role === "admin" && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleEditClick}
            className="flex items-center gap-2 "
          >
            {isEditing ? (
              <>
                <Save className="h-4 w-4" /> Save
              </>
            ) : (
              <>
                <Pencil className="h-4 w-4" /> Edit
              </>
            )}
          </Button>
        )}
        {isOpen ? (
          <ChevronRight className="h-6 w-6 text-foreground" />
        ) : (
          <ChevronDown className="h-6 w-6 text-foreground" />
        )}
      </div>
    </button>
  );
}
