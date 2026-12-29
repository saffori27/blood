const PALETTE = {
  grass: [0.27, 0.39, 0.28],
  grassLight: [0.37, 0.49, 0.32],
  grassDark: [0.19, 0.31, 0.26],
  path: [0.57, 0.48, 0.34],
  stone: [0.48, 0.5, 0.43],
  stoneLight: [0.65, 0.64, 0.52],
  stoneDark: [0.3, 0.36, 0.32],
  roof: [0.52, 0.28, 0.2],
  roofLight: [0.72, 0.4, 0.23],
  wood: [0.42, 0.3, 0.2],
  leaf: [0.2, 0.39, 0.29],
  leafLight: [0.35, 0.53, 0.32],
  water: [0.25, 0.49, 0.5],
  gold: [0.9, 0.68, 0.31],
  cloth: [0.72, 0.33, 0.23],
};

function shade(color, amount) {
  return color.map((channel) => Math.max(0, Math.min(1, channel * amount)));
}

function appendTriangle(vertices, first, second, third, color, waves = [0, 0, 0]) {
  const points = [first, second, third];
  for (let index = 0; index < points.length; index += 1) {
    const point = points[index];
    vertices.push(point[0], point[1], point[2], color[0], color[1], color[2], waves[index]);
  }
}

function appendQuad(vertices, first, second, third, fourth, color) {
  appendTriangle(vertices, first, second, third, color);
  appendTriangle(vertices, first, third, fourth, color);
}

function appendBox(vertices, x, y, z, width, height, depth, color) {
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  const bottom = y;
  const top = y + height;
  const backLeftBottom = [x - halfWidth, bottom, z - halfDepth];
  const backRightBottom = [x + halfWidth, bottom, z - halfDepth];
  const backRightTop = [x + halfWidth, top, z - halfDepth];
  const backLeftTop = [x - halfWidth, top, z - halfDepth];
  const frontLeftBottom = [x - halfWidth, bottom, z + halfDepth];
  const frontRightBottom = [x + halfWidth, bottom, z + halfDepth];
  const frontRightTop = [x + halfWidth, top, z + halfDepth];
  const frontLeftTop = [x - halfWidth, top, z + halfDepth];

  appendQuad(vertices, backLeftBottom, backRightBottom, backRightTop, backLeftTop, shade(color, 0.72));
  appendQuad(vertices, frontLeftBottom, frontLeftTop, frontRightTop, frontRightBottom, shade(color, 0.9));
  appendQuad(vertices, backLeftBottom, backLeftTop, frontLeftTop, frontLeftBottom, shade(color, 0.8));
  appendQuad(vertices, backRightBottom, frontRightBottom, frontRightTop, backRightTop, shade(color, 0.78));
  appendQuad(vertices, backLeftTop, backRightTop, frontRightTop, frontLeftTop, shade(color, 1.13));
  appendQuad(vertices, backLeftBottom, frontLeftBottom, frontRightBottom, backRightBottom, shade(color, 0.56));
}

function appendPyramid(vertices, x, y, z, width, height, depth, color) {
  const leftBack = [x - width / 2, y, z - depth / 2];
  const rightBack = [x + width / 2, y, z - depth / 2];
  const rightFront = [x + width / 2, y, z + depth / 2];
  const leftFront = [x - width / 2, y, z + depth / 2];
  const peak = [x, y + height, z];
  appendTriangle(vertices, leftBack, rightBack, peak, shade(color, 0.82));
  appendTriangle(vertices, rightBack, rightFront, peak, shade(color, 0.68));
  appendTriangle(vertices, rightFront, leftFront, peak, shade(color, 1.08));
  appendTriangle(vertices, leftFront, leftBack, peak, shade(color, 0.94));
  appendQuad(vertices, leftBack, leftFront, rightFront, rightBack, shade(color, 0.55));
}

function appendRoof(vertices, x, y, z, width, height, depth) {
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  const peakFront = [x, y + height, z + halfDepth];
  const peakBack = [x, y + height, z - halfDepth];
  const leftFront = [x - halfWidth, y, z + halfDepth];
  const rightFront = [x + halfWidth, y, z + halfDepth];
  const leftBack = [x - halfWidth, y, z - halfDepth];
  const rightBack = [x + halfWidth, y, z - halfDepth];
  appendQuad(vertices, leftFront, peakFront, peakBack, leftBack, PALETTE.roof);
  appendQuad(vertices, peakFront, rightFront, rightBack, peakBack, PALETTE.roofLight);
  appendTriangle(vertices, leftFront, rightFront, peakFront, PALETTE.roofLight);
}

