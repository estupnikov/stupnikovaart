// Coordinates are relative to the centre of the fitted painting.
export function inspectPainting(label, src, region) {
  const d = document.createElement("dialog");
  d.className = "viewer";
  d.setAttribute("aria-label", label);
  d.innerHTML =
    '<div class="vbar"><span></span><button aria-label="Zoom out">−</button><button aria-label="Fit painting">Fit</button><button aria-label="Zoom in">+</button><button aria-label="Close">×</button></div><div class="stage" tabindex="0" aria-label="Zoom with plus or minus. Drag or use arrow keys to move."><img draggable="false" alt=""></div>';
  const stage = d.lastElementChild,
    img = stage.firstElementChild;
  d.querySelector("span").textContent = label;
  img.alt = label;
  const [minus, fit, plus, close] = d.querySelectorAll("button");
  const points = new Map();
  let x = 0,
    y = 0,
    z = 1,
    w = 0,
    h = 0,
    tap = null,
    start = null;
  const clamp = (n, m) => Math.max(-m, Math.min(m, n));
  function render() {
    x = clamp(x, Math.max(0, (w * z - stage.clientWidth) / 2));
    y = clamp(y, Math.max(0, (h * z - stage.clientHeight) / 2));
    img.style.transform =
      "translate(-50%,-50%) translate(" + x + "px," + y + "px) scale(" + z + ")";
    stage.classList.toggle("magnified", z > 1);
  }
  function layoutImage() {
    if (!img.naturalWidth) return;
    const factor = Math.min(
      stage.clientWidth / img.naturalWidth,
      stage.clientHeight / img.naturalHeight,
    );
    w = img.naturalWidth * factor;
    h = img.naturalHeight * factor;
    img.style.width = w + "px";
    img.style.height = h + "px";
    render();
  }
  function scale(n, a = 0, b = 0) {
    const next = Math.max(1, Math.min(8, n));
    x = a + ((x - a) * next) / z;
    y = b + ((y - b) * next) / z;
    z = next;
    render();
  }
  minus.onclick = () => scale(z / 1.5);
  plus.onclick = () => scale(z * 1.5);
  fit.onclick = () => scale(1);
  close.onclick = () => d.close();
  d.onkeydown = (e) => {
    switch (e.key) {
      case "+":
      case "=":
        scale(z * 1.5);
        break;
      case "-":
        scale(z / 1.5);
        break;
      case "0":
        scale(1);
        break;
      case "ArrowLeft":
        x += 65;
        break;
      case "ArrowRight":
        x -= 65;
        break;
      case "ArrowUp":
        y += 65;
        break;
      case "ArrowDown":
        y -= 65;
        break;
      default:
        return;
    }
    e.preventDefault();
    render();
  };
  const pos = (e) => {
    const r = stage.getBoundingClientRect();
    return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2];
  };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  stage.onpointerdown = (e) => {
    if (e.button !== 0 || points.size >= 2) return;
    stage.setPointerCapture(e.pointerId);
    points.set(e.pointerId, pos(e));
    start = points.size === 1 ? pos(e) : null;
    if (!start) tap = null;
  };
  stage.onpointermove = (e) => {
    const a = points.get(e.pointerId);
    if (!a) return;
    const b = pos(e),
      c = [...points.values()].find((p) => p !== a);
    points.set(e.pointerId, b);
    if (start && dist(start, b) > 7) start = null;
    if (c) {
      const ratio = dist(b, c) / Math.max(1, dist(a, c));
      x += (b[0] - a[0]) / 2;
      y += (b[1] - a[1]) / 2;
      scale(z * ratio, (b[0] + c[0]) / 2, (b[1] + c[1]) / 2);
    } else if (!start) {
      x += b[0] - a[0];
      y += b[1] - a[1];
      render();
    }
  };
  stage.onpointerup = (e) => {
    if (!points.delete(e.pointerId) || !start) return;
    const p = pos(e);
    if (e.pointerType === "mouse" || (tap && e.timeStamp - tap.t < 350 && dist(p, tap.p) < 35)) {
      scale(z > 1 ? 1 : 2.6, ...p);
      tap = null;
    } else tap = { p, t: e.timeStamp };
    start = null;
  };
  stage.onpointercancel = (e) => {
    points.delete(e.pointerId);
    start = tap = null;
  };
  stage.onwheel = (e) => {
    e.preventDefault();
    scale(z * Math.exp(-e.deltaY * 0.002), ...pos(e));
  };
  document.body.append(d);
  d.showModal();
  stage.focus();
  const ro = new ResizeObserver(layoutImage);
  ro.observe(stage);
  d.onclose = () => {
    ro.disconnect();
    d.remove();
  };
  img.onload = () => {
    layoutImage();
    if (region) {
      const [u, v] = region.style.backgroundPosition.split(" ").map((s) => parseFloat(s) / 100);
      z = parseFloat(region.style.backgroundSize) / 100 || 2.75;
      x = (0.5 - u) * w * (z - 1);
      y = (0.5 - v) * h * (z - 1);
      render();
    }
  };
  img.src = src;
}
