import { motionState, onMotionChange } from './motion.js';

// Light level per scene. Reading scenes stay low so ink keeps its contrast.
const GLOW = { dawn: 1, day: .25, night: .25, morning: .35, aurora: 1 };
const FRAME_MS = 1000 / 30;
const SLOW_MS = 50;
const SLOW_LIMIT = 45;
const OUTSIDE = [2, 2, 2, 2];
const SAFE_SLOTS = 3;
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAGMENT = `precision mediump float;
uniform vec2 uRes;uniform float uTime;uniform vec2 uPointer;uniform float uGlow;uniform float uDark;uniform float uWide;uniform vec4 uSafe[3];uniform vec3 uSpot;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*noise(p);p=m*p;a*=.5;}return v;}
float box(vec2 uv,vec4 r){vec2 d=max(r.xy-uv,uv-r.zw);return 1.-smoothstep(0.,.06,max(d.x,d.y));}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;vec2 p=uv*vec2(asp,1.)*1.5;float t=uTime*.035;
  vec2 q=vec2(fbm(p+t),fbm(p+vec2(5.2,1.3)-t));
  vec2 r=vec2(fbm(p+3.*q+vec2(1.7,9.2)+t*1.6+uPointer*.2),fbm(p+3.*q+vec2(8.3,2.8)-t));
  float f=fbm(p+2.6*r);
  float mask=(smoothstep(.3,.85,uv.x)*1.1+.15*smoothstep(.5,0.,uv.y))*uGlow*mix(.35,1.,uWide);
  for(int i=0;i<3;i++)mask*=1.-.8*box(uv,uSafe[i]);
  vec3 base=mix(vec3(.973,.969,.953),vec3(.047,.067,.051),uDark);
  vec3 mint=mix(vec3(.863,.937,.847),vec3(.078,.325,.176),uDark);
  vec3 leaf=mix(vec3(.62,.902,.682),vec3(.086,.396,.204),uDark);
  vec3 deep=mix(vec3(.16,.75,.3),vec3(.29,.87,.5),uDark);
  vec3 col=base;
  col=mix(col,mint,smoothstep(.3,.65,f)*min(mask,1.));
  col=mix(col,leaf,smoothstep(.42,.8,f*length(q)*1.3)*min(mask*.9,.9));
  col=mix(col,deep,smoothstep(.55,.9,f*r.x*1.6)*min(mask*.4,.4)*uWide*smoothstep(.55,.8,uv.x)*(1.-.5*uDark));
  vec2 s=(uv-uSpot.xy)*vec2(asp,1.);col=mix(col,mint,exp(-dot(s,s)*18.)*uSpot.z*.6);
  col+=(hash(gl_FragCoord.xy*.73+floor(uTime*24.))-.5)*.025;
  gl_FragColor=vec4(col,1.);
}`;