function appendTree(vertices, x, z, size) {
  appendBox(vertices, x, 0, z, size * 0.2, size * 0.72, size * 0.2, PALETTE.wood);
  appendPyramid(vertices, x, size * 0.5, z, size, size * 1.15, size, PALETTE.leaf);
  appendPyramid(vertices, x, size * 1.05, z, size * 0.7, size * 0.95, size * 0.7, PALETTE.leafLight);
}

function appendFlag(vertices, x, y, z) {
  appendBox(vertices, x, y, z, 0.07, 1.5, 0.07, PALETTE.wood);
  appendTriangle(
    vertices,
    [x + 0.03, y + 1.42, z],
    [x + 0.95, y + 1.2, z],
    [x + 0.03, y + 0.92, z],
    PALETTE.cloth,
    [0, 1, 0],
  );
}

function buildScene(level, survivorSaved) {
  const vertices = [];

  appendQuad(
    vertices,
    [-24, -0.12, -24],
    [24, -0.12, -24],
    [24, -0.12, 24],
    [-24, -0.12, 24],
    PALETTE.grass,
  );

  for (let x = -14; x <= 14; x += 4) {
    for (let z = -14; z <= 14; z += 4) {
      if ((x + z) % 8 === 0) {
        appendQuad(
          vertices,
          [x, -0.1, z],
          [x + 3.5, -0.1, z],
          [x + 3.5, -0.1, z + 3.5],
          [x, -0.1, z + 3.5],
          PALETTE.grassLight,
        );
      }
    }
  }

  for (let step = 0; step < 5; step += 1) {
    appendBox(vertices, 0, 0, 3.2 + step * 0.72, 1.1, 0.15, 0.62, PALETTE.path);
  }

  appendBox(vertices, 0, 0, 0, 4.1, 1.55, 3.2, PALETTE.stone);
  appendBox(vertices, 0, 0.18, 1.63, 0.78, 1.08, 0.08, PALETTE.wood);
  appendBox(vertices, -1.25, 0.7, 1.65, 0.28, 0.24, 0.1, PALETTE.gold);
  appendBox(vertices, 1.25, 0.7, 1.65, 0.28, 0.24, 0.1, PALETTE.gold);
  appendRoof(vertices, 0, 1.55, 0, 4.75, 1.55, 3.75);
  appendFlag(vertices, 0.1, 3.08, 0);

  appendBox(vertices, -2.75, 0, 1.8, 0.55, 0.95, 0.55, PALETTE.wood);
  appendBox(vertices, -3.1, 0.95, 1.8, 0.14, 1.3, 0.14, PALETTE.wood);
  appendBox(vertices, -0.3, 0, 2.5, 0.45, 0.38, 0.45, PALETTE.stoneDark);

  if (level >= 2) {
    appendBox(vertices, 2.55, 0, -0.55, 1.25, 2.1, 1.25, PALETTE.stoneLight);
    appendRoof(vertices, 2.55, 2.1, -0.55, 1.55, 1.15, 1.55);
    appendFlag(vertices, 2.55, 3.25, -0.55);
    for (let post = 0; post < 5; post += 1) {
      appendBox(vertices, -2.3 + post * 1.15, 0, 3.25, 0.16, 0.65, 0.16, PALETTE.wood);
    }
    appendBox(vertices, 0, 0.5, 3.25, 4.8, 0.12, 0.12, PALETTE.wood);
  }

  if (level >= 3) {
    appendBox(vertices, -3.45, 0, 0, 0.55, 1.45, 5.8, PALETTE.stoneDark);
    appendBox(vertices, 3.45, 0, 0, 0.55, 1.45, 5.8, PALETTE.stoneDark);
    appendBox(vertices, 0, 0, -2.75, 6.9, 1.45, 0.55, PALETTE.stoneDark);
    appendBox(vertices, -3.45, 1.45, 0, 0.65, 0.28, 6.05, PALETTE.stoneLight);
    appendBox(vertices, 3.45, 1.45, 0, 0.65, 0.28, 6.05, PALETTE.stoneLight);
    appendBox(vertices, 0, 1.45, -2.75, 7.05, 0.28, 0.65, PALETTE.stoneLight);
    appendBox(vertices, -2.1, 0, 2.2, 0.8, 0.48, 0.6, PALETTE.wood);
    appendBox(vertices, -2.1, 0.48, 2.2, 0.85, 0.12, 0.65, PALETTE.roofLight);
  }

  if (level >= 4) {
    appendBox(vertices, -3.45, 1.8, -2.75, 0.75, 1.3, 0.75, PALETTE.stone);
    appendBox(vertices, 3.45, 1.8, -2.75, 0.75, 1.3, 0.75, PALETTE.stone);
    appendPyramid(vertices, 0, 1.7, -2.75, 1.2, 2.5, 1.2, PALETTE.gold);
  }

  appendTree(vertices, -6.3, -2.8, 2.15);
  appendTree(vertices, -5.2, 5.4, 1.75);
  appendTree(vertices, 6.1, -3.2, 2.35);
  appendTree(vertices, 5.7, 5.4, 1.8);
  appendTree(vertices, -8.3, 2.1, 1.65);

  appendPyramid(vertices, 5.1, 0, 2.8, 1.25, 0.9, 1, PALETTE.stoneDark);
  appendPyramid(vertices, -5, 0, -5, 1.05, 0.72, 0.9, PALETTE.stoneLight);
  appendBox(vertices, -1.65, 0, 4.7, 0.62, 0.24, 0.48, PALETTE.wood);
  appendBox(vertices, -1.65, 0.24, 4.7, 0.66, 0.12, 0.52, PALETTE.roofLight);

  if (survivorSaved) {
    appendBox(vertices, 1.95, 0, 2.55, 0.48, 0.88, 0.4, PALETTE.cloth);
    appendBox(vertices, 1.95, 0.92, 2.55, 0.39, 0.38, 0.39, PALETTE.gold);
    appendBox(vertices, 1.95, 0.42, 2.77, 0.52, 0.1, 0.1, PALETTE.wood);
  }

  return new Float32Array(vertices);
}

function makeShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || "Unknown shader compilation error";
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

function normalize(vector) {
  const length = Math.hypot(vector[0], vector[1], vector[2]);
  return vector.map((component) => component / length);
}

function cross(first, second) {
  return [
    first[1] * second[2] - first[2] * second[1],
    first[2] * second[0] - first[0] * second[2],
    first[0] * second[1] - first[1] * second[0],
  ];
}

function dot(first, second) {
  return first[0] * second[0] + first[1] * second[1] + first[2] * second[2];
}

function perspective(fieldOfView, aspect, near, far) {
  const scale = 1 / Math.tan(fieldOfView / 2);
  const matrix = new Float32Array(16);
  matrix[0] = scale / aspect;
  matrix[5] = scale;
  matrix[10] = (far + near) / (near - far);
  matrix[11] = -1;
  matrix[14] = (2 * far * near) / (near - far);
  return matrix;
}

function lookAt(eye, target, up) {
  const forward = normalize([eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]]);
  const right = normalize(cross(up, forward));
  const vertical = cross(forward, right);
  return new Float32Array([
    right[0], vertical[0], forward[0], 0,
    right[1], vertical[1], forward[1], 0,
    right[2], vertical[2], forward[2], 0,
    -dot(right, eye), -dot(vertical, eye), -dot(forward, eye), 1,
  ]);
}

function multiply(first, second) {
  const result = new Float32Array(16);
  for (let column = 0; column < 4; column += 1) {
    for (let row = 0; row < 4; row += 1) {
      result[column * 4 + row] =
        first[row] * second[column * 4] +
        first[4 + row] * second[column * 4 + 1] +
        first[8 + row] * second[column * 4 + 2] +
        first[12 + row] * second[column * 4 + 3];
    }
  }
  return result;
}

function pointerDistance(first, second) {
  return Math.hypot(first.x - second.x, first.y - second.y);
}

