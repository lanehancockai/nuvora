// The finishing pass. Soft shade where things meet, real glow around bright lamps, and highlights that roll off the way a camera sees them.
import { T } from './kit.js';

const VERT = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DEPTH = `uniform sampler2D tD;uniform vec4 P;uniform vec2 nf;uniform float ortho;uniform vec2 res;varying vec2 v;
float zAt(vec2 u){float d=texture2D(tD,u).x;return ortho>.5?-(nf.x+d*(nf.y-nf.x)):(nf.x*nf.y)/((nf.y-nf.x)*d-nf.y);}
vec3 at(vec2 u){u=(floor(u*res)+.5)/res;float z=zAt(u);vec2 n=u*2.-1.;return vec3(ortho>.5?n*P.xy:n*P.xy*-z,z);}`;
const SHADE = DEPTH + `uniform vec2 px;uniform float R;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){vec3 p=at(v);if(-p.z>nf.y*.9){gl_FragColor=vec4(1.);return;}
vec3 r=at(v+vec2(px.x,0.))-p,l=p-at(v-vec2(px.x,0.)),u=at(v+vec2(0.,px.y))-p,d=p-at(v-vec2(0.,px.y));
vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(d.z)?u:d));
float s=R/(P.y*(ortho>.5?1.:-p.z))*.5;s=clamp(s,px.y*4.,.16);float a0=ign(gl_FragCoord.xy)*6.2832,sum=0.,R2=R*R,bias=.012+.0012*-p.z;
for(int i=0;i<16;i++){float t=(float(i)+.5)/16.,a=a0+float(i)*2.39996;vec2 o=vec2(cos(a)*px.x/px.y,sin(a))*s*t;vec3 q=at(v+o)-p;float vv=dot(q,q),vn=dot(q,n)-bias,f=max(R2-vv,0.)/R2;sum+=f*f*f*max(vn/(.02+vv),0.);}
float k=max(0.,1.-sum*R*.34/16.*2.);gl_FragColor=vec4(vec3(k),1.);}`;
const SMOOTH = DEPTH + `uniform sampler2D tA;uniform vec2 dir;void main(){float z=zAt(v),w=1.,s=texture2D(tA,v).r;for(int i=1;i<5;i++){float g=exp(-float(i*i)*.09);for(int j=-1;j<2;j+=2){vec2 u=v+dir*float(i*j);float k=g*exp(-abs(zAt(u)-z)*4.);s+=texture2D(tA,u).r*k;w+=k;}}gl_FragColor=vec4(vec3(s/w),1.);}`;
const BRIGHT = 'uniform sampler2D tC;uniform float expo;uniform vec2 px;varying vec2 v;void main(){vec3 c=vec3(0.);for(int x=0;x<2;x++)for(int y=0;y<2;y++)c+=min(texture2D(tC,v+(vec2(x,y)-.5)*px).rgb*expo,vec3(9.));c*=.25;float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.02,1.9,m),1.);}';
const BLUR = 'uniform sampler2D tC;uniform vec2 dir;varying vec2 v;void main(){vec3 c=texture2D(tC,v).rgb*.1964;c+=(texture2D(tC,v+dir*1.41).rgb+texture2D(tC,v-dir*1.41).rgb)*.2969;c+=(texture2D(tC,v+dir*3.29).rgb+texture2D(tC,v-dir*3.29).rgb)*.0945;c+=(texture2D(tC,v+dir*5.18).rgb+texture2D(tC,v-dir*5.18).rgb)*.0104;gl_FragColor=vec4(c,1.);}';
// Light hanging in hazy air. Lamps glow into it, and the sun and film lights cut shafts that people and furniture really block
const AIR = DEPTH + `uniform mat4 inv,mSun,m0,m1,m2;uniform vec3 eye,sunC,lp[8],lc[8],sp[3],sd[3],sc[3],lo,hi;uniform vec2 sa[3];uniform sampler2D tSun,t0,t1,t2;uniform float dens,sunOn,canOn,N;uniform vec3 son;uniform vec2 cans[12];
float un(vec4 c){return dot(c,vec4(1.,1./256.,1./65536.,1./16777216.)*(255./256.));}
float seen(sampler2D t,mat4 m,vec3 w){vec4 s=m*vec4(w,1.);s.xyz/=s.w;if(s.x<.0||s.x>1.||s.y<0.||s.y>1.||s.z>1.)return 0.;return step(s.z-.002,un(texture2D(t,s.xy)));}
float ph(float c){return .55+.9/pow(1.3-1.08*c,1.5)*.33;}
vec3 cone(int i,vec3 w,vec3 d){vec3 v=w-sp[i];float l=length(v);v/=l;float k=smoothstep(sa[i].x,sa[i].y,dot(v,sd[i]));return sc[i]*k/(l*l+2.)*ph(dot(v,-d));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){vec3 p=at(v),d=normalize((inv*vec4(p,0.)).xyz);float L=length(p);vec3 a=(lo-eye)/d,b=(hi-eye)/d,n=min(a,b),f=max(a,b);float s=max(max(max(n.x,n.y),n.z),0.),e=min(min(min(f.x,f.y),f.z),L);vec3 c=vec3(0.);if(e<=s){gl_FragColor=vec4(0.,0.,0.,1.);return;}
for(int i=0;i<8;i++){vec3 q=lp[i]-eye;float m=dot(q,d),h=sqrt(max(dot(q,q)-m*m,0.)+.16);c+=lc[i]*(atan((e-m)/h)-atan((s-m)/h))/h*.010;}
float dt=(e-s)/N,j=ign(gl_FragCoord.xy);vec3 g=vec3(0.);for(int i=0;i<24;i++){if(float(i)>=N)break;vec3 w=eye+d*(s+(float(i)+j)*dt);
if(sunOn>.5)g+=sunC*seen(tSun,mSun,w);if(son.x>.5)g+=cone(0,w,d)*seen(t0,m0,w);if(son.y>.5)g+=cone(1,w,d)*seen(t1,m1,w);if(son.z>.5)g+=cone(2,w,d)*seen(t2,m2,w);
if(canOn>.01)for(int k=0;k<12;k++){vec2 r=w.xz-cans[k];float y=max(hi.y-w.y,.05),q=length(r)/(.2+y*.42);g+=vec3(1.,.86,.66)*canOn*exp(-q*q*2.2)/(.6+y*.6);}}
gl_FragColor=vec4((c+g*dt)*dens,1.);}`;
// Focus. Things nearer or farther than the focus point melt into soft discs, the way a fast lens does it
const FOCUS = DEPTH + `uniform sampler2D tC;uniform vec2 px;uniform float zf,K,cap,N;
float coc(float z){return clamp(K*abs(z-zf)/max(z,.3),0.,cap);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){float z0=-zAt(v),c0=coc(z0),r0=ign(gl_FragCoord.xy)*6.2832;vec3 s=min(texture2D(tC,v).rgb,vec3(14.));float w=1.,big=c0;for(int i=1;i<56;i++){if(float(i)>=N)break;float t=sqrt(float(i)/N),a=float(i)*2.39996+r0;vec2 u=v+vec2(cos(a),sin(a))*t*cap*px;float z=-zAt(u),c=coc(z);if(z>z0+.2)c=min(c,c0*1.6);float k=smoothstep(t*cap-1.,t*cap+1.,c);vec3 q=min(texture2D(tC,u).rgb,vec3(14.));s+=q*k;w+=k;if(z<z0)big=max(big,c*k);}gl_FragColor=vec4(s/w,clamp(max(c0,big*.85)/3.,0.,1.));}`;
const FINISH = `uniform sampler2D tC,tA,b1,b2,b3,tV,tF,tS;uniform float expo,ao,bloom,air,dof,film,sat,con,seed;uniform vec4 box;uniform vec3 lift,gain;varying vec2 v;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture2D(tC,v).rgb;float a0=texture2D(tA,v).r;if(dof>.5){vec4 q0=texture2D(tF,v);c=mix(c,q0.rgb,q0.a);a0=mix(a0,1.,q0.a);}c*=expo;float m=max(c.r,max(c.g,c.b)),a=mix(1.,a0,ao);a=mix(a,1.,smoothstep(.85,1.7,m));c*=pow(vec3(a),vec3(1.,1.08,1.16));if(air>.5)c+=texture2D(tV,v).rgb*expo;
c+=(texture2D(b1,v).rgb*.30+texture2D(b2,v).rgb*.26+texture2D(b3,v).rgb*.24)*bloom;if(film>.5)c+=texture2D(b2,v).rgb*vec3(.12,.03,.0)+texture2D(tS,v).rgb*vec3(.30,.20,.12)*step(1.5,film);
m=max(max(c.r,max(c.g,c.b)),1e-5);float k=m<.72?m:.72+.28*(1.-exp(-(m-.72)/.42));vec3 q=c/m*k;q=mix(q,vec3(k),smoothstep(1.1,7.,m)*.72);
float l=dot(q,vec3(.2126,.7152,.0722));q=mix(vec3(l),q,1.05);q=mix(q,q*q*(3.-2.*q),.10);q=max(q,0.);
q=mix(q*12.92,1.055*pow(q,vec3(1./2.4))-.055,step(.0031308,q));if(film>.5){q=clamp(q,0.,1.);q=q*gain+lift*(1.-q);float y=dot(q,vec3(.2126,.7152,.0722));q=mix(vec3(y),q,sat);q=mix(q,q*q*(3.-2.*q),con);vec2 f=(v-box.xy)/(box.zw-box.xy),o=f*2.-1.;q*=1.-.34*pow(clamp(dot(o,o)*.5,0.,1.),1.6);float n=h(floor(gl_FragCoord.xy/1.5)+seed)-.5;q+=n*.034*(1.-.6*y);if(f.x<0.||f.x>1.||f.y<0.||f.y>1.)q*=.10;}
gl_FragColor=vec4(q+(h(gl_FragCoord.xy)-.5)/255.,1.);}`;