function compile(gl) {
  const shader = (type, source) => {
    const object = gl.createShader(type);
    gl.shaderSource(object, source);
    gl.compileShader(object);
    return gl.getShaderParameter(object, gl.COMPILE_STATUS) ? object : null;
  };
  const vertex = shader(gl.VERTEX_SHADER, VERTEX);
  const fragment = shader(gl.FRAGMENT_SHADER, FRAGMENT);
  if (!vertex || !fragment) return null;
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

export function initAurora() {
  const canvas = document.querySelector('[data-aurora]');
  if (!canvas) return;
  const fallback = () => { canvas.dataset.state = 'fallback'; };
  const connection = navigator.connection;
  if (motionState().reduced || (connection && connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory < 4)) {
    fallback();
    return;
  }
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) {
    fallback();
    return;
  }

  const root = document.documentElement;
  const scenes = [...document.querySelectorAll('[data-scene]')];
  // Up to three text blocks keep the light low beneath them.
  const safes = [...document.querySelectorAll('[data-aurora-safe]')].slice(0, SAFE_SLOTS);
  const pointer = [0, 0];
  const pointerTarget = [0, 0];
  const spot = [0, 0, 0];
  const spotTarget = [0, 0, 0];
  const started = performance.now();
  let uniforms = null;
  let resolution = innerWidth < 768 ? .5 : .6;
  let glow = GLOW.dawn;
  let dark = root.classList.contains('dark') ? 1 : 0;
  let frames = 0;
  let slowFrames = 0;
  let last = 0;
  let raf = 0;

  function resize() {
    canvas.width = Math.max(1, Math.round(innerWidth * resolution));
    canvas.height = Math.max(1, Math.round(innerHeight * resolution));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function sceneTarget() {
    let total = 0;
    let weighted = 0;
    let largest = 0;
    let dominant = 'day';
    for (const element of scenes) {
      const box = element.getBoundingClientRect();
      const visible = Math.min(box.bottom, innerHeight) - Math.max(box.top, 0);
      if (visible <= 0) continue;
      const level = GLOW[element.dataset.scene] ?? GLOW.day;
      total += visible;
      weighted += visible * level;
      if (visible > largest) {
        largest = visible;
        dominant = element.dataset.scene;
      }
    }
    canvas.dataset.scene = dominant;
    return total ? weighted / total : GLOW.day;
  }

  function safeRects() {
    const rects = [];
    for (let index = 0; index < SAFE_SLOTS; index += 1) {
      const box = safes[index] && safes[index].getBoundingClientRect();
      if (!box || box.bottom <= 0 || box.top >= innerHeight) rects.push(...OUTSIDE);
      else rects.push(box.left / innerWidth, 1 - box.bottom / innerHeight, box.right / innerWidth, 1 - box.top / innerHeight);
    }
    return rects;
  }

  function draw(now) {
    gl.uniform2f(uniforms.res, canvas.width, canvas.height);
    gl.uniform1f(uniforms.time, (now - started) / 1000);
    gl.uniform2f(uniforms.pointer, pointer[0], pointer[1]);
    gl.uniform1f(uniforms.glow, glow);
    gl.uniform1f(uniforms.dark, dark);
    gl.uniform1f(uniforms.wide, Math.min(1, Math.max(0, (innerWidth - 700) / 400)));
    gl.uniform4fv(uniforms.safe, safeRects());
    gl.uniform3fv(uniforms.spot, spot);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    frames += 1;
    canvas.dataset.frames = String(frames);
  }

  function stop(state) {
    cancelAnimationFrame(raf);
    raf = 0;
    canvas.dataset.state = state;
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (last && now - last < FRAME_MS - 2) return;
    const delta = last ? now - last : FRAME_MS;
    last = now;
    slowFrames = delta > SLOW_MS ? slowFrames + 1 : 0;
    if (slowFrames > SLOW_LIMIT) {
      slowFrames = 0;
      if (resolution > .4) {
        resolution = .4;
        resize();
      } else {
        stop('fallback');
        return;
      }
    }
    const ease = Math.min(1, delta / 500);
    const target = sceneTarget();
    const darkTarget = root.classList.contains('dark') ? 1 : 0;
    glow += (target - glow) * ease;
    dark += (darkTarget - dark) * ease;
    for (let index = 0; index < 2; index += 1) pointer[index] += (pointerTarget[index] - pointer[index]) * ease;
    for (let index = 0; index < 3; index += 1) spot[index] += (spotTarget[index] - spot[index]) * ease;
    draw(now);
    const settled = Math.abs(target - glow) < .005 && target <= GLOW.day + .001 && Math.abs(darkTarget - dark) < .005 && spotTarget[2] === 0 && spot[2] < .005;
    if (settled) stop('idle');
  }

  function wake() {
    if (raf || !uniforms || canvas.dataset.state === 'fallback' || motionState().still) return;
    canvas.dataset.state = 'running';
    last = 0;
    raf = requestAnimationFrame(frame);
  }

  function boot() {
    const program = compile(gl);
    if (!program) {
      fallback();
      return;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const location = name => gl.getUniformLocation(program, name);
    uniforms = { res: location('uRes'), time: location('uTime'), pointer: location('uPointer'), glow: location('uGlow'), dark: location('uDark'), wide: location('uWide'), safe: location('uSafe[0]'), spot: location('uSpot') };
    resize();
    glow = sceneTarget();
    if (motionState().still) {
      draw(performance.now());
      canvas.dataset.state = 'paused';
    } else {
      wake();
    }
  }

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    stop('fallback');
  });
  addEventListener('resize', () => {
    if (!uniforms) return;
    resize();
    wake();
  });
  addEventListener('scroll', wake, { passive: true });
  addEventListener('pointermove', event => {
    pointerTarget[0] = event.clientX / innerWidth * 2 - 1;
    pointerTarget[1] = 1 - event.clientY / innerHeight * 2;
  }, { passive: true });
  document.addEventListener('nosia:spot', event => {
    const { x, y, active } = event.detail;
    spotTarget[0] = x;
    spotTarget[1] = y;
    spotTarget[2] = active ? 1 : 0;
    wake();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (raf) stop('paused');
    } else {
      wake();
    }
  });
  new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ['class'] });
  onMotionChange(({ reduced, still }) => {
    if (reduced) stop('fallback');
    else if (still) {
      if (canvas.dataset.state !== 'fallback') stop('paused');
    } else {
      wake();
    }
  });
  const start = () => (window.requestIdleCallback || (callback => setTimeout(callback, 200)))(boot);
  if (document.readyState === 'complete') start();
  else addEventListener('load', start, { once: true });
}
