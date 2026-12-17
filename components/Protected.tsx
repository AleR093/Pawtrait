// Preview with the watermark on top (.wm in globals.css) and the cheap ways to grab it switched off.
// This only stops casual saving: a screenshot or devtools still works. The watermark is what makes a screenshot unusable for printing.
export default function Protected({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="protect wm" onContextMenu={(e) => e.preventDefault()} onDragStart={(e) => e.preventDefault()}>
      <img src={src} alt={alt} draggable={false} />
    </div>
  );
}
