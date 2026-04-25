import type { ReactNode } from "react";

type Props = {
  title: string;
  description: string;
  actions?: ReactNode;
};

export function ShellHeader({ title, description, actions }: Props) {
  return (
    <header className="shell-header">
      <div>
        <span className="eyebrow">Form Platform Admin</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions && <div className="shell-header__actions">{actions}</div>}
    </header>
  );
}
