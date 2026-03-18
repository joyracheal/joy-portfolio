import { useEffect, useRef } from 'react';

type DendritesFieldProps = {
  className?: string;
};

type RenderTarget = {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
};

type DoubleTarget = {
  read: RenderTarget;
  write: RenderTarget;
  swap: () => void;
};

const BASE_VERTEX = `
attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const ADVECTION_FRAGMENT = `
precision mediump float;
varying vec2 v_uv;

uniform sampler2D u_source;
uniform sampler2D u_velocity;
uniform vec2 u_texelSize;
uniform float u_dt;
uniform float u_dissipation;
uniform float u_velocityMode;

vec2 decodeVelocity(vec4 c) {
  return c.xy * 2.0 - 1.0;
}

vec4 encodeVelocity(vec2 v) {
  return vec4(v * 0.5 + 0.5, 0.0, 1.0);
}

void main() {
  vec2 velocity = decodeVelocity(texture2D(u_velocity, v_uv));
  vec2 coord = v_uv - u_dt * velocity * u_texelSize * 52.0;

  if (u_velocityMode > 0.5) {
    vec2 srcVel = decodeVelocity(texture2D(u_source, coord));
    srcVel *= u_dissipation;
    gl_FragColor = encodeVelocity(srcVel);
  } else {
    vec4 src = texture2D(u_source, coord);
    gl_FragColor = vec4(src.rgb * u_dissipation, 1.0);
  }
}
`;

const SPLAT_FRAGMENT = `
precision mediump float;
varying vec2 v_uv;

uniform sampler2D u_target;
uniform vec2 u_point;
uniform vec2 u_force;
uniform vec3 u_color;
uniform float u_radius;
uniform float u_velocityMode;

vec2 decodeVelocity(vec4 c) {
  return c.xy * 2.0 - 1.0;
}

vec4 encodeVelocity(vec2 v) {
  return vec4(v * 0.5 + 0.5, 0.0, 1.0);
}

void main() {
  vec2 p = v_uv - u_point;
  p.x *= 1.0;
  float falloff = exp(-dot(p, p) / max(u_radius, 0.00001));

  if (u_velocityMode > 0.5) {
    vec2 current = decodeVelocity(texture2D(u_target, v_uv));
    vec2 nextVel = current + u_force * falloff;
    nextVel = clamp(nextVel, vec2(-1.6), vec2(1.6));
    gl_FragColor = encodeVelocity(nextVel);
  } else {
    vec3 current = texture2D(u_target, v_uv).rgb;
    vec3 nextColor = current + u_color * falloff;
    gl_FragColor = vec4(nextColor, 1.0);
  }
}
`;

const CURL_FRAGMENT = `
precision mediump float;
varying vec2 v_uv;

uniform sampler2D u_velocity;
uniform vec2 u_texelSize;

vec2 decodeVelocity(vec4 c) {
  return c.xy * 2.0 - 1.0;
}

void main() {
  float L = decodeVelocity(texture2D(u_velocity, v_uv - vec2(u_texelSize.x, 0.0))).y;
  float R = decodeVelocity(texture2D(u_velocity, v_uv + vec2(u_texelSize.x, 0.0))).y;
  float T = decodeVelocity(texture2D(u_velocity, v_uv + vec2(0.0, u_texelSize.y))).x;
  float B = decodeVelocity(texture2D(u_velocity, v_uv - vec2(0.0, u_texelSize.y))).x;
  float curl = R - L - T + B;
  gl_FragColor = vec4(curl * 0.5 + 0.5, 0.0, 0.0, 1.0);
}
`;

const VORTICITY_FRAGMENT = `
precision mediump float;
varying vec2 v_uv;

uniform sampler2D u_velocity;
uniform sampler2D u_curl;
uniform vec2 u_texelSize;
uniform float u_curlStrength;
uniform float u_dt;

vec2 decodeVelocity(vec4 c) {
  return c.xy * 2.0 - 1.0;
}

