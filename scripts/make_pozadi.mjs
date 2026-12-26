// Vykreslí pozadí appky (src/obrazy/pozadi-*.webp): plynulé barevné vlny, které prosvítají sklem. Bez zrna.
// Spuštění: node scripts/make_pozadi.mjs      (Edge bez okna, pár vteřin)
import fs from "node:fs";
import path from "node:path";
import { ROOT, browser } from "./prohlizec.mjs";

const FRAG = `precision highp float; uniform vec2 R; uniform float S; uniform float T; varying vec2 v;
// jedna vlna: ostrá horní hrana, pod ní se barva měkce vytrácí jako záhyb látky
vec4 vlna(vec2 p, float y0, float a, float f, float faze, float sklon, float sirka, vec3 c1, vec3 c2, float sila){
  float y = y0 + sklon * p.x + a * sin(p.x * f + faze) + a * .38 * sin(p.x * f * 2.13 + faze * 1.7);
  float d = (y - p.y) / sirka, hrana = smoothstep(-.02, .034, d * sirka), telo = exp(-max(d, 0.) * 2.1), lesk = exp(-pow(max(d, 0.) * 7.5, 1.15));
  vec3 c = mix(c2, c1, telo) + lesk * .34 * mix(c1, vec3(1.), .6); return vec4(c, hrana * telo * sila);
}
vec3 pres(vec3 a, vec4 b){ return T < .5 ? 1. - (1. - a) * (1. - b.rgb * b.a) : mix(a, b.rgb, b.a * .82); }
void main(){
  vec2 p = v; float w = R.x / R.y; p.x *= w; float k = w > 1. ? 1. : .62, m = w / 1.6; vec3 c;
  if (T < .5) {                                        // tmavý: hluboká modrá, dole tmavší, dva klidné modré záhyby, příjemné na oči
    vec3 tma = vec3(.010,.018,.044); c = mix(vec3(.035,.053,.106), vec3(.050,.076,.150), v.y);
    c = pres(c, vlna(p, 1.04, .09*k, 1.05/m, .7, -.20/m, .56, vec3(.085,.170,.420), tma, .62));
    c = pres(c, vlna(p, .15, .15*k, 1.10/m, 3.9, .10/m, .50, vec3(.070,.135,.360), tma, .62));
    c = pres(c, vlna(p, -.02, .08*k, 1.30/m, 5.3, -.02/m, .30, vec3(.050,.170,.360), tma, .50));
  } else {                                             // světlý: bílá s modrým a fialovým nádechem, stejné záhyby
    vec3 tm = vec3(.90,.93,1.); c = mix(vec3(.945,.955,.99), vec3(.89,.925,1.), v.y);
    c = pres(c, vlna(p, 1.04, .09*k, 1.05/m, .7, -.20/m, .52, vec3(.66,.78,1.), tm, .62));
    c = pres(c, vlna(p, .15, .15*k, 1.10/m, 3.9, .10/m, .46, vec3(.80,.74,1.), tm, .66));
    c = pres(c, vlna(p, -.02, .08*k, 1.30/m, 5.3, -.02/m, .30, vec3(.62,.80,1.), tm, .60));
  }
  gl_FragColor = vec4(c, 1.);
}`;
const br = await browser("edge"), pg = await br.newPage(), out = path.join(ROOT, "src", "obrazy");
for (const [jmeno, w, h, T] of [["pozadi-noc", 2240, 1400, 0], ["pozadi-den", 2240, 1400, 1], ["pozadi-noc-tel", 900, 1800, 0], ["pozadi-den-tel", 900, 1800, 1]]) {
  const b64 = await pg.evaluate(async ([FRAG, w, h, T]) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("webgl", { preserveDrawingBuffer: true, antialias: true }), sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
    const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, "attribute vec2 a; varying vec2 v; void main(){ v = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }")); g.attachShader(p, sh(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(p); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(g.getAttribLocation(p, "a"), 2, g.FLOAT, false, 0, 0);
    g.viewport(0, 0, w, h); g.uniform2f(g.getUniformLocation(p, "R"), w, h); g.uniform1f(g.getUniformLocation(p, "T"), T); g.drawArrays(g.TRIANGLES, 0, 3); g.finish();
    return c.toDataURL("image/webp", .97).split(",")[1];
  }, [FRAG, w, h, T]);
  fs.writeFileSync(path.join(out, jmeno + ".webp"), Buffer.from(b64, "base64")); console.log(jmeno, w + "×" + h, Math.round(b64.length * .75 / 1024) + " KB");
}
await br.close();
