import { useEffect, useRef } from 'react';

// 每幕专属动态环境色温（RGB 0-1），随 3D 舞台旋转平滑过渡
const CHAPTER_AURAS = [
  [[0.12, 0.36, 0.62], [0.46, 0.86, 0.94]], // 01 深夜微光：深蓝 × 冷屏青
  [[0.16, 0.28, 0.48], [0.89, 0.57, 0.40]], // 02 红旗实验室：夜靛 × 警示暖琥珀
  [[0.10, 0.34, 0.48], [0.54, 0.84, 0.92]], // 03 情绪与自查：雨窗青灰 × 雾银
  [[0.22, 0.25, 0.40], [0.90, 0.64, 0.42]], // 04 脱屏工具箱：书桌暮蓝 × 暖台灯金
  [[0.20, 0.28, 0.40], [0.92, 0.66, 0.44]], // 05 共处契约：教室微光 × 午后暖金
  [[0.10, 0.34, 0.56], [0.48, 0.88, 0.96]], // 06 调研数据：理性天蓝 × 晶透青光
  [[0.34, 0.20, 0.34], [0.95, 0.62, 0.40]]  // 07 回到真人：暮紫 × 日落金琥珀
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function sampleAura(floatIdx) {
  const n = CHAPTER_AURAS.length;
  const wrapped = ((floatIdx % n) + n) % n;
  const i0 = Math.floor(wrapped);
  const i1 = (i0 + 1) % n;
  const f = wrapped - i0;
  const a0 = CHAPTER_AURAS[i0];
  const a1 = CHAPTER_AURAS[i1];
  return {
    c1: [lerp(a0[0][0], a1[0][0], f), lerp(a0[0][1], a1[0][1], f), lerp(a0[0][2], a1[0][2], f)],
    c2: [lerp(a0[1][0], a1[1][0], f), lerp(a0[1][1], a1[1][1], f), lerp(a0[1][2], a1[1][2], f)]
  };
}

// 真正硬件加速 WebGL 着色器背景：
// Pass 1：丝绸流光液态玻璃极光柱 + 动态章节氛围晕光（彻底告别廉价 2D 椭圆拼接）
// Pass 2：1800 颗真正 3D 景深高斯柔光散景星尘（圆形柔光微粒 + 柔和叠加混合）
export function ActiveCanvas({ orbitalRef, showSpine = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'high-performance' });

    if (!gl) {
      // 极简柔和 Canvas 2D 兜底（同样零生硬形状，纯柔光大气氛围）
      const ctx = canvas.getContext('2d');
      if (!ctx) return undefined;
      const resize2d = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        canvas.width = w;
        canvas.height = h;
        ctx.clearRect(0, 0, w, h);
        const g = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.48, Math.max(w, h) * 0.6);
        g.addColorStop(0, 'rgba(118, 224, 238, 0.14)');
        g.addColorStop(0.5, 'rgba(226, 146, 104, 0.08)');
        g.addColorStop(1, 'rgba(5, 8, 14, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      };
      resize2d();
      window.addEventListener('resize', resize2d);
      return () => window.removeEventListener('resize', resize2d);
    }

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const link = (vsSrc, fsSrc) => {
      const vs = compile(gl.VERTEX_SHADER, vsSrc);
      const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.deleteProgram(prog);
        return null;
      }
      return prog;
    };

    // ==================== Pass 1：全屏液态玻璃流光脊柱 + 动态氛围星云着色器 ====================
    const bgVS = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const bgFS = `
      precision highp float;
      varying vec2 vUv;
      uniform vec2 uRes;
      uniform float uTime;
      uniform float uSpin;
      uniform vec2 uMouse;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uShowSpine;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.52;
        mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.04;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
        vec2 m = (uMouse - 0.5) * 0.22;

        // 极深邃丝绒夜空基底
        vec3 col = vec3(0.020, 0.027, 0.045);

        // 柔和的章节主色光晕（位于居中 3D 卡片背后，随章节旋转平滑变色）
        float centerAura = exp(-dot(p - m * 0.4, p - m * 0.4) * 2.2);
        col += uColorA * centerAura * 0.36 * uShowSpine;

        // 流动的远景深海极光薄雾（域扭曲 FBM，毫无人工生硬边界）
        vec2 q = vec2(
          fbm(p * 1.45 + vec2(uTime * 0.07 + uSpin * 0.16, -uTime * 0.05)),
          fbm(p * 1.45 + vec2(-uTime * 0.06, uTime * 0.08 - uSpin * 0.12) + vec2(3.2, 1.7))
        );
        float mist = fbm(p * 1.9 + q * 1.85 + m * 0.8);
        float mistMask = smoothstep(0.28, 0.85, mist);

        // 对角冷暖星云微雾（左上冷青银 × 右下暖琥珀）
        float diag = smoothstep(-0.65, 0.72, p.x * 0.75 - p.y * 0.55);
        vec3 nebulaTone = mix(uColorA * 1.25, uColorB * 1.05, diag);
        col += nebulaTone * mistMask * 0.24 * uShowSpine;

        // 居中高级液态水晶光带（丝绸折射丝带，呼应参考视频中轴光柱，零僵硬切片感）
        if (uShowSpine > 0.01) {
          float spineX = p.x - m.x * 0.35;
          float wave1 = sin(p.y * 4.4 + uTime * 0.75 + uSpin * 1.45) * 0.055;
          float wave2 = cos(p.y * 7.2 - uTime * 0.55 - uSpin * 1.10) * 0.032;
          float warp = (q.x - 0.5) * 0.065;

          float d1 = abs(spineX - wave1 - warp);
          float d2 = abs(spineX + wave1 * 0.85 - wave2 + warp * 0.7);

          // 主折射丝带高光 + 柔光辉晕
          float core1 = exp(-d1 * 34.0);
          float glow1 = exp(-d1 * 8.5);
          float core2 = exp(-d2 * 38.0);
          float glow2 = exp(-d2 * 9.5);

          // 玻璃表面微细液态波纹（模拟真 3D 镜面反光）
          float caustic = pow(max(0.0, sin((p.y * 14.0 + q.y * 7.0) - uTime * 1.3 + uSpin * 2.2)), 4.0);

          vec3 platinum = vec3(0.86, 0.93, 1.00);
          vec3 ribbon =
            mix(uColorA * 1.4, platinum, 0.58) * (core1 * 0.34 + glow1 * 0.11) +
            mix(uColorB * 1.35, platinum, 0.45) * (core2 * 0.30 + glow2 * 0.10) +
            platinum * (core1 + core2) * caustic * 0.20;

          // 上下自然渐隐，视觉中心更聚焦
          float vFade = smoothstep(0.95, 0.18, abs(p.y * 0.92));
          col += ribbon * (0.45 + 0.55 * vFade) * uShowSpine;
        }

        // 影院级柔和暗角
        float vig = smoothstep(1.35, 0.25, length(p * vec2(0.88, 1.0)));
        col *= mix(0.55, 1.0, vig);

        // 进入章节页时透明，让章节实拍动态背景完整透出
        float outAlpha = mix(0.0, 1.0, uShowSpine);
        gl_FragColor = vec4(col, outAlpha);
      }
    `;

    // ==================== Pass 2：1800 颗 3D 景深柔和散景星尘粒子着色器 ====================
    const ptVS = `
      precision highp float;
      attribute vec3 aOrbit;   // x: radius, y: angle, z: yPos
      attribute vec3 aMeta;    // x: size, y: speed, z: toneMix
      uniform vec2 uRes;
      uniform float uTime;
      uniform float uSpin;
      uniform vec2 uMouse;
      uniform float uDpr;
      varying float vTone;
      varying float vAlpha;

      void main() {
        float ang = aOrbit.y + uTime * aMeta.y * 0.16 + uSpin * 0.55;
        float rad = aOrbit.x;

        // 3D 环形星云坐标
        vec3 pos = vec3(
          cos(ang) * rad,
          aOrbit.z + sin(uTime * 0.55 + aOrbit.y * 2.0) * 0.08,
          sin(ang) * rad
        );

        // 柔和鼠标视差偏转
        vec2 m = (uMouse - 0.5) * 0.42;
        pos.x += m.x * (0.6 + pos.z * 0.25);
        pos.y -= m.y * (0.45 + pos.z * 0.2);

        // 透视投影
        float zCam = 2.65 - pos.z;
        float aspect = uRes.x / max(1.0, uRes.y);
        vec2 proj = vec2(pos.x / aspect, pos.y) / max(0.45, zCam);

        gl_Position = vec4(proj * 1.45, 0.0, 1.0);

        float depthScale = clamp(1.9 / max(0.6, zCam), 0.45, 2.8);
        gl_PointSize = aMeta.x * depthScale * uDpr;

        float twinkle = 0.65 + 0.35 * sin(uTime * 1.8 + aOrbit.y * 7.3);
        float depthFade = smoothstep(-1.45, 1.25, pos.z);
        vAlpha = (0.14 + 0.54 * depthFade) * twinkle;
        vTone = aMeta.z;
      }
    `;

    const ptFS = `
      precision highp float;
      varying float vTone;
      varying float vAlpha;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uIntensity;

      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        // 真正的高斯柔光散景圆形微粒（中心晶亮、边缘羽化）
        float glow = exp(-d * d * 18.0);
        vec3 base = mix(mix(uColorA * 1.5, vec3(0.88, 0.95, 1.0), 0.48), mix(uColorB * 1.35, vec3(1.0, 0.92, 0.85), 0.35), vTone);
        gl_FragColor = vec4(base, glow * vAlpha * uIntensity);
      }
    `;

    const bgProg = link(bgVS, bgFS);
    const ptProg = link(ptVS, ptFS);
    if (!bgProg || !ptProg) return undefined;

    // 全屏四边形缓冲区
    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    // 3D 轨道星尘云缓冲区
    const numPts = isCoarse ? 560 : 1650;
    const orbits = new Float32Array(numPts * 3);
    const metas = new Float32Array(numPts * 3);
    for (let i = 0; i < numPts; i += 1) {
      // 70% 沿优雅 3D 环形星云分布，30% 沿中轴周围微光漂浮
      const isRing = i < numPts * 0.72;
      const radius = isRing ? 0.62 + Math.pow(Math.random(), 0.7) * 1.45 : 0.08 + Math.random() * 0.62;
      const angle = Math.random() * Math.PI * 2;
      const ySpread = isRing ? (Math.random() - 0.5) * 1.55 : (Math.random() - 0.5) * 2.1;
      orbits[i * 3] = radius;
      orbits[i * 3 + 1] = angle;
      orbits[i * 3 + 2] = ySpread;

      metas[i * 3] = 2.0 + Math.pow(Math.random(), 2.2) * 6.5; // 精致细碎星尘 + 少量大散景光斑
      metas[i * 3 + 1] = (Math.random() > 0.5 ? 1 : -1) * (0.25 + Math.random() * 0.65);
      metas[i * 3 + 2] = Math.random(); // 冷暖色混合比例
    }

    const orbitBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, orbitBuf);
    gl.bufferData(gl.ARRAY_BUFFER, orbits, gl.STATIC_DRAW);

    const metaBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, metaBuf);
    gl.bufferData(gl.ARRAY_BUFFER, metas, gl.STATIC_DRAW);

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const onMove = e => {
      mouse.tx = e.clientX / Math.max(1, w);
      mouse.ty = 1.0 - e.clientY / Math.max(1, h);
    };

    window.addEventListener('resize', resize, { passive: true });
    if (!isCoarse) window.addEventListener('pointermove', onMove, { passive: true });

    const bgLoc = {
      pos: gl.getAttribLocation(bgProg, 'aPos'),
      res: gl.getUniformLocation(bgProg, 'uRes'),
      time: gl.getUniformLocation(bgProg, 'uTime'),
      spin: gl.getUniformLocation(bgProg, 'uSpin'),
      mouse: gl.getUniformLocation(bgProg, 'uMouse'),
      cA: gl.getUniformLocation(bgProg, 'uColorA'),
      cB: gl.getUniformLocation(bgProg, 'uColorB'),
      showSpine: gl.getUniformLocation(bgProg, 'uShowSpine')
    };

    const ptLoc = {
      orbit: gl.getAttribLocation(ptProg, 'aOrbit'),
      meta: gl.getAttribLocation(ptProg, 'aMeta'),
      res: gl.getUniformLocation(ptProg, 'uRes'),
      time: gl.getUniformLocation(ptProg, 'uTime'),
      spin: gl.getUniformLocation(ptProg, 'uSpin'),
      mouse: gl.getUniformLocation(ptProg, 'uMouse'),
      dpr: gl.getUniformLocation(ptProg, 'uDpr'),
      cA: gl.getUniformLocation(ptProg, 'uColorA'),
      cB: gl.getUniformLocation(ptProg, 'uColorB'),
      intensity: gl.getUniformLocation(ptProg, 'uIntensity')
    };

    let t = 0;
    let raf = 0;
    const render = () => {
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;

      const spin = orbitalRef?.current ?? 0;
      const aura = sampleAura(spin);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);

      // Pass 1：丝绸液态玻璃流光背景
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(bgProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(bgLoc.pos);
      gl.vertexAttribPointer(bgLoc.pos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(bgLoc.res, canvas.width, canvas.height);
      gl.uniform1f(bgLoc.time, t);
      gl.uniform1f(bgLoc.spin, spin);
      gl.uniform2f(bgLoc.mouse, mouse.x, mouse.y);
      gl.uniform3fv(bgLoc.cA, aura.c1);
      gl.uniform3fv(bgLoc.cB, aura.c2);
      gl.uniform1f(bgLoc.showSpine, showSpine ? 1.0 : 0.0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // Pass 2：柔和叠加 3D 散景星尘粒子
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.useProgram(ptProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, orbitBuf);
      gl.enableVertexAttribArray(ptLoc.orbit);
      gl.vertexAttribPointer(ptLoc.orbit, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, metaBuf);
      gl.enableVertexAttribArray(ptLoc.meta);
      gl.vertexAttribPointer(ptLoc.meta, 3, gl.FLOAT, false, 0, 0);
      gl.uniform2f(ptLoc.res, canvas.width, canvas.height);
      gl.uniform1f(ptLoc.time, t);
      gl.uniform1f(ptLoc.spin, spin);
      gl.uniform2f(ptLoc.mouse, mouse.x, mouse.y);
      gl.uniform1f(ptLoc.dpr, dpr);
      gl.uniform3fv(ptLoc.cA, aura.c1);
      gl.uniform3fv(ptLoc.cB, aura.c2);
      gl.uniform1f(ptLoc.intensity, showSpine ? 0.92 : 0.28);
      gl.drawArrays(gl.POINTS, 0, numPts);

      if (!reduced) {
        t += 0.016;
        raf = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      if (!isCoarse) window.removeEventListener('pointermove', onMove);
      gl.deleteBuffer(quadBuf);
      gl.deleteBuffer(orbitBuf);
      gl.deleteBuffer(metaBuf);
      gl.deleteProgram(bgProg);
      gl.deleteProgram(ptProg);
    };
  }, [orbitalRef, showSpine]);

  return <canvas ref={canvasRef} className="active-canvas" aria-hidden="true" />;
}