vec4 encodeVelocity(vec2 v) {
  return vec4(v * 0.5 + 0.5, 0.0, 1.0);
}

float readCurl(vec2 uv) {
  return texture2D(u_curl, uv).r * 2.0 - 1.0;
}

void main() {
  float L = abs(readCurl(v_uv - vec2(u_texelSize.x, 0.0)));
  float R = abs(readCurl(v_uv + vec2(u_texelSize.x, 0.0)));
  float T = abs(readCurl(v_uv + vec2(0.0, u_texelSize.y)));
  float B = abs(readCurl(v_uv - vec2(0.0, u_texelSize.y)));

  float C = readCurl(v_uv);

  vec2 force = 0.5 * vec2(T - B, R - L);
  force /= max(length(force), 0.0001);
  force *= u_curlStrength * C;

  vec2 velocity = decodeVelocity(texture2D(u_velocity, v_uv));
  velocity += force * u_dt;
  velocity = clamp(velocity, vec2(-1.7), vec2(1.7));
  gl_FragColor = encodeVelocity(velocity);
}
`;

const DENDRITIC_FRAGMENT = `
precision mediump float;
varying vec2 v_uv;

uniform sampler2D u_dye;
uniform sampler2D u_velocity;
uniform vec2 u_texelSize;
uniform float u_time;
uniform float u_activity;

vec2 decodeVelocity(vec4 c) {
  return c.xy * 2.0 - 1.0;
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec3 c = texture2D(u_dye, v_uv).rgb;
  vec3 n = texture2D(u_dye, v_uv + vec2(0.0, u_texelSize.y)).rgb;
  vec3 s = texture2D(u_dye, v_uv - vec2(0.0, u_texelSize.y)).rgb;
  vec3 e = texture2D(u_dye, v_uv + vec2(u_texelSize.x, 0.0)).rgb;
  vec3 w = texture2D(u_dye, v_uv - vec2(u_texelSize.x, 0.0)).rgb;

  vec3 lap = (n + s + e + w - 4.0 * c);

  vec2 vel = decodeVelocity(texture2D(u_velocity, v_uv));
  float flow = length(vel);

  float branchNoise = hash(v_uv * 460.0 + vec2(u_time * 0.12, -u_time * 0.15));
  float edge = smoothstep(0.01, 0.16, dot(abs(lap), vec3(0.333)) + flow * 0.32);
  float filaments = smoothstep(0.53, 0.97, branchNoise + edge * 0.7);

  float growth = filaments * u_activity * 0.1;
  vec3 pA = vec3(0.94, 0.73, 0.46);
  vec3 pB = vec3(0.58, 0.78, 0.93);
  vec3 pC = vec3(0.91, 0.62, 0.84);
  vec3 neuronColor = mix(pA, pB, smoothstep(0.2, 0.85, branchNoise));
  neuronColor = mix(neuronColor, pC, smoothstep(0.12, 0.6, flow));
  vec3 branchColor = neuronColor * growth;

  float persistence = mix(0.962, 0.992, clamp(u_activity, 0.0, 1.0));

  vec3 nextColor = c;
  nextColor += lap * 0.2;
  nextColor += branchColor;
  nextColor *= persistence;
  nextColor = clamp(nextColor, 0.0, 1.0);

  gl_FragColor = vec4(nextColor, 1.0);
}
`;

const COMPOSITE_FRAGMENT = `
precision mediump float;
varying vec2 v_uv;

uniform sampler2D u_dye;
uniform sampler2D u_velocity;

vec2 decodeVelocity(vec4 c) {
  return c.xy * 2.0 - 1.0;
}