export function finisher(gl) {
  if (!gl.extensions.has('EXT_color_buffer_float') && !gl.extensions.has('EXT_color_buffer_half_float')) return null;
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), S = new T.Scene(), C = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; S.add(quad);
  const mat = (f, u) => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: f, uniforms: Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])), depthTest: false, depthWrite: false, toneMapped: false });
  const D = () => ({ tD: null, P: new T.Vector4(), nf: new T.Vector2(), ortho: 0, res: new T.Vector2() }), shade = mat(SHADE, { ...D(), px: new T.Vector2(), R: 1.5 }), smooth = mat(SMOOTH, { ...D(), tA: null, dir: new T.Vector2() }), bright = mat(BRIGHT, { tC: null, expo: 1, px: new T.Vector2() }), blur = mat(BLUR, { tC: null, dir: new T.Vector2() }), fin = mat(FINISH, { tC: null, tA: null, b1: null, b2: null, b3: null, tV: null, tF: null, tS: null, expo: 1, ao: 1, bloom: 1, air: 0, dof: 0, film: 0, sat: 1, con: 0, seed: 0, box: new T.Vector4(0, 0, 1, 1), lift: new T.Vector3(), gain: new T.Vector3(1, 1, 1) });
  const V3 = n => Array.from({ length: n }, () => new T.Vector3()), M4 = () => new T.Matrix4(), airM = mat(AIR, { ...D(), inv: M4(), mSun: M4(), m0: M4(), m1: M4(), m2: M4(), eye: new T.Vector3(), sunC: new T.Vector3(), lp: V3(8), lc: V3(8), sp: V3(3), sd: V3(3), sc: V3(3), sa: Array.from({ length: 3 }, () => new T.Vector2()), lo: new T.Vector3(), hi: new T.Vector3(), tSun: null, t0: null, t1: null, t2: null, dens: 0, N: 24, sunOn: 0, canOn: 0, son: new T.Vector3(), cans: Array.from({ length: 12 }, () => new T.Vector2()) }), focus = mat(FOCUS, { ...D(), tC: null, px: new T.Vector2(), zf: 10, K: 0, cap: 10, N: 56 });
  const half = (o = {}) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, ...o }), byte = () => new T.WebGLRenderTarget(4, 4, { depthBuffer: false });
  const depth = new T.DepthTexture(4, 4, T.UnsignedIntType), main = half({ depthBuffer: true, samples: 4, depthTexture: depth }), a1 = byte(), a2 = byte(), v1 = half(), v2 = half(), f1 = half(), s1 = half(), s2 = half(), B = [half(), half(), half(), half(), half(), half()]; let W = 0, H = 0, tested = false; const size = new T.Vector2(), me = { ao: 1, bloom: 1, air: null, film: null, fast: false }, lens = (u, cam) => { u.tD.value = depth; u.nf.value.set(cam.near, cam.far); u.res.value.set(W, H); u.ortho.value = 0; const t = Math.tan(cam.fov * Math.PI / 360); u.P.value.set(t * cam.aspect, t, 0, 0); };
  const pass = (m, to) => { quad.material = m; gl.setRenderTarget(to); gl.render(S, C); };
  me.render = (scene, cam) => {
    gl.getDrawingBufferSize(size); if (size.x !== W || size.y !== H) { W = size.x; H = size.y; main.setSize(W, H); for (const t of [a1, a2, v1, v2, f1]) t.setSize(Math.ceil(W / 2), Math.ceil(H / 2)); for (const t of [s1, s2]) t.setSize(Math.ceil(W / 8), Math.ceil(H / 8)); B.forEach((t, k) => { const s = 4 << (k >> 1); t.setSize(Math.max(2, Math.ceil(W / s)), Math.max(2, Math.ceil(H / s))); }); }
    const auto = gl.autoClear; gl.autoClear = true; gl.setRenderTarget(main); gl.render(scene, cam);
    if (me.ao) {
      for (const m of [shade, smooth]) { const u = m.uniforms; u.tD.value = depth; u.nf.value.set(cam.near, cam.far); u.res.value.set(W, H); u.ortho.value = cam.isOrthographicCamera ? 1 : 0; if (cam.isOrthographicCamera) u.P.value.set((cam.right - cam.left) / 2, (cam.top - cam.bottom) / 2, 0, 0); else { const t = Math.tan(cam.fov * Math.PI / 360); u.P.value.set(t * cam.aspect, t, 0, 0); } }
      shade.uniforms.px.value.set(1 / W, 1 / H); pass(shade, a1); smooth.uniforms.tA.value = a1.texture; smooth.uniforms.dir.value.set(2 / W, 0); pass(smooth, a2); smooth.uniforms.tA.value = a2.texture; smooth.uniforms.dir.value.set(0, 2 / H); pass(smooth, a1);
      if (!tested) { tested = true; const n = 24, buf = new Uint8Array(n * n * 4); let s = 0; try { gl.readRenderTargetPixels(a1, a1.width / 2 - n / 2 | 0, a1.height / 2 - n / 2 | 0, n, n, buf); for (let k = 0; k < buf.length; k += 4) s += buf[k]; } catch { } if (s / (n * n) < 60) me.ao = 0; } // Some devices cannot read depth, so shade switches itself off there
    }
    const u9 = fin.uniforms, A = me.air, F = me.film, flat = cam.isOrthographicCamera; u9.air.value = 0; u9.dof.value = 0; u9.film.value = F ? F.streak ? 2 : 1 : 0;
    if (A && A.dens > .004 && !flat) { // Shafts and glow in the air
      const u = airM.uniforms; lens(u, cam); u.inv.value.copy(cam.matrixWorld); u.eye.value.setFromMatrixPosition(cam.matrixWorld); u.dens.value = A.dens; u.N.value = me.fast ? 9 : 24; u.lo.value.copy(A.lo); u.hi.value.copy(A.hi); A.cans.forEach(([x, z], k) => u.cans.value[k].set(x, z)); u.canOn.value = A.can;
      A.points.forEach((l, k) => { u.lp.value[k].copy(l.position); u.lc.value[k].set(l.color.r, l.color.g, l.color.b).multiplyScalar(l.intensity * .1 * (l.userData.air ?? 1)); }); const sm = A.sun.shadow.map; u.sunOn.value = sm && A.sunK > .002 ? 1 : 0; u.tSun.value = sm?.texture || null; u.mSun.value.copy(A.sun.shadow.matrix); u.sunC.value.set(A.sun.color.r, A.sun.color.g, A.sun.color.b).multiplyScalar(A.sunK);
      const on = [0, 0, 0]; A.spots.forEach((l, k) => { const m = l.shadow.map; on[k] = m && l.intensity > .5 ? 1 : 0; u['t' + k].value = m?.texture || null; u['m' + k].value.copy(l.shadow.matrix); u.sp.value[k].setFromMatrixPosition(l.matrixWorld); u.sd.value[k].setFromMatrixPosition(l.target.matrixWorld).sub(u.sp.value[k]).normalize(); u.sc.value[k].set(l.color.r, l.color.g, l.color.b).multiplyScalar(l.intensity * (l.decay < 1.5 ? 1.5 : .34) * (l.userData.air ?? 1)); u.sa.value[k].set(Math.cos(l.angle), Math.cos(l.angle * (1 - l.penumbra * .85))); }); u.son.value.set(...on);
      pass(airM, v1); for (let j = 0; j < 2; j++) { blur.uniforms.tC.value = v1.texture; blur.uniforms.dir.value.set((1.2 + j) / v1.width, 0); pass(blur, v2); blur.uniforms.tC.value = v2.texture; blur.uniforms.dir.value.set(0, (1.2 + j) / v1.height); pass(blur, v1); } u9.air.value = 1; u9.tV.value = v1.texture;
    }
    if (F && F.K > .02 && !flat) { const u = focus.uniforms; lens(u, cam); u.tC.value = main.texture; u.px.value.set(1 / W, 1 / H); u.zf.value = F.zf; u.K.value = F.K; u.N.value = me.fast ? 20 : 56; u.cap.value = Math.min(H * .035, Math.max(3, F.K * 1.5)); pass(focus, f1); u9.dof.value = 1; u9.tF.value = f1.texture; }
    if (F) { u9.box.value.set(...F.box); u9.lift.value.set(...F.lift); u9.gain.value.set(...F.gain); u9.sat.value = F.sat; u9.con.value = F.con; u9.seed.value = Math.random() * 99; }
    const e = gl.toneMappingExposure; bright.uniforms.tC.value = main.texture; bright.uniforms.expo.value = e; bright.uniforms.px.value.set(2 / W, 2 / H); pass(bright, B[0]);
    for (let k = 0; k < 3; k++) { const a = B[k * 2], b = B[k * 2 + 1]; if (k) { blur.uniforms.tC.value = B[k * 2 - 2].texture; blur.uniforms.dir.value.set(0, 0); pass(blur, a); } for (let j = 0; j < 2; j++) { blur.uniforms.tC.value = a.texture; blur.uniforms.dir.value.set((1 + j) / a.width, 0); pass(blur, b); blur.uniforms.tC.value = b.texture; blur.uniforms.dir.value.set(0, (1 + j) / a.height); pass(blur, a); } }
    if (F?.streak) { blur.uniforms.tC.value = B[2].texture; blur.uniforms.dir.value.set(3 / s1.width, 0); pass(blur, s1); for (const k of [8, 17]) { blur.uniforms.tC.value = s1.texture; blur.uniforms.dir.value.set(k / s1.width, 0); pass(blur, s2); blur.uniforms.tC.value = s2.texture; blur.uniforms.dir.value.set(k * .6 / s1.width, 0); pass(blur, s1); } u9.tS.value = s1.texture; }
    Object.assign(fin.uniforms.tC, { value: main.texture }); fin.uniforms.tA.value = a1.texture; fin.uniforms.b1.value = B[0].texture; fin.uniforms.b2.value = B[2].texture; fin.uniforms.b3.value = B[4].texture; fin.uniforms.expo.value = e; fin.uniforms.ao.value = me.ao; fin.uniforms.bloom.value = me.bloom; pass(fin, null); gl.autoClear = auto;
  };
  return me;
}
// A nubby pile, so rugs catch light like wool
export const pile = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), d = x.createImageData(128, 128); let s = 9; for (let k = 0; k < 128 * 128; k++) { s = s * 16807 % 2147483647; const v = 90 + s / 2147483647 * 150 | 0; d.data.set([v, v, v, 255], k * 4); } x.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(9, 13); t.anisotropy = 8; return t; };
