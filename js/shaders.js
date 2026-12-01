// GLSL Field 1: six live seasons (uv.y flipped so 0 = top, as authored)
const WEATHER_SEASONS_FIELD = `
  float field(vec2 uv, vec2 res, float t) {
    uv.y = 1.0 - uv.y;
    float aspect = res.x / max(res.y, 1.0);
    int sc = int(scene + 0.5);
    float tone = 0.04;
    float ridgeA = 0.77 + 0.06 * sin(uv.x * 5.2 + t * 0.14) + 0.03 * fbm(vec2(uv.x * 4.0, 1.2));
    float ridgeB = 0.85 + 0.04 * cos(uv.x * 6.8 - t * 0.10);
    float hill = smoothstep(ridgeA + 0.03, ridgeA - 0.02, uv.y);
    float ridgeLine = smoothstep(0.018, 0.0, abs(uv.y - ridgeA)) * 0.36
                    + smoothstep(0.014, 0.0, abs(uv.y - ridgeB)) * 0.24;
    if (sc == 0) {
      tone = 0.05 + (1.0 - uv.y) * 0.10 + ridgeLine * 0.85 + (1.0 - hill) * 0.16;
      for (int i = 0; i < 3; i++) {
        float fi = float(i);
        float scale = 11.0 + fi * 6.5;
        vec2 sp = uv * vec2(scale * aspect, scale);
        sp.y -= t * (0.65 + fi * 0.32);
        sp.x += sin(uv.y * 4.0 + t * 0.8 + fi * 2.1) * (0.45 - fi * 0.08);
        vec2 id = floor(sp);
        vec2 f = fract(sp) - 0.5;
        if (hash21(id + fi * 19.3) > 0.74) {
          vec2 off = vec2(hash21(id + 3.1) - 0.5, hash21(id + 7.7) - 0.5) * 0.48;
          float rad = mix(0.24, 0.13, fi / 2.0);
          tone += smoothstep(rad, rad * 0.25, length(f - off)) * (0.78 - fi * 0.16);
        }
      }
    } else if (sc == 1) {
      float canopy = fbm(vec2(uv.x * 3.8 + t * 0.08, uv.y * 4.5)) * smoothstep(0.52, 0.05, uv.y);
      tone = 0.04 + canopy * 0.38 + ridgeLine * 0.6;
      vec2 rp = uv * vec2(32.0 * aspect, 9.0);
      rp.x += rp.y * 0.32;
      rp.y -= t * 4.2;
      vec2 rid = floor(rp);
      vec2 rf = fract(rp);
      if (hash21(rid) > 0.62) {
        tone += smoothstep(0.18, 0.0, abs(rf.x - 0.5)) * smoothstep(0.0, 0.45, rf.y) * smoothstep(1.0, 0.55, rf.y) * 0.68;
      }
      float ripple = sin(length((uv - vec2(0.55, 0.84)) * vec2(1.0, 4.0)) * 46.0 - t * 3.4);
      tone += smoothstep(0.65, 0.98, ripple) * smoothstep(0.74, 0.90, uv.y) * 0.28;
    } else if (sc == 2) {
      vec2 d = (uv - vec2(0.74, 0.27)) * vec2(aspect, 1.0);
      float r = length(d);
      float rays = 0.5 + 0.5 * sin(atan(d.y, d.x) * 10.0 + t * 0.45);
      tone = 0.05 + smoothstep(0.19, 0.09, r) * 0.92 + exp(-r * 3.2) * (0.48 + 0.26 * rays) + ridgeLine * 0.9;
    } else if (sc == 3) {
      float w1 = sin(uv.x * 6.5 - t * 0.9 + fbm(uv * 3.0) * 2.2) * 0.11 + 0.36;
      float w2 = cos(uv.x * 5.0 - t * 0.72 + 1.4) * 0.09 + 0.56;
      tone = 0.04 + smoothstep(0.055, 0.0, abs(uv.y - w1)) * 0.52 + smoothstep(0.045, 0.0, abs(uv.y - w2)) * 0.38 + ridgeLine * 0.8;
      vec2 bp = uv * vec2(14.0 * aspect, 11.0);
      bp.x -= t * 1.15;
      bp.y += sin(uv.x * 5.0 + t * 1.2) * 0.65;
      vec2 bf = fract(bp) - 0.5;
      if (hash21(floor(bp) + 4.2) > 0.76) tone += smoothstep(0.24, 0.06, length(bf * vec2(1.0, 1.8))) * 0.72;
    } else if (sc == 4) {
      // CLEAR NIGHT — crescent with a dithered halo, aurora veil, twinkling stars,
      // a shooting star every ~7s, snow-lit ridge below.
      vec2 mp = (uv - vec2(0.75, 0.24)) * vec2(aspect, 1.0);
      float r = length(mp);
      float crescent = clamp(smoothstep(0.125, 0.112, r) - smoothstep(0.118, 0.104, length(mp - vec2(0.05, -0.032))), 0.0, 1.0);
      float halo = exp(-r * 7.0) * 0.34 + exp(-r * 18.0) * 0.18;
      float ax = uv.x * 2.6 + t * 0.04;
      float curtain = 0.30 + 0.06 * sin(ax * 2.3 + t * 0.18) + 0.08 * (fbm(vec2(ax, t * 0.05)) - 0.5);
      float veil = smoothstep(0.13, 0.0, abs(uv.y - curtain)) * (0.3 + 0.7 * fbm(vec2(uv.x * 10.0 - t * 0.25, uv.y * 1.5)));
      veil *= smoothstep(0.95, 0.15, uv.x) * 0.30;
      vec2 sg = uv * vec2(26.0 * aspect, 20.0);
      vec2 sid = floor(sg);
      vec2 sf = fract(sg) - 0.5;
      float sr = hash21(sid + 9.1);
      float star = 0.0;
      if (sr > 0.86 && uv.y < 0.72) {
        vec2 so = (vec2(hash21(sid + 1.7), hash21(sid + 5.3)) - 0.5) * 0.5;
        float tw = 0.5 + 0.5 * sin(t * (1.6 + sr * 3.0) + sr * 40.0);
        star = smoothstep(0.16, 0.02, length(sf - so)) * (0.45 + 0.55 * tw);
      }
      float cyc = t / 7.0;
      float shot = 0.0;
      float prog = fract(cyc) / 0.14;
      if (prog < 1.0) {
        float sidN = floor(cyc);
        vec2 dir = normalize(vec2(1.0, 0.42));
        vec2 head = vec2(0.08 + 0.42 * hash21(vec2(sidN, 3.0)), 0.06 + 0.16 * hash21(vec2(sidN, 8.0))) + dir * prog * 0.42;
        vec2 rel = (uv - head) * vec2(aspect, 1.0);
        float along = dot(rel, dir);
        float across = abs(rel.x * dir.y - rel.y * dir.x);
        float len = 0.16;
        shot = step(along, 0.0) * smoothstep(-len, 0.0, along) * smoothstep(0.007, 0.0, across) * (1.0 - prog * prog);
      }
      float snowRidge = ridgeLine * 0.9 + (1.0 - hill) * 0.05;
      tone = 0.03 + (1.0 - uv.y) * 0.04 + crescent * 0.98 + halo + veil + star + shot + snowRidge;
    } else {
      float cloud = fbm(vec2(uv.x * 4.2 + t * 0.18, uv.y * 4.8 - t * 0.06));
      tone = 0.05 + cloud * smoothstep(0.68, 0.0, uv.y) * 0.56 + ridgeLine * 0.7;
      float boltCycle = fract(t * 0.34);
      float flash = smoothstep(0.0, 0.02, boltCycle) * smoothstep(0.16, 0.03, boltCycle);
      float boltX = 0.62 + 0.07 * sin(uv.y * 28.0 + floor(t * 0.34) * 5.0);
      tone += smoothstep(0.026, 0.0, abs(uv.x - boltX)) * smoothstep(0.84, 0.18, uv.y) * flash * 0.96 + flash * 0.22 * smoothstep(0.7, 0.0, uv.y);
      vec2 sp = uv * vec2(36.0 * aspect, 8.0);
      sp.x += sp.y * 0.42;
      sp.y -= t * 5.6;
      if (hash21(floor(sp)) > 0.66) tone += smoothstep(0.16, 0.0, abs(fract(sp.x) - 0.5)) * 0.46;
    }
    return clamp(tone, 0.0, 0.98);
  }
`;

