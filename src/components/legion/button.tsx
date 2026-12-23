import s from "./button.module.css";

type Props = {
  href: string;
  tone: "solid" | "line";
  children: React.ReactNode;
};

export default function Button({ href, tone, children }: Props) {
  const away = href.startsWith("http");
  return (
    <a
      className={s.button}
      data-tone={tone}
      href={href}
      target={away ? "_blank" : undefined}
      rel={away ? "noreferrer" : undefined}
    >
      {children}
    </a>
  );
}