export function createScene(canvas) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!gl) {
    throw new Error("This browser does not provide WebGL, which Last Haven needs for its 3D scene.");
  }

  const vertexShader = makeShader(gl, gl.VERTEX_SHADER, `
    attribute vec3 aPosition;
    attribute vec3 aColor;
    attribute float aWave;
    uniform mat4 uViewProjection;
    uniform float uTime;
    varying vec3 vColor;
    void main() {
      vec3 position = aPosition;
      position.z += sin(uTime * 3.2 + position.y * 3.0) * 0.16 * aWave;
      gl_Position = uViewProjection * vec4(position, 1.0);
      vColor = aColor;
    }
  `);
  const fragmentShader = makeShader(gl, gl.FRAGMENT_SHADER, `
    precision mediump float;
    varying vec3 vColor;
    void main() {
      gl_FragColor = vec4(vColor, 1.0);
    }
  `);
  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || "Could not link the 3D scene renderer.");
  }

  const positionLocation = gl.getAttribLocation(program, "aPosition");
  const colorLocation = gl.getAttribLocation(program, "aColor");
  const waveLocation = gl.getAttribLocation(program, "aWave");
  const matrixLocation = gl.getUniformLocation(program, "uViewProjection");
  const timeLocation = gl.getUniformLocation(program, "uTime");
  const buffer = gl.createBuffer();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let vertexCount = 0;
  let shelterLevel = 0;
  let survivorSaved = false;
  let cameraYaw = 0.68;
  let cameraDistance = 15;
  let lastPinchDistance = 0;
  const pointers = new Map();
  let drawPending = false;

  gl.enable(gl.DEPTH_TEST);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(positionLocation);
  gl.vertexAttribPointer(positionLocation, 3, gl.FLOAT, false, 28, 0);
  gl.enableVertexAttribArray(colorLocation);
  gl.vertexAttribPointer(colorLocation, 3, gl.FLOAT, false, 28, 12);
  gl.enableVertexAttribArray(waveLocation);
  gl.vertexAttribPointer(waveLocation, 1, gl.FLOAT, false, 28, 24);
  gl.vertexAttribPointer(positionLocation, 3, gl.FLOAT, false, 28, 0);

  function resize() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(canvas.clientWidth * pixelRatio);
    const height = Math.round(canvas.clientHeight * pixelRatio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      return true;
    }
    return false;
  }

  function draw() {
    drawPending = false;
    if (resize()) {
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    if (canvas.width === 0 || canvas.height === 0) {
      return;
    }

    gl.clearColor(0.16, 0.25, 0.22, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const horizontal = Math.cos(0.58) * cameraDistance;
    const eye = [
      Math.sin(cameraYaw) * horizontal,
      Math.sin(0.58) * cameraDistance + 1.5,
      Math.cos(cameraYaw) * horizontal,
    ];
    const projection = perspective(0.72, canvas.width / canvas.height, 0.1, 100);
    const view = lookAt(eye, [0, 1.1, 0], [0, 1, 0]);
    gl.uniformMatrix4fv(matrixLocation, false, multiply(projection, view));
    gl.uniform1f(timeLocation, performance.now() / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, vertexCount);
    if (!reducedMotion.matches && document.visibilityState === "visible") {
      requestDraw();
    }
  }

  function requestDraw() {
    if (!drawPending) {
      drawPending = true;
      window.requestAnimationFrame(draw);
    }
  }

  function setShelter(level, saved) {
    if (level === shelterLevel && saved === survivorSaved) {
      return;
    }
    shelterLevel = level;
    survivorSaved = saved;
    const vertices = buildScene(level, saved);
    vertexCount = vertices.length / 7;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    requestDraw();
  }

  canvas.addEventListener("pointerdown", (event) => {
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    canvas.setPointerCapture(event.pointerId);
    if (pointers.size === 2) {
      const [first, second] = [...pointers.values()];
      lastPinchDistance = pointerDistance(first, second);
    }
  });

  canvas.addEventListener("pointermove", (event) => {
    const previous = pointers.get(event.pointerId);
    if (!previous) {
      return;
    }

    const next = { x: event.clientX, y: event.clientY };
    if (pointers.size === 1) {
      cameraYaw += (next.x - previous.x) * 0.008;
    } else if (pointers.size >= 2) {
      pointers.set(event.pointerId, next);
      const [first, second] = [...pointers.values()];
      const distance = pointerDistance(first, second);
      cameraDistance = Math.max(9, Math.min(23, cameraDistance + (lastPinchDistance - distance) * 0.025));
      lastPinchDistance = distance;
      requestDraw();
      return;
    }
    pointers.set(event.pointerId, next);
    requestDraw();
  });

  function releasePointer(event) {
    pointers.delete(event.pointerId);
    if (pointers.size < 2) {
      lastPinchDistance = 0;
    }
  }

  canvas.addEventListener("pointerup", releasePointer);
  canvas.addEventListener("pointercancel", releasePointer);
  canvas.addEventListener("wheel", (event) => {
    event.preventDefault();
    cameraDistance = Math.max(9, Math.min(23, cameraDistance + event.deltaY * 0.01));
    requestDraw();
  }, { passive: false });
  window.addEventListener("resize", requestDraw);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      requestDraw();
    }
  });

  setShelter(1, false);
  requestDraw();

  return { setShelter };
}