// GLSL Field 2: audio waveform
const AUDIO_WAVE_FIELD = `
  float field(vec2 uv, vec2 res, float t) {
    float amp = mix(0.18, 0.82, playing);
    float wave = 0.5
      + sin(uv.x * 16.0 - t * 2.6) * 0.16 * amp
      + cos(uv.x * 29.0 + t * 1.9) * 0.09 * amp
      + (fbm(vec2(uv.x * 8.0 + t * 0.9, 1.4)) - 0.5) * 0.22 * amp;
    float env = smoothstep(0.0, 0.12, uv.x) * smoothstep(1.0, 0.88, uv.x);
    return clamp(exp(-abs(uv.y - wave) * 10.5) * env * 0.95, 0.0, 0.95);
  }
`;

// GLSL Field 3: top-edge shell mist (transparent paper)
const SHELL_MIST_FIELD = `
  float field(vec2 uv, vec2 res, float t) {
    uv.y = 1.0 - uv.y;
    float w = 0.36 + 0.16 * sin(uv.x * 9.0 + t * 0.35) * cos(uv.x * 3.5 - t * 0.2);
    float band = exp(-abs(uv.y - w) * 5.2);
    float center = 1.0 - abs(uv.x - 0.5) * 1.35;
    float n = fbm(vec2(uv.x * 6.0 + t * 0.08, uv.y * 3.0));
    float edge = smoothstep(0.0, 0.18, uv.x) * smoothstep(1.0, 0.82, uv.x);
    return clamp(band * max(0.1, center) * edge * (0.05 + n * 0.12), 0.0, 0.2);
  }
`;
