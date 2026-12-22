/* ---------- facades ----------
   One shader draws all walls of the city: windows with real depth (reveals, frames, sills), rooms behind the glass, blinds and curtains,
   reflections of sky and skyline, loggias, stone joints. Sizes are metres. The kind of each facade follows photos where I had some. */
const FST = {}, FROW = [];
function fst(n, o) { FST[n] = FROW.length; FROW.push({ n, bw: 3, fh: 3, ww: 1.3, wh: 1.45, sill: .95, rec: .16, ft: .06, nd: 2, tr: 0, f0: .1, fc: '#eeeeea', pat: 0, pw: 1.2, ph: .6, pj: .3, inf: 0, c2: '#555555', rb: 1, bl: 0, cu: .6, li: .4, rt: 0, sur: 0, rail: 0, led: 0, slab: 0, gt: '#eaf4f2', rk: 0, ...o }); }
/* housing */
fst('putz', { bw: 3.05, fh: 2.95, ww: 1.32, wh: 1.42, sill: .92, cu: .75, sur: .1 });
fst('putzb', { bw: 3.3, fh: 2.95, ww: 1.9, wh: 1.5, sill: .88, cu: .7, nd: 3 });
fst('platte', { bw: 3.6, fh: 2.8, ww: 1.85, wh: 1.4, sill: .9, rec: .1, cu: .75, pat: 4, pj: .38, nd: 2 });
fst('loggia', { bw: 3.6, fh: 2.8, ww: 3.3, wh: 2.55, sill: .06, rec: 1.25, ft: .07, nd: 3, cu: .7, rail: 1.02, c2: '#5f8f88', pat: 4, li: .45 });
fst('tower', { bw: 3.72, fh: 2.82, ww: 3.44, wh: 2.6, sill: .06, rec: 1.15, ft: .07, nd: 3, cu: .7, rail: 1.0, c2: '#3f8f85', li: .45, fc: '#e8ebe8' });
fst('towerend', { bw: 4.4, fh: 2.82, ww: .02, wh: .02, sill: 1, rec: .02, pat: 4, pj: .42 });
fst('towerst', { bw: 4.8, fh: 2.82, ww: 1.2, wh: 1.1, sill: 1.1, rec: .1, pat: 4, pj: .42, nd: 1, li: .3, cu: .1 });
fst('weiss', { bw: 3.7, fh: 3.05, ww: 2.35, wh: 2.2, sill: .3, rec: .2, fc: '#4b4037', nd: 2, cu: .55, f0: .13, led: .0, bl: .12 });
fst('weissl', { bw: 4.4, fh: 3.05, ww: 4.0, wh: 2.62, sill: .1, rec: 1.3, fc: '#4b4037', nd: 3, cu: .5, rail: 1.0, c2: '#7b6447', rk: 1, f0: .13 });
fst('band', { bw: 3.6, fh: 3.15, ww: 2.3, wh: 1.95, sill: .72, rec: .22, fc: '#3f3a36', nd: 2, cu: .45, inf: 1, c2: '#57504a', f0: .13, bl: .1 });
fst('bandl', { bw: 4.8, fh: 3.15, ww: 4.5, wh: 2.62, sill: .12, rec: 1.4, fc: '#3f3a36', nd: 3, cu: .45, rail: 1.0, c2: '#7d6a4c', rk: 1, f0: .13 });
fst('alt', { bw: 2.75, fh: 3.55, ww: 1.2, wh: 2.0, sill: .95, rec: .22, fc: '#d9d2c0', nd: 2, tr: .68, cu: .15, li: .02, sur: .16, bl: .0, ft: .07 });
fst('lost', { bw: 3.4, fh: 3.5, ww: 2.9, wh: 1.7, sill: 1.05, rec: .2, fc: '#c9c9c4', nd: 3, cu: .05, li: .01, ft: .07 });
/* offices, hotels */
fst('creme', { bw: 2.6, fh: 3.25, ww: 1.72, wh: 1.95, sill: .8, rec: .3, fc: '#7d8386', nd: 2, bl: .62, cu: 0, rt: 1, li: .2, rb: 2, f0: .12 });
fst('buero', { bw: 2.9, fh: 3.4, ww: 2.7, wh: 1.7, sill: .95, rec: .16, fc: '#d6d8d7', nd: 2, bl: .5, cu: 0, rt: 1, li: .22, rb: 2, f0: .13 });
fst('buerob', { bw: 2.7, fh: 3.4, ww: 1.75, wh: 1.85, sill: .9, rec: .22, fc: '#cfd2d1', nd: 2, bl: .4, cu: .1, rt: 1, li: .22, rb: 2 });
fst('hotel', { bw: 3.4, fh: 3.3, ww: 1.5, wh: 1.62, sill: .85, rec: .26, fc: '#4c5356', nd: 1, cu: .85, li: .5, pat: 1, pw: 1.1, ph: .55, pj: .28, f0: .13 });
fst('hotelm', { bw: 3.4, fh: 3.3, ww: 1.5, wh: 1.6, sill: .75, rec: .14, fc: '#4c5356', nd: 1, cu: .85, li: .5, pat: 2, pw: .68, ph: 3.3, pj: .3, f0: .13 });
fst('stein', { bw: 3.2, fh: 3.5, ww: 1.6, wh: 2.05, sill: .85, rec: .28, fc: '#565a58', nd: 2, cu: .4, li: .35, pat: 1, pw: 1.2, ph: .6, pj: .3, f0: .12 });
fst('steinlow', { bw: 2.4, fh: 3.6, ww: 2.02, wh: 2.85, sill: .06, rec: .3, fc: '#25282a', nd: 2, cu: 0, li: .5, rt: 2, rb: 4, pat: 1, pw: 1.25, ph: .6, pj: .3, f0: .13 });
fst('raster', { bw: 2.7, fh: 3.75, ww: 2.18, wh: 3.0, sill: .38, rec: .38, fc: '#22262a', nd: 1, bl: .28, cu: 0, rt: 1, li: .3, rb: 2, f0: .16, gt: '#d6e4e6', pat: 2, pw: 2.7, ph: 3.75, pj: .35 });
fst('glasb', { bw: 1.5, fh: 3.5, ww: 1.47, wh: 3.46, sill: .02, rec: .05, ft: .05, fc: '#8d989d', nd: 1, bl: .3, cu: 0, rt: 1, li: .25, rb: 4, slab: .95, c2: '#8ea3ad', f0: .2, gt: '#bcd6e2' });
fst('cw', { bw: 1.45, fh: 4.15, ww: 1.42, wh: 3.78, sill: .36, rec: .06, ft: .045, fc: '#30393b', nd: 1, bl: .05, cu: 0, rt: 2, li: .75, rb: 8, tr: .28, f0: .2, gt: '#bcdcd6' });
fst('spitze', { bw: 1.35, fh: 3.7, ww: 1.32, wh: 3.2, sill: .44, rec: .1, ft: .045, fc: '#c9d0d2', nd: 1, bl: .3, cu: 0, rt: 1, li: .4, rb: 4, f0: .2, gt: '#b8d4d8', inf: 0 });
fst('newa', { bw: 3.55, fh: 2.9, ww: 2.95, wh: 1.95, sill: .55, rec: .34, fc: '#e9eae8', nd: 2, cu: .85, li: .5, c2: '#9aa1a3', f0: .1 });
fst('dunkel', { bw: 2.7, fh: 3.4, ww: 2.3, wh: 2.5, sill: .5, rec: .1, fc: '#4a4e52', nd: 2, bl: .3, cu: 0, rt: 1, li: .3, rb: 2, pat: 2, pw: 1.35, ph: 3.4, pj: .35, f0: .16 });
fst('braun', { bw: 5.1, fh: 4.4, ww: 3.9, wh: 3.1, sill: .55, rec: .3, fc: '#3c3431', nd: 3, bl: .1, cu: 0, rt: 2, li: .6, rb: 2, pat: 2, pw: .42, ph: 4.4, pj: .4, f0: .16 });
fst('htw', { bw: 2.45, fh: 3.75, ww: 1.35, wh: 2.15, sill: .95, rec: .26, fc: '#ece9df', nd: 2, tr: .7, bl: .15, cu: .1, rt: 1, li: .15, rb: 3, sur: .14 });
/* ground floors, halls, the rest */
fst('laden', { bw: 4.2, fh: 4.1, ww: 3.7, wh: 2.85, sill: .22, rec: .32, fc: '#4a5052', nd: 3, cu: 0, li: .92, rt: 2, rb: 1, f0: .1, pat: 1, pw: 1.4, ph: .7, pj: .3 });
fst('ladenp', { bw: 4.2, fh: 4.0, ww: 3.5, wh: 2.7, sill: .3, rec: .26, fc: '#555b5d', nd: 2, cu: 0, li: .9, rt: 2, rb: 1, f0: .1 });
fst('retail', { bw: 5.2, fh: 4.6, ww: 4.3, wh: 3.1, sill: .5, rec: .3, fc: '#6b6f70', nd: 4, cu: 0, li: .8, rt: 2, rb: 1, f0: .12, pat: 1, pw: 1.5, ph: .75, pj: .3 });
fst('plain', { bw: 4.6, fh: 3.3, ww: 1.3, wh: 1.1, sill: 1.25, rec: .16, nd: 2, cu: .3, li: .12 });
fst('low', { bw: 3.1, fh: 3.1, ww: 2.5, wh: 2.2, sill: .02, rec: .12, ft: .0, nd: 1, slab: 9, c2: '#8c877c', li: 0, cu: 0, f0: .0 });
fst('sockel', { bw: 3, fh: 3, ww: .02, wh: .02, sill: 1, rec: .02, pat: 1, pw: 1.2, ph: .55, pj: .3 });

