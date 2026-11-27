import {
  AmbientLight, CanvasTexture, CircleGeometry, DirectionalLight, ExtrudeGeometry, Group, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera, PlaneGeometry, Scene, Shape,
  SRGBColorSpace, WebGLRenderer,
} from "three";

export type PreviewStage = "waiting" | "preparing" | "ready";

export type TicketScene = {
  setStage: (stage: PreviewStage) => void;
  setVisible: (visible: boolean) => void;
  dispose: () => void;
};

const ticketWidth = 2.2;
const ticketHeight = 3.05;
const depth = 0.064;
const orange = "#ff6b35";
const green = "#166534";
const ink = "#18212c";
const restX = -0.10;
const restY = -0.34;
const restZ = 0.12;
const pulseDuration = 560;

function ticketOutline() {
  const x = ticketWidth / 2;
  const y = ticketHeight / 2;
  const radius = 0.13;
  const notch = 0.145;
  const notchY = -0.38;
  const shape = new Shape();
  shape.moveTo(-x + radius, y);
  shape.lineTo(x - radius, y);
  shape.quadraticCurveTo(x, y, x, y - radius);
  shape.lineTo(x, notchY + notch);
  shape.quadraticCurveTo(x - notch * 1.85, notchY, x, notchY - notch);
  shape.lineTo(x, -y + radius);
  shape.quadraticCurveTo(x, -y, x - radius, -y);
  shape.lineTo(-x + radius, -y);
  shape.quadraticCurveTo(-x, -y, -x, -y + radius);
  shape.lineTo(-x, notchY - notch);
  shape.quadraticCurveTo(-x + notch * 1.85, notchY, -x, notchY + notch);
  shape.lineTo(-x, y - radius);
  shape.quadraticCurveTo(-x, y, -x + radius, y);
  shape.closePath();
  return shape;
}

function paintTicket(ctx: CanvasRenderingContext2D, code: string, stage: PreviewStage) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const ready = stage === "ready";
  ctx.clearRect(0, 0, width, height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = ink;
  ctx.font = "bold 48px system-ui, sans-serif";
  ctx.fillText("Biply.", width / 2, 62);
  ctx.fillStyle = ready ? "#e9f8ed" : "#fff1e9";
  ctx.fillRect(30, 105, width - 60, 95);
  ctx.fillStyle = ready ? green : ink;
  ctx.font = "bold 53px system-ui, sans-serif";
  ctx.fillText(code, width / 2, 155, width - 66);
  ctx.strokeStyle = "#cbd1d7";
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 8]);
  ctx.beginPath();
  ctx.moveTo(22, 237);
  ctx.lineTo(width - 22, 237);
  ctx.stroke();
  ctx.setLineDash([]);

  const centerX = width / 2;
  const centerY = 315;
  ctx.fillStyle = ready ? green : orange;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 53, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ready ? "#ffffff" : ink;
  ctx.lineWidth = 8;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  if (ready) {
    ctx.moveTo(centerX - 22, centerY);
    ctx.lineTo(centerX - 5, centerY + 16);
    ctx.lineTo(centerX + 26, centerY - 19);
  } else {
    ctx.arc(centerX, centerY, 25, 0, Math.PI * 2);
    ctx.moveTo(centerX, centerY - 14);
    ctx.lineTo(centerX, centerY);
    ctx.lineTo(centerX + 10, centerY + 7);
  }
  ctx.stroke();
}

