// Lit bark with cuts in it, shared by the opening, the project trunk and the closing surface.
// view: canvas to show. cut: canvas holding the cuts. soft: a small blurred copy of it.
window.makeBark=(view,cut,soft)=>{
 const gl=view.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});
 if(!gl){const x=view.getContext('2d');return{resize(){},draw(){x.fillStyle='#000';x.fillRect(0,0,view.width,view.height);x.drawImage(cut,0,0)}}}
 const V='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
 const NOISE=`precision highp float;
 float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
 float bark(vec2 p){vec2 q=vec2(p.x*6.5,p.y*1.05);q.x+=1.9*fbm(q*vec2(.45,1.5));
  float r=1.-abs(2.*n(q)-1.);float r2=1.-abs(2.*n(q*vec2(2.1,1.7)+9.)-1.);
  return .62*(1.-pow(r,3.))+.22*(1.-pow(r2,4.))+.2*fbm(q*vec2(7.,5.));}`;
 const BARK=NOISE+`uniform float s,o;void main(){vec2 p=(gl_FragCoord.xy+vec2(0.,o))*s;float e=.0032,a=bark(p),x=bark(p+vec2(e,0)),y=bark(p+vec2(0,e));
  gl_FragColor=vec4(clamp(vec2(a-x,a-y)*9.+.5,0.,1.),clamp(a,0.,1.),1.);}`;
 const LIT=`precision highp float;uniform sampler2D B,G,S;uniform vec2 R;uniform vec3 L;uniform float P,V,C;
 float A(vec2 u){return texture2D(G,u).a;}
 void main(){vec2 u=gl_FragCoord.xy/R,e=P*1.6/R;vec4 b=texture2D(B,u),g=texture2D(G,u),s=texture2D(S,u);
  vec2 dg=vec2(A(u+vec2(e.x,0))-A(u-vec2(e.x,0)),A(u+vec2(0,e.y))-A(u-vec2(0,e.y)))
   +.8*vec2(A(u+vec2(e.x*2.6,0))-A(u-vec2(e.x*2.6,0)),A(u+vec2(0,e.y*2.6))-A(u-vec2(0,e.y*2.6)));
  vec3 n=normalize(vec3((b.xy-.5)*3.2*(1.-.8*g.a)+dg*.95,1.));
  vec3 v=L-vec3(u.x*R.x/R.y,u.y,0.);float q=length(v);v/=q;
  float f=max(dot(n,v),0.),t=1.5/(1.+5.5*q*q),sp=pow(max(dot(n,normalize(v+vec3(0,0,1))),0.),26.);
  vec3 warm=vec3(1.,.86,.7),w=mix(vec3(.045,.032,.028),vec3(.40,.28,.20),b.z*b.z)*warm*(f*t*1.55+.05)+warm*sp*t*.09;
  w*=1.-.45*smoothstep(.05,.6,s.a);w+=s.rgb*.13;
  float m=smoothstep(0.,.1,V*1.5-u.y-.35*b.z);w*=m;float r=2.*u.x-1.;w*=mix(1.,sqrt(max(0.,1.-r*r*.94)),C);
  vec3 c=g.rgb/max(g.a,.02);c*=(.86+.2*b.z)*(.76+.5*f*min(t,1.3));c+=warm*sp*t*.12;
  gl_FragColor=vec4(mix(w,c,smoothstep(.15,.75,g.a)),1.);}`;
 const prog=f=>{const p=gl.createProgram();for(const [y,s] of [[gl.VERTEX_SHADER,V],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(y);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);return p};
 const pb=prog(BARK),pl=prog(LIT),U=n=>gl.getUniformLocation(pl,n),uR=U('R'),uL=U('L'),uP=U('P'),uV=U('V'),uC=U('C');
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 const tex=i=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return x};
 const tb=tex(0);tex(1);tex(2);const fb=gl.createFramebuffer();
 gl.useProgram(pl);['B','G','S'].forEach((n,i)=>gl.uniform1i(U(n),i));
 const resize=(d,offset=0)=>{gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,view.width,view.height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tb,0);gl.viewport(0,0,view.width,view.height);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.useProgram(pb);gl.uniform1f(gl.getUniformLocation(pb,'s'),1/(520*d));gl.uniform1f(gl.getUniformLocation(pb,'o'),offset*d);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,tb)};
 const draw=(up,{light,W,H,d,grow=1,round=0})=>{if(up)for(const [i,c] of [[1,cut],[2,soft]]){gl.activeTexture(gl.TEXTURE0+i);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)}
  gl.useProgram(pl);gl.uniform2f(uR,view.width,view.height);gl.uniform3f(uL,light.x*W/H,1-light.y,light.z);gl.uniform1f(uP,d);gl.uniform1f(uC,round);gl.uniform1f(uV,grow);gl.drawArrays(gl.TRIANGLES,0,3)};
 view.addEventListener('webglcontextlost',e=>e.preventDefault());view.addEventListener('webglcontextrestored',()=>location.reload());
 return{resize,draw}};