/* the station's own windows: they fill their opening */
fst('bogen', { ww: -1, wh: -1, sill: 0, rec: .02, ft: .07, nd: -1.05, tr: -1.05, fc: '#3f4446', rt: 1, li: .55, bl: 0, cu: 0, f0: .11, rb: 1 });
fst('arkadei', { ww: -1, wh: -1, sill: 0, rec: .02, ft: .05, nd: 3, tr: .72, fc: '#33383a', rt: 1, li: .5, bl: .15, cu: 0, f0: .08, rb: 1, rk: 3 });
fst('fenster', { rk: 3, ww: -1, wh: -1, sill: 0, rec: .02, ft: .06, nd: 3, tr: -1.0, fc: '#2b2c2c', rt: 3, li: .5, bl: 0, cu: 0, f0: .07, rb: 1, gt: '#dfe8e6' });
fst('tuer', { rk: 3, ww: -1, wh: -1, sill: 0, rec: .02, ft: .05, nd: 2, tr: .5, fc: '#38332d', rt: 1, li: .5, bl: .15, cu: 0, f0: .08, rb: 1, gt: '#e8e4da' });
fst('arkade', { ww: -1, wh: -1, sill: 0, rec: .02, ft: .07, nd: -1.35, tr: .62, fc: '#4a4f50', rt: 1, li: .3, bl: .25, cu: .1, f0: .11, rb: 1 });
fst('klein', { ww: -1, wh: -1, sill: 0, rec: .02, ft: .06, nd: 2, tr: 0, fc: '#4a4f50', rt: 1, li: .3, bl: .2, cu: .1, f0: .11, rb: 1 });