void main() {
  vec2 vel = decodeVelocity(texture2D(u_velocity, v_uv));
  vec2 uv = clamp(v_uv + vel * 0.038, 0.0, 1.0);

  vec3 dye = texture2D(u_dye, v_uv).rgb;

  float inkMask = clamp(dye.r * 1.18 + dye.g * 0.82, 0.0, 1.0);
  float glowMask = clamp(dye.b * 0.92 + inkMask * 0.26, 0.0, 1.0);
  vec3 c1 = vec3(0.96, 0.76, 0.48);
  vec3 c2 = vec3(0.62, 0.80, 0.96);
  vec3 c3 = vec3(0.92, 0.63, 0.86);
  vec3 particles = normalize(c1 * max(dye.r, 0.001) + c2 * max(dye.g, 0.001) + c3 * max(dye.b, 0.001));
  vec3 whitePaper = vec3(1.0);
  vec3 litBase = min(whitePaper + particles * 0.42, vec3(1.0));

  vec3 detail = mix(whitePaper, litBase, inkMask * 0.7 + glowMask * 0.26);
  float alpha = clamp(inkMask * 0.16 + glowMask * 0.19, 0.0, 0.32);

  gl_FragColor = vec4(detail, alpha);
}
`;

function createShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Shader creation failed');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const error = gl.getShaderInfoLog(shader) || 'Shader compile failed';
    gl.deleteShader(shader);
    throw new Error(error);
  }
  return shader;
}

function createProgram(gl: WebGLRenderingContext, vertex: string, fragment: string) {
  const vs = createShader(gl, gl.VERTEX_SHADER, vertex);
  const fs = createShader(gl, gl.FRAGMENT_SHADER, fragment);
  const program = gl.createProgram();
  if (!program) throw new Error('Program creation failed');

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const error = gl.getProgramInfoLog(program) || 'Program link failed';
    gl.deleteProgram(program);
    throw new Error(error);
  }

  return program;
}

function createRenderTarget(gl: WebGLRenderingContext, width: number, height: number) {
  const texture = gl.createTexture();
  if (!texture) throw new Error('Texture creation failed');

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

  const fbo = gl.createFramebuffer();
  if (!fbo) throw new Error('Framebuffer creation failed');

  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

  return { texture, fbo, width, height };
}

function createDoubleTarget(gl: WebGLRenderingContext, width: number, height: number): DoubleTarget {
  const first = createRenderTarget(gl, width, height);
  const second = createRenderTarget(gl, width, height);
  return {
    read: first,
    write: second,
    swap: () => {
      const tmp = first.texture;
      first.texture = second.texture;
      second.texture = tmp;

      const tmpFbo = first.fbo;
      first.fbo = second.fbo;
      second.fbo = tmpFbo;
    },
  };
}

function bindFullscreenQuad(gl: WebGLRenderingContext, program: WebGLProgram, quad: WebGLBuffer) {
  const posLoc = gl.getAttribLocation(program, 'a_position');
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
}

function setViewportForTarget(gl: WebGLRenderingContext, target: RenderTarget | null, canvas: HTMLCanvasElement) {
  if (target) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    gl.viewport(0, 0, target.width, target.height);
    return;
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, canvas.width, canvas.height);
}

export default function DendritesField({ className = '' }: DendritesFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
    });
    if (!gl) return;

    let mounted = true;
    let raf = 0;

    const advectionProgram = createProgram(gl, BASE_VERTEX, ADVECTION_FRAGMENT);
    const splatProgram = createProgram(gl, BASE_VERTEX, SPLAT_FRAGMENT);
    const curlProgram = createProgram(gl, BASE_VERTEX, CURL_FRAGMENT);
    const vorticityProgram = createProgram(gl, BASE_VERTEX, VORTICITY_FRAGMENT);
    const dendriticProgram = createProgram(gl, BASE_VERTEX, DENDRITIC_FRAGMENT);
    const compositeProgram = createProgram(gl, BASE_VERTEX, COMPOSITE_FRAGMENT);

    const quad = gl.createBuffer();
    if (!quad) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,
      1, -1,
      -1, 1,
      -1, 1,
      1, -1,
      1, 1,
    ]), gl.STATIC_DRAW);

    let velocity: DoubleTarget | null = null;
    let dye: DoubleTarget | null = null;
    let curl: RenderTarget | null = null;

    const SIM_DOWNSAMPLE = 2;

    const pointer = {
      x: 0.5,
      y: 0.5,
      dx: 0,
      dy: 0,
      lastClientX: window.innerWidth * 0.5,
      lastClientY: window.innerHeight * 0.5,
      touchStartX: window.innerWidth * 0.5,
      touchStartY: window.innerHeight * 0.5,
      touchMode: 'idle' as 'idle' | 'pending' | 'interact' | 'scroll',
      source: 'none' as 'none' | 'mouse' | 'touch',
      active: false,
      inside: false,
      moved: false,
      lastMoveAt: performance.now(),
    };

    const resetPointerAnchor = (clientX: number, clientY: number) => {
      pointer.x = clientX / Math.max(1, window.innerWidth);
      pointer.y = 1 - clientY / Math.max(1, window.innerHeight);
      pointer.lastClientX = clientX;
      pointer.lastClientY = clientY;
      pointer.dx = 0;
      pointer.dy = 0;
      pointer.moved = false;
    };

    const updatePointer = (
      clientX: number,
      clientY: number,
      movementX: number,
      movementY: number,
      multiplier: number,
      verticalWeight: number = 1
    ) => {
      const nx = clientX / Math.max(1, window.innerWidth);
      const ny = 1 - clientY / Math.max(1, window.innerHeight);

      const minDimension = Math.max(240, Math.min(window.innerWidth, window.innerHeight) * 0.18);
      const scaledDx = Math.max(-0.5, Math.min(0.5, (movementX / minDimension) * multiplier));
      const scaledDy = Math.max(-0.36, Math.min(0.36, (-movementY / minDimension) * multiplier * verticalWeight));

      pointer.dx = scaledDx;
      pointer.dy = scaledDy;
      pointer.x = nx;
      pointer.y = ny;
      pointer.lastClientX = clientX;
      pointer.lastClientY = clientY;
      const motion = Math.hypot(scaledDx, scaledDy);
      pointer.active = motion > 0.002;
      pointer.moved = motion > 0.002;
      if (pointer.active) {
        pointer.lastMoveAt = performance.now();
      }
    };

    const resizeTargets = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(window.innerWidth * dpr));
      const height = Math.max(1, Math.floor(window.innerHeight * dpr));

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      if (velocity && velocity.read.width === Math.max(1, Math.floor(width / SIM_DOWNSAMPLE)) && velocity.read.height === Math.max(1, Math.floor(height / SIM_DOWNSAMPLE))) {
        return;
      }

      if (velocity) {
        gl.deleteTexture(velocity.read.texture);
        gl.deleteTexture(velocity.write.texture);
        gl.deleteFramebuffer(velocity.read.fbo);
        gl.deleteFramebuffer(velocity.write.fbo);
      }
      if (dye) {
        gl.deleteTexture(dye.read.texture);
        gl.deleteTexture(dye.write.texture);
        gl.deleteFramebuffer(dye.read.fbo);
        gl.deleteFramebuffer(dye.write.fbo);
      }
      if (curl) {
        gl.deleteTexture(curl.texture);
        gl.deleteFramebuffer(curl.fbo);
      }

      const simW = Math.max(1, Math.floor(width / SIM_DOWNSAMPLE));
      const simH = Math.max(1, Math.floor(height / SIM_DOWNSAMPLE));

      velocity = createDoubleTarget(gl, simW, simH);
      dye = createDoubleTarget(gl, simW, simH);
      curl = createRenderTarget(gl, simW, simH);

      gl.clearColor(0.5, 0.5, 0.0, 1.0);
      setViewportForTarget(gl, velocity.read, canvas);
      gl.clear(gl.COLOR_BUFFER_BIT);
      setViewportForTarget(gl, velocity.write, canvas);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.clearColor(0.0, 0.0, 0.0, 1.0);
      setViewportForTarget(gl, dye.read, canvas);
      gl.clear(gl.COLOR_BUFFER_BIT);
      setViewportForTarget(gl, dye.write, canvas);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.clearColor(0.0, 0.0, 0.0, 1.0);
      setViewportForTarget(gl, curl, canvas);
      gl.clear(gl.COLOR_BUFFER_BIT);
    };

    const runAdvection = (targetField: DoubleTarget, velocityField: DoubleTarget, dt: number, dissipation: number, velocityMode: number) => {
      gl.useProgram(advectionProgram);
      bindFullscreenQuad(gl, advectionProgram, quad);

      setViewportForTarget(gl, targetField.write, canvas);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, targetField.read.texture);
      gl.uniform1i(gl.getUniformLocation(advectionProgram, 'u_source'), 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, velocityField.read.texture);
      gl.uniform1i(gl.getUniformLocation(advectionProgram, 'u_velocity'), 1);

      gl.uniform2f(gl.getUniformLocation(advectionProgram, 'u_texelSize'), 1 / targetField.read.width, 1 / targetField.read.height);
      gl.uniform1f(gl.getUniformLocation(advectionProgram, 'u_dt'), dt);
      gl.uniform1f(gl.getUniformLocation(advectionProgram, 'u_dissipation'), dissipation);
      gl.uniform1f(gl.getUniformLocation(advectionProgram, 'u_velocityMode'), velocityMode);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      targetField.swap();
    };

    const runSplat = (targetField: DoubleTarget, x: number, y: number, forceX: number, forceY: number, velocityMode: number) => {
      gl.useProgram(splatProgram);
      bindFullscreenQuad(gl, splatProgram, quad);

      setViewportForTarget(gl, targetField.write, canvas);

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, targetField.read.texture);
      gl.uniform1i(gl.getUniformLocation(splatProgram, 'u_target'), 2);

      gl.uniform2f(gl.getUniformLocation(splatProgram, 'u_point'), x, y);
      gl.uniform2f(gl.getUniformLocation(splatProgram, 'u_force'), forceX, forceY);
      gl.uniform3f(gl.getUniformLocation(splatProgram, 'u_color'), 0.82, 0.71, 0.58);
      gl.uniform1f(gl.getUniformLocation(splatProgram, 'u_radius'), velocityMode > 0.5 ? 0.011 : 0.03);
      gl.uniform1f(gl.getUniformLocation(splatProgram, 'u_velocityMode'), velocityMode);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      targetField.swap();
    };

    const runCurl = (velocityField: DoubleTarget, curlField: RenderTarget) => {
      gl.useProgram(curlProgram);
      bindFullscreenQuad(gl, curlProgram, quad);

      setViewportForTarget(gl, curlField, canvas);

      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, velocityField.read.texture);
      gl.uniform1i(gl.getUniformLocation(curlProgram, 'u_velocity'), 3);
      gl.uniform2f(gl.getUniformLocation(curlProgram, 'u_texelSize'), 1 / velocityField.read.width, 1 / velocityField.read.height);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const runVorticity = (velocityField: DoubleTarget, curlField: RenderTarget, dt: number) => {
      gl.useProgram(vorticityProgram);
      bindFullscreenQuad(gl, vorticityProgram, quad);

      setViewportForTarget(gl, velocityField.write, canvas);

      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, velocityField.read.texture);
      gl.uniform1i(gl.getUniformLocation(vorticityProgram, 'u_velocity'), 4);

      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D, curlField.texture);
      gl.uniform1i(gl.getUniformLocation(vorticityProgram, 'u_curl'), 5);

      gl.uniform2f(gl.getUniformLocation(vorticityProgram, 'u_texelSize'), 1 / velocityField.read.width, 1 / velocityField.read.height);
      gl.uniform1f(gl.getUniformLocation(vorticityProgram, 'u_curlStrength'), 28.0);
      gl.uniform1f(gl.getUniformLocation(vorticityProgram, 'u_dt'), dt);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      velocityField.swap();
    };

    const runDendritic = (dyeField: DoubleTarget, velocityField: DoubleTarget, time: number) => {
      gl.useProgram(dendriticProgram);
      bindFullscreenQuad(gl, dendriticProgram, quad);

      setViewportForTarget(gl, dyeField.write, canvas);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, dyeField.read.texture);
      gl.uniform1i(gl.getUniformLocation(dendriticProgram, 'u_dye'), 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, velocityField.read.texture);
      gl.uniform1i(gl.getUniformLocation(dendriticProgram, 'u_velocity'), 1);

      gl.uniform2f(gl.getUniformLocation(dendriticProgram, 'u_texelSize'), 1 / dyeField.read.width, 1 / dyeField.read.height);
      gl.uniform1f(gl.getUniformLocation(dendriticProgram, 'u_time'), time);
      gl.uniform1f(gl.getUniformLocation(dendriticProgram, 'u_activity'), pointer.active ? 1.25 : 0.9);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      dyeField.swap();
    };

    const runComposite = (dyeField: DoubleTarget, velocityField: DoubleTarget) => {
      gl.useProgram(compositeProgram);
      bindFullscreenQuad(gl, compositeProgram, quad);

      setViewportForTarget(gl, null, canvas);

      gl.activeTexture(gl.TEXTURE6);
      gl.bindTexture(gl.TEXTURE_2D, dyeField.read.texture);
      gl.uniform1i(gl.getUniformLocation(compositeProgram, 'u_dye'), 6);

      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, velocityField.read.texture);
      gl.uniform1i(gl.getUniformLocation(compositeProgram, 'u_velocity'), 4);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      if (!pointer.inside) {
        resetPointerAnchor(event.clientX, event.clientY);
        pointer.inside = true;
      }
      const movementX = event.movementX || event.clientX - pointer.lastClientX;
      const movementY = event.movementY || event.clientY - pointer.lastClientY;
      pointer.source = 'mouse';
      updatePointer(event.clientX, event.clientY, movementX, movementY, 3.4, 1.0);
    };

    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      pointer.inside = true;
      resetPointerAnchor(event.clientX, event.clientY);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      resetPointerAnchor(event.clientX, event.clientY);
      pointer.inside = true;
      pointer.active = true;
      if (event.pointerType === 'mouse') {
        pointer.dx = 0.12;
        pointer.dy = -0.04;
        pointer.moved = true;
      }
      pointer.lastMoveAt = performance.now();
    };

    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length === 0) return;
      const t = event.touches[0];
      pointer.inside = true;
      pointer.active = false;
      pointer.touchStartX = t.clientX;
      pointer.touchStartY = t.clientY;
      pointer.touchMode = 'pending';
      resetPointerAnchor(t.clientX, t.clientY);
      pointer.lastMoveAt = performance.now();
    };

    const onTouchMove = (event: TouchEvent) => {
      if (event.touches.length === 0) return;
      const t = event.touches[0];
      if (!pointer.inside) {
        resetPointerAnchor(t.clientX, t.clientY);
        pointer.inside = true;
        pointer.touchStartX = t.clientX;
        pointer.touchStartY = t.clientY;
        pointer.touchMode = 'pending';
      }

      const totalDx = t.clientX - pointer.touchStartX;
      const totalDy = t.clientY - pointer.touchStartY;
      const absTotalDx = Math.abs(totalDx);
      const absTotalDy = Math.abs(totalDy);

      if (pointer.touchMode === 'pending' && (absTotalDx > 6 || absTotalDy > 6)) {
        if (absTotalDx > absTotalDy * 1.15) {
          pointer.touchMode = 'interact';
        } else {
          pointer.touchMode = 'scroll';
        }
      }

      if (pointer.touchMode === 'scroll') {
        pointer.active = false;
        pointer.moved = false;
        pointer.dx = 0;
        pointer.dy = 0;
        pointer.source = 'none';
        pointer.lastClientX = t.clientX;
        pointer.lastClientY = t.clientY;
        return;
      }

      if (pointer.touchMode === 'interact') {
        event.preventDefault();
      }

      const movementX = t.clientX - pointer.lastClientX;
      const movementY = t.clientY - pointer.lastClientY;
      const absMx = Math.abs(movementX);
      const absMy = Math.abs(movementY);

      if (absMy > 70 || (absMy > absMx * 2.4 && absMy > 24)) {
        pointer.active = false;
        pointer.moved = false;
        pointer.dx = 0;
        pointer.dy = 0;
        pointer.lastClientX = t.clientX;
        pointer.lastClientY = t.clientY;
        return;
      }

      pointer.source = 'touch';
      updatePointer(t.clientX, t.clientY, movementX, movementY, 2.6, 0.06);
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.inside = false;
      pointer.moved = false;
      pointer.touchMode = 'idle';
      pointer.source = 'none';
      pointer.dx = 0;
      pointer.dy = 0;
    };

    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      onPointerLeave();
    };

    window.addEventListener('pointerenter', onPointerEnter);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onPointerLeave, { passive: true });

    let last = performance.now();

    const frame = (now: number) => {
      if (!mounted) return;

      resizeTargets();
      if (!velocity || !dye || !curl) {
        raf = requestAnimationFrame(frame);
        return;
      }

      const dt = Math.min(0.033, (now - last) * 0.001);
      last = now;

      gl.disable(gl.BLEND);

      if (now - pointer.lastMoveAt > 140.0) {
        pointer.active = false;
      }

      if (pointer.moved) {
        const motion = Math.hypot(pointer.dx, pointer.dy);
        const forceScale = 16.0 + motion * 40.0;
        const yScale = pointer.source === 'touch' ? 0.08 : 1.0;
        runSplat(velocity, pointer.x, pointer.y, pointer.dx * forceScale, pointer.dy * forceScale * yScale, 1.0);

        const inkForce = 0.4 + Math.min(1.55, motion * 6.8);
        runSplat(dye, pointer.x, pointer.y, inkForce, inkForce * 0.6, 0.0);
        pointer.moved = false;
      }

      runCurl(velocity, curl);
      runVorticity(velocity, curl, dt);
      runAdvection(velocity, velocity, dt, 0.985, 1.0);
      runAdvection(dye, velocity, dt, pointer.active ? 0.991 : 0.974, 0.0);
      runDendritic(dye, velocity, now * 0.001);
      runComposite(dye, velocity);

      pointer.dx *= 0.25;
      pointer.dy *= 0.25;

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      mounted = false;
      window.removeEventListener('pointerenter', onPointerEnter);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onPointerLeave);
      cancelAnimationFrame(raf);

      if (velocity) {
        gl.deleteTexture(velocity.read.texture);
        gl.deleteTexture(velocity.write.texture);
        gl.deleteFramebuffer(velocity.read.fbo);
        gl.deleteFramebuffer(velocity.write.fbo);
      }
      if (dye) {
        gl.deleteTexture(dye.read.texture);
        gl.deleteTexture(dye.write.texture);
        gl.deleteFramebuffer(dye.read.fbo);
        gl.deleteFramebuffer(dye.write.fbo);
      }
      if (curl) {
        gl.deleteTexture(curl.texture);
        gl.deleteFramebuffer(curl.fbo);
      }

      gl.deleteBuffer(quad);
      gl.deleteProgram(advectionProgram);
      gl.deleteProgram(splatProgram);
      gl.deleteProgram(curlProgram);
      gl.deleteProgram(vorticityProgram);
      gl.deleteProgram(dendriticProgram);
      gl.deleteProgram(compositeProgram);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`dendrites-canvas fixed inset-0 w-screen h-screen pointer-events-none opacity-100 ${className}`}
      aria-hidden="true"
    />
  );
}