export function createTicketScene(
  host: HTMLElement,
  code: string,
  initialStage: PreviewStage,
  allowSoftware: boolean,
  onContextLost: () => void,
): TicketScene | null {
  const label = document.createElement("canvas");
  label.width = 320;
  label.height = 450;
  const text = label.getContext("2d");
  if (!text) return null;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
      // Keep the last frame available to the compositor while the render loop is idle.
      preserveDrawingBuffer: true,
      failIfMajorPerformanceCaveat: !allowSoftware,
    });
  } catch {
    return null;
  }

  const canvas = renderer.domElement;
  canvas.className = "receipt-canvas";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);
  const scene = new Scene();
  const camera = new OrthographicCamera(-2, 2, 2, -2, 0.1, 18);
  camera.position.z = 6;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  scene.add(new AmbientLight("#fff6e9", 1.4));
  const keyLight = new DirectionalLight("#ffffff", 1.9);
  keyLight.position.set(-3, 5, 5);
  scene.add(keyLight);

  const shadowShape = new CircleGeometry(1, 20);
  const shadowInk = new MeshBasicMaterial({ color: "#18212c", transparent: true, opacity: 0.10, depthWrite: false });
  const shadow = new Mesh(shadowShape, shadowInk);
  shadow.position.set(0.18, -1.52, -0.8);
  shadow.scale.set(0.86, 0.15, 1);
  scene.add(shadow);

  const ticket = new Group();
  ticket.rotation.set(restX, restY, restZ);
  scene.add(ticket);
  const paperShape = new ExtrudeGeometry(ticketOutline(), {
    depth, curveSegments: 5, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.025, bevelSegments: 1,
  });
  const paper = new MeshStandardMaterial({ color: "#fff8ef", roughness: 0.88 });
  const edge = new MeshStandardMaterial({ color: "#ffb493", roughness: 0.77 });
  ticket.add(new Mesh(paperShape, [paper, edge]));
  const texture = new CanvasTexture(label);
  texture.colorSpace = SRGBColorSpace;
  const printSurface = new PlaneGeometry(ticketWidth - 0.13, ticketHeight - 0.14);
  const printInk = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
  const front = new Mesh(printSurface, printInk);
  front.position.z = depth + 0.037;
  ticket.add(front);

  let visible = true;
  let contextLost = false;
  let stage = initialStage;
  let animating = false;
  let pitch = restX;
  let yaw = restY;
  let lastFrame = 0;
  let pulseStart = -Infinity;

  function draw() {
    if (visible && !contextLost) renderer.render(scene, camera);
  }

  function stop() {
    animating = false;
    renderer.setAnimationLoop(null);
  }

  function snapToRest() {
    pitch = restX;
    yaw = restY;
    pulseStart = -Infinity;
    ticket.rotation.set(restX, restY, restZ);
    ticket.position.y = 0;
  }

  function animate(now: number) {
    if (motion.matches || !visible || contextLost) { stop(); return; }
    const elapsed = Math.max(0, now - pulseStart);
    const remaining = Math.max(0, 1 - elapsed / pulseDuration);
    const pulse = remaining > 0 ? Math.sin(elapsed / pulseDuration * Math.PI) : 0;
    const step = 1 - Math.exp(-Math.min(40, now - lastFrame) / 85);
    lastFrame = now;
    ticket.rotation.x += (pitch - ticket.rotation.x) * step;
    ticket.rotation.y += (yaw - ticket.rotation.y) * step;
    ticket.rotation.z = restZ + pulse * -0.20;
    ticket.position.y = pulse * 0.23;
    draw();
    if (!remaining && Math.abs(ticket.rotation.x - pitch) + Math.abs(ticket.rotation.y - yaw) < 0.004) {
      ticket.rotation.set(pitch, yaw, restZ);
      stop();
      draw();
    }
  }

  function start() {
    if (animating || motion.matches || !visible || contextLost) return;
    animating = true;
    lastFrame = performance.now();
    renderer.setAnimationLoop(animate);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height || contextLost) return;
    const aspect = width / height;
    const halfHeight = Math.max(1.92, 1.28 / aspect);
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    draw();
  }

  function renderStage(next: PreviewStage) {
    paintTicket(text!, code, next);
    texture.needsUpdate = true;
    edge.color.set(next === "ready" ? "#93cda8" : "#ffb493");
  }

  function tilt(event: PointerEvent) {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    const bounds = host.getBoundingClientRect();
    pitch = restX + ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.34;
    yaw = restY + ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.58;
    start();
  }

  function release() {
    pitch = restX;
    yaw = restY;
    start();
  }

  function honorMotion() {
    if (!motion.matches) return;
    stop();
    snapToRest();
    draw();
  }

  function loseContext() {
    contextLost = true;
    stop();
    onContextLost();
  }

  const resizeObserver = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(resize);
  resizeObserver?.observe(host);
  if (!resizeObserver) window.addEventListener("resize", resize);
  motion.addEventListener("change", honorMotion);
  host.addEventListener("pointermove", tilt);
  host.addEventListener("pointerleave", release);
  canvas.addEventListener("webglcontextlost", loseContext);
  renderStage(stage);
  resize();

  return {
    setStage(next) {
      if (stage === next || contextLost) return;
      stage = next;
      renderStage(next);
      if (next === "ready" && visible && !motion.matches) {
        pulseStart = performance.now();
        start();
      } else {
        pulseStart = -Infinity;
        draw();
      }
    },
    setVisible(value) {
      if (visible === value) return;
      visible = value;
      if (visible) draw();
      else { stop(); snapToRest(); }
    },
    dispose() {
      stop();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", resize);
      motion.removeEventListener("change", honorMotion);
      host.removeEventListener("pointermove", tilt);
      host.removeEventListener("pointerleave", release);
      canvas.removeEventListener("webglcontextlost", loseContext);
      paperShape.dispose();
      paper.dispose();
      edge.dispose();
      shadowShape.dispose();
      shadowInk.dispose();
      printSurface.dispose();
      printInk.dispose();
      texture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
