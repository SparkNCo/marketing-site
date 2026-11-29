import { Lock } from "lucide-react";
import LoginRequiredModal from "../headerComponents/LoginRequireModal";

export const LoginRequire = () => {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl -mt-24 items-center px-6 font-body sm:-mt-[6.5rem]">
      <div className="w-full space-y-6 border-2 border-primary/60 p-6 md:p-8">
        <Lock className="size-10 text-primary" />
        <header className="space-y-3">
          <p className="text-sm uppercase tracking-[0.2em] text-primary">Proposal</p>
          <h1 className="text-heading1 font-bold leading-tight text-foreground md:text-[48px]">
            Login required
          </h1>
          <p className="text-body text-foreground/85">
            Sign in or create an account to view and edit this proposal.
          </p>
        </header>
        <LoginRequiredModal />
      </div>
    </div>
  );
};
