export function SectionHeading({
  eyebrow,
  title,
  text,
  align = "left",
  as: Tag = "h2",
  id,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  align?: "left" | "center";
  as?: "h1" | "h2";
  id?: string;
}) {
  const center = align === "center";
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <Tag id={id} className={`mt-3 text-[2.25rem] sm:text-[2.75rem] lg:text-[3.1rem] ${center ? "" : ""}`}>
        {title}
      </Tag>
      {text && <p className={`mt-5 text-lg text-slate ${center ? "mx-auto" : ""} max-w-xl`}>{text}</p>}
    </div>
  );
}
