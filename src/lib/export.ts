export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export function exportChart(chart: SVGSVGElement) {
  const svg = chart.cloneNode(true) as SVGSVGElement;
  svg.querySelector("[data-cursor]")?.remove();
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  svg.setAttribute("width", "1200");
  svg.setAttribute("height", "520");
  download(
    new Blob([new XMLSerializer().serializeToString(svg)], {
      type: "image/svg+xml",
    }),
    "smartbank-revenue.svg",
  );
}
export function exportReceipt(headline: string, rows: [string, string][]) {
  const canvas = document.createElement("canvas");
  canvas.width = 1800;
  canvas.height = 3 * (144 + rows.length * 42);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(3, 3);
  ctx.fillStyle = "#1e3a8a";
  ctx.font = "bold 20px Arial";
  ctx.fillText("SmartBank", 24, 36);
  ctx.fillStyle = "#101f38";
  ctx.font = "bold 34px Arial";
  ctx.fillText(headline, 24, 89, 555);
  rows.forEach(([k, v], i) => {
    const y = 136 + i * 42;
    ctx.font = "16px Arial";
    ctx.fillStyle = "#465871";
    ctx.textAlign = "left";
    ctx.fillText(k, 24, y);
    ctx.font = "bold 16px Arial";
    ctx.fillStyle = "#101f38";
    ctx.textAlign = "right";
    ctx.fillText(v, 576, y, 415);
  });
  canvas.toBlob((blob) => {
    if (blob) download(blob, "smartbank-receipt.png");
  });
}