function facTex() {
  const n = FROW.length, d = new Float32Array(n * 32), c = h => { const k = new THREE.Color(h); return [k.r, k.g, k.b]; };
  FROW.forEach((s, i) => d.set([s.ww, s.wh, s.sill, s.rec, s.ft, s.nd, s.tr, s.f0, ...c(s.fc), s.pat, s.pw, s.ph, s.pj, s.inf, ...c(s.c2), s.rb, s.bl, s.cu, s.li, s.rt, s.sur, s.rail, s.led, s.slab, ...c(s.gt), s.rk], i * 32));
  const t = new THREE.DataTexture(d, 8, n, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t;
}
const FAC_FN = `
float h21(vec2 p){ p=fract(p*vec2(.1031,.1130)); float a=dot(p,p.yx+33.33); p+=a; return fract((p.x+p.y)*p.x*13.7+p.y*7.1); }
float bx(float x,float a,float b,float w){ return clamp((min(x+.5*w,b)-max(x-.5*w,a))/w,0.,1.); }
float vno(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
/* what a pane reflects: sky above a rough skyline, houses below it */
vec3 skyRef(vec3 R,float y){ float el=R.y/max(length(R.xz),.02), az=atan(R.z,R.x), q=az*9., i=floor(q), hh=.09+.2*h21(vec2(i,3.))*h21(vec2(floor(az*3.),7.))-y*.0035;
 vec3 k=textureLod(tSkyQ,vec2(fract(atan(R.z,-R.x)*.159155),asin(clamp(max(R.y,.03),-1.,1.))*.31831+.5),1.5).rgb*mix(1.12,1.,uNt);
 vec3 b=mix(vec3(.30,.285,.26),vec3(.17,.18,.18),h21(vec2(i,9.)))*(.75+.5*step(.5,fract(el*34.))*step(.4,fract(q*5.)))*mix(1.,.12,uNt); return mix(b,k,smoothstep(-.015,.02,el-hh)); }
`;
const FAC_MAIN = `
vec3 fEm=vec3(0.), fNn=vec3(0.); float fSh=1.; {
 int st=int(vF4.z+.5); vec4 S0=texelFetch(tSt,ivec2(0,st),0),S1=texelFetch(tSt,ivec2(1,st),0),S2=texelFetch(tSt,ivec2(2,st),0),S3=texelFetch(tSt,ivec2(3,st),0),S4=texelFetch(tSt,ivec2(4,st),0),S5=texelFetch(tSt,ivec2(5,st),0),S6=texelFetch(tSt,ivec2(6,st),0),S7=texelFetch(tSt,ivec2(7,st),0);
 vec2 C=vF4.xy; if(S0.x<0.){ S0.xy=C; S0.z=0.; } if(S1.y<0.) S1.y=max(1.,floor(C.x/-S1.y+.5)); float th_=S1.z<0.?C.y/max(1.,floor(C.y/-S1.z+.5)):0.; vec2 px=max(fwidth(vQ),vec2(1e-4)), id=floor(vQ/C), q=vQ-id*C; float sd=vF4.w*97.; float far=smoothstep(.22,.8,max(px.x/C.x,px.y/C.y));
 vec3 Nw=normalize(vNw), Tw=vec3(Nw.z,0.,-Nw.x), D=normalize(vW-cameraPosition), d=vec3(dot(D,Tw),D.y,max(-dot(D,Nw),.03)), s=vec3(dot(uSunT,Tw),uSunT.y,dot(uSunT,Nw)); if(abs(d.x)<1e-4) d.x=1e-4; if(abs(d.y)<1e-4) d.y=1e-4;
 float e0=vE.x<0.?.7:vE.x*vE.x*2., dn=mix(1.,.05,uNt);
 /* the wall */
 vec3 w=diffuseColor.rgb, wr=w; float n1=vno(vQ*vec2(.21,.13)+sd), n2=vno(vQ*vec2(2.1,.45)+sd*3.); w*=.9+.13*n1+.07*n2;
 if(S2.w>.5){ vec2 z=S3.xy, g=S2.w>3.5?q:S2.w>1.5?vQ:vQ; if(S2.w<1.5) g.x+=z.x*.5*mod(floor(g.y/z.y),2.); vec2 c=S2.w>3.5?C:z, i=S2.w>3.5?id:floor(g/c), f=S2.w>3.5?q:g-i*c; float hw=S2.w>3.5?.016:.006, j=1.-bx(f.x,hw,c.x-hw,px.x)*bx(f.y,hw,c.y-hw,px.y); w*=(1.-S3.z*j)*(1.+(S2.w<3.5?.1:.03)*(h21(i+sd)-.5)*(1.-far)); }
 if(S6.z>0.) w=mix(w,S4.rgb,bx(q.y,0.,S6.z,px.y));
 vec2 w0=vec2((C.x-S0.x)*.5,S0.z), w1=w0+S0.xy;
 if(S3.w>.5) w=mix(w,S4.rgb*(.93+.1*n2),bx(q.y,w0.y,w1.y,px.y));
 if(S6.x>0.){ float a=bx(q.x,w0.x-S6.x,w1.x+S6.x,px.x)*bx(q.y,w0.y-S6.x*.7,w1.y+S6.x,px.y); w=mix(w,wr*1.09+.02,a*.8); }
 if(S0.x>.1&&S6.y<.1&&S1.x>.01){ float a=bx(q.x,w0.x-.05,w1.x+.05,px.x); w=mix(w,vec3(.62,.62,.6),a*bx(q.y,w0.y-.05,w0.y,px.y)); w*=1.-.4*a*bx(q.y,w0.y-.19,w0.y-.05,px.y); w*=1.-.13*a*smoothstep(1.,0.,(w0.y-q.y)*1.1)*step(q.y,w0.y)*n2; }
 float cov=S0.x<.1?0.:bx(q.x,w0.x,w1.x,px.x)*bx(q.y,w0.y,w1.y,px.y); vec3 wc=w;
 if(cov>.003){
  vec2 p0=clamp(q,w0+.002,w1-.002), dz=d.xy/d.z, sz=s.xy/max(s.z,.02); float rd=S0.w; vec2 lim=vec2(d.x>0.?w1.x:w0.x,d.y>0.?w1.y:w0.y), t=(lim-p0)/dz; float zr=min(t.x,t.y), sl=smoothstep(0.,.05,s.z);
  float hr=h21(id+sd), hs=h21(id.yx*1.31+sd+5.), hc=h21(id*1.7+sd+11.);
  /* average, for far away */
  vec3 av; { vec3 R=reflect(D,Nw); float F=S1.w+(1.-S1.w)*pow(1.-max(dot(-D,Nw),0.),5.); vec3 room=mix(vec3(.055,.058,.056),vec3(.3,.29,.27),S5.x*.35+S5.y*.3)*e0*dn; if(S5.w>1.5) room+=vec3(.12,.11,.09)*dn*step(S5.w,2.5); room+=uNt*S5.z*(S5.w>.5?vec3(.62,.56,.42):vec3(.62,.42,.22))*.55; av=mix(room*S7.rgb,S7.w>2.5?vec3(.2)*e0:skyRef(R,vW.y),F); }
  if(zr<rd){ vec2 hp=p0+dz*zr; bool sx=t.x<t.y; fNn=sx?-sign(d.x)*Tw:vec3(0.,-sign(d.y),0.); wc=(S0.w>.9?wr*.93:wr)*(1.-.42*zr/rd); vec2 e=hp+sz*zr; float a=smoothstep(w0.x-.03,w0.x+.03,e.x)*smoothstep(w1.x+.03,w1.x-.03,e.x)*smoothstep(w1.y+.03,w1.y-.03,e.y)*step(w0.y-.03,e.y); if(S6.y>0.) a*=step(w0.y+S6.y,e.y); fSh=a*sl; if(rd>.9) wc*=mix(.62,1.,1.-zr/rd); }
  else { vec2 p1=p0+dz*rd, g=p1-w0, e=p1+sz*rd; float a=smoothstep(w0.x-.03,w0.x+.03,e.x)*smoothstep(w1.x+.03,w1.x-.03,e.x)*smoothstep(w1.y+.03,w1.y-.03,e.y)*step(w0.y-.03,e.y); if(S6.y>0.) a*=step(w0.y+S6.y,e.y); fSh=a*sl; float ao=rd>.9?.5:1.-.3*smoothstep(.22,0.,min(min(g.x,S0.x-g.x),S0.y-g.y))*smoothstep(.05,.2,rd);
   float cw=S0.x/S1.y, gx=mod(g.x,cw), ft=S1.x, ty=S1.z*S0.y; vec2 pg=vec2(px.x,px.y)*1.1; float fr=1.-bx(gx,ft*.6,cw-ft*.6,pg.x)*bx(g.y,ft,S0.y-ft,pg.y); if(S1.z>0.) fr=max(fr,bx(g.y,ty-ft*.45,ty+ft*.45,pg.y)); if(th_>0.) fr=max(fr,1.-bx(mod(g.y,th_),ft*.4,th_-ft*.4,pg.y)); if(ft<.001) fr=0.;
   float sp=S6.w>0.?bx(g.y,-1.,S6.w-S0.z,pg.y):0.; vec2 pid=id*vec2(7.,2.)+vec2(floor(g.x/cw),th_>0.?floor(g.y/th_):g.y>ty&&S1.z>0.?1.:0.);
   vec2 jn=(vec2(h21(pid+sd),h21(pid.yx+sd+9.))-.5)*vec2(.022,.014)*(1.-far); jn+=.004*sin(g*vec2(2.6,1.9)+hr*6.); vec3 nn=normalize(Nw+Tw*jn.x+vec3(0.,jn.y,0.)), R=reflect(D,nn); float F=S1.w+(1.-S1.w)*pow(1.-max(dot(-D,nn),0.),5.); vec3 rf=S7.w>2.5?mix(vec3(.13,.125,.115),vec3(.30,.30,.29),smoothstep(-.15,.4,R.y))*(e0*.9+.05)*mix(1.,.5,uNt):skyRef(R,vW.y);
   /* the room: a box behind the wall */
   float rb=S4.w, rk=S5.w, RW=C.x*rb, RD=rk>1.5?6.5:rk>.5?5.2:4.2, bi=mod(id.x,rb), hq=h21(vec2(floor(id.x/rb),id.y)+sd*1.3+2.), H=C.y-.3; vec3 r0=vec3(bi*C.x+p1.x,p1.y,0.), rl=vec3(d.x>0.?RW-r0.x:-r0.x,d.y>0.?H-r0.y:.02-r0.y,RD), rt=rl/d; float tt=min(rt.x,min(rt.y,rt.z)); vec3 hp=r0+d*tt, rc;
   vec3 wt=mix(vec3(.80,.77,.70),mix(vec3(.72,.66,.52),vec3(.62,.70,.70),hq),.55); float dl=1./(1.+.16*hp.z*hp.z); bool back=tt==rt.z, up=tt==rt.y&&d.y>0.;
   if(back){ rc=wt; vec2 b=hp.xy; if(rk>1.5){ float r=floor(b.y/.42), c1=h21(vec2(floor(b.x/(.16+.2*h21(vec2(r,hq*9.)))),r)+hq*31.); vec3 pc=mix(vec3(.62,.56,.47),.5+.45*cos(6.283*(c1*3.+vec3(0.,.33,.67))),.38)*(.55+.6*c1); rc=b.y<2.2?mix(vec3(.2,.17,.14),pc,step(.12,fract(b.y/.42))):wt; } else { float x0=h21(vec2(hq,2.))*RW*.6; if(b.x>x0&&b.x<x0+1.5&&b.y<(hq>.5?2.05:.85)) rc=mix(vec3(.33,.25,.18),vec3(.6,.6,.58),step(.6,h21(vec2(hq,4.)))); else if(b.y>1.3&&b.y<1.95&&abs(b.x-x0-2.6)<.45) rc=mix(vec3(.2,.3,.4),vec3(.5,.25,.18),h21(vec2(hq,6.))); } }
   else if(tt==rt.y) rc=up?vec3(.82):(rk>1.5?vec3(.5,.47,.42):mix(vec3(.36,.27,.19),vec3(.32,.33,.35),step(.5,hq))); else rc=wt*.92;
   float lon=step(h21(vec2(floor(id.x/rb),id.y)*1.9+sd+21.),S5.z), lp=0.; if(up){ vec2 c=abs(fract(hp.xz/vec2(1.9,1.7))-.5); lp=rk>.5?step(c.x,.1)*step(c.y,.36):0.; }
   vec3 lc=rk>.5?vec3(1.,.93,.80):mix(vec3(1.,.68,.36),vec3(1.,.82,.58),hq); float li=rk>1.5?1.:mix(rk>.5?lon*.5:0.,lon,uNt); vec3 room=rc*(e0*dn*.30*dl*vec3(.95,1.,1.04)+lc*li*mix(rk>1.5?.34:.16,.95,uNt)*(rk>.5?1.:1.1/(1.+.05*dot(hp.xz-vec2(RW*.5,2.),hp.xz-vec2(RW*.5,2.))))+lc*lp*li*1.6);
   if(rk>2.5) room=mix(vec3(.34,.345,.335),vec3(.60,.64,.66),clamp(g.y/S0.y,0.,1.))*(e0*.35+.5)*dn*.42+vec3(.30,.24,.15)*uNt*.35;
   /* things standing in a shop: two rows */
   if(rk>1.5&&rk<2.5) for(int i=0;i<2;i++){ float zz=i==0?1.1:3.1, tz=zz/d.z; if(tz<tt){ vec3 o=r0+d*tz; float c=floor(o.x/1.15), h=h21(vec2(c,float(i)*3.+hq*17.)), top=.85+.75*h, r=floor(o.y/.3); if(h>.22&&fract(o.x/1.15)>.12&&fract(o.x/1.15)<.88&&o.y<top){ float c1=h21(vec2(floor(o.x/.13),r)+h*31.); vec3 pc=mix(vec3(.6,.55,.48),.5+.42*cos(6.283*(c1*.5+h*2.+vec3(0.,.3,.6))),.42)*(.6+.55*c1); room=mix(vec3(.16),pc,step(.16,fract(o.y/.3)))*(e0*dn*.34/(1.+zz*.4)+lc*mix(.32,.9,uNt)); break; } } }
   /* blinds, curtains */
   vec3 cl=vec3(0.); float cm=0., v=g.y/S0.y, x=g.x/S0.x; if(hc<S5.x){ float dr=1.-(hs<.45?1.:.25+.6*hs); cm=smoothstep(dr-.004,dr+.004,v); float y=fract(g.y/.075); cl=vec3(.56,.57,.56)*mix(1.,.6+.5*y,1.-smoothstep(.02,.06,pg.y)); } else if(hc<S5.x+S5.y){ if(hs<.38){ float a=.13+.12*hr; cm=max(smoothstep(a+.01,a-.01,x),smoothstep(1.-a-.01,1.-a+.01,x)); cl=mix(vec3(.75,.72,.64),vec3(.55,.42,.36),step(.8,hr)); } else if(hs<.8){ cm=.55; cl=vec3(.80,.80,.77); } else { cm=smoothstep(.45-.02,.45+.02,v); cl=vec3(.78,.75,.68); } cl*=.86+.14*sin(g.x*(26.+18.*hr))*(1.-smoothstep(.02,.08,pg.x)); }
   room=mix(room,cl*(e0*dn*.62+lc*li*uNt*.55),cm); vec3 gl=mix(room*S7.rgb,rf,F); if(sp>0.) gl=mix(gl,mix(S4.rgb*e0*dn*.62,rf,F*.8),sp);
   fEm=gl*(1.-fr); wc=S2.rgb*fr*ao; if(rd>.9) fEm*=.62+.38*smoothstep(.0,1.,v); }
  /* railing of a loggia or a French window, flush with the wall */
  if(S6.y>0.){ float r=bx(q.y,w0.y,w0.y+S6.y,px.y); if(S7.w>.5) r*=max(1.-.55*(1.-smoothstep(.02,.09,px.x))*step(.42,fract(q.x/.12)),bx(q.y,w0.y+S6.y-.06,w0.y+S6.y,px.y)); wc=mix(wc,S4.rgb*(.92+.12*hr),r); fEm*=1.-r; if(r>.5){ fSh=1.; fNn=vec3(0.); } }
  fEm=mix(fEm,av,far); wc=mix(wc,S2.rgb*.12,far); if(far>.5) fNn=vec3(0.); if(far>.9) fSh=1.; fEm*=cov; if(cov<.5){ fSh=1.; fNn=vec3(0.); } }
 diffuseColor.rgb=mix(w,wc,cov);
}
`;
function facMaterial() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true }), T = facTex(); m.userData.key = 'fac'; m.onBeforeCompile = s => { Object.assign(s.uniforms, { tSt: { value: T }, tSkyQ: U.tSkyQ, uSunT: U.uSunT, uNt: U.uNt });
    s.vertexShader = 'attribute vec4 aF; varying vec2 vQ; flat varying vec4 vF4;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vQ=uv; vF4=aF;');
    s.fragmentShader = 'varying vec2 vQ; flat varying vec4 vF4; uniform sampler2D tSt,tSkyQ; uniform vec3 uSunT; uniform float uNt;\n' + FAC_FN + s.fragmentShader.replace('#include <map_fragment>', '').replace('#include <color_fragment>', '#include <color_fragment>\n' + FAC_MAIN).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if(dot(fNn,fNn)>.5) normal=normalize((viewMatrix*vec4(fNn,0.)).xyz);').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directDiffuse*=fSh; totalEmissiveRadiance+=fEm;'); };
  return m;
}
/* walls of the city, collected for one mesh */
const FWS = {}, fwOf = l => FWS[l] ??= { p: [], n: [], t: [], c: [], f: [], i: [] };
/* an opening of any shape (from arcade), filled with one window or door of the given kind */
function facPoly(layer, ring, st, o = {}) { const F = fwOf(layer), a = ring[0], b = ring[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], ys = ring.map(r => r[2]), y0 = Math.min(...ys), H = Math.max(...ys) - y0, N = [e[1], 0, e[0]], b0 = F.p.length / 3, sd = o.sd ?? hash2(a[0] * .7, a[1] * 1.3), k = o.k || [.9, .9, .9]; for (const r of ring) { F.p.push(r[0], r[2], -r[1]); F.n.push(...N); F.t.push((r[0] - a[0]) * e[0] + (r[1] - a[1]) * e[1], r[2] - y0); F.c.push(...k); F.f.push(L, H, FST[st], sd); } for (let i = 1; i < ring.length - 1; i++) F.i.push(b0, b0 + i, b0 + i + 1); }
/* wall between two points from height h0 to h1: whole bays and storeys, cut into pieces for the calculated light */
function facWall(a, b, h0, h1, st, k, o = {}) {
  const S = FROW[FST[st]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), H = h1 - h0; if (L < .05 || H < .05) return; const nb = o.nb || Math.max(1, Math.round(L / S.bw)), nf = o.nf || Math.max(1, Math.round(H / S.fh)), bw = L / nb, fh = H / nf, narrow = L < S.ww + .5, id = narrow ? FST.sockel : FST[st], N = [(b[1] - a[1]) / L, 0, (b[0] - a[0]) / L], sd = o.sd ?? hash2(a[0] * .7, a[1] * 1.3), nx = Math.max(1, Math.ceil(L / 7)), ys = [0, 2.4, 5.5, 11, 20, 34, 60].filter(y => y < H - .8).concat(H), k0 = o.k0 || k, FW = fwOf(o.to || 'city'), b0 = FW.p.length / 3;
  for (const y of ys) for (let i = 0; i <= nx; i++) { const f = i / nx, c = y === 0 ? k0 : k; FW.p.push(lerp(a[0], b[0], f), h0 + y, -lerp(a[1], b[1], f)); FW.n.push(...N); FW.t.push(f * L, y); FW.c.push(c[0], c[1], c[2]); FW.f.push(bw, fh, id, sd); }
  for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < nx; i++) { const q = b0 + j * (nx + 1) + i; FW.i.push(q, q + 1, q + nx + 2, q, q + nx + 2, q + nx + 1); }
  return { nb, nf, bw, fh, N, L };
}
function flushFac(layer, mat) {
  const FW = fwOf(layer); if (!FW.i.length) return; const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(FW.p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(FW.n, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(FW.t, 2)); q.setAttribute('color', new THREE.Float32BufferAttribute(FW.c, 3)); q.setAttribute('aF', new THREE.Float32BufferAttribute(FW.f, 4)); q.setIndex(FW.i);
  const m = new THREE.Mesh(lit(q, layer + '.' + mat), M[mat]); m.name = layer + '.' + mat; m.castShadow = m.receiveShadow = true; (LAYERS[layer] ??= { geo: {}, group: new THREE.Group() }).group.add(m);
}
