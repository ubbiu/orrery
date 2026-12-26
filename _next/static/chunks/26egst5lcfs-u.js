(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,61499,a=>{"use strict";var b=a.i(43476),c=a.i(71645),d=a.i(98903);let e=(0,c.createContext)(null);function f({iterations:a=10,ms:b=250,threshold:g=.75,step:h=.1,factor:i=.5,flipflops:j=1/0,bounds:k=a=>a>100?[60,100]:[40,60],onIncline:l,onDecline:m,onChange:n,onFallback:o,children:p}){let[q,r]=(0,c.useState)(()=>({fps:0,index:0,factor:i,flipped:0,refreshrate:0,fallback:!1,frames:[],averages:[],subscriptions:new Map,subscribe:a=>{let b=Symbol();return q.subscriptions.set(b,a.current),()=>void q.subscriptions.delete(b)}})),s=0;return(0,d.f)(()=>{let{frames:c,averages:d}=q;if(!q.fallback&&d.length<a){c.push(performance.now());let e=c[c.length-1]-c[0];if(e>=b){if(q.fps=Math.round(c.length/e*1e3)/1,q.refreshrate=Math.max(q.refreshrate,q.fps),d[q.index++%a]=q.fps,d.length===a){let[b,c]=k(q.refreshrate),e=d.filter(a=>a>=c),f=d.filter(a=>a<b);e.length>a*g&&(q.factor=Math.min(1,q.factor+h),q.flipped++,l&&l(q),q.subscriptions.forEach(a=>a.onIncline&&a.onIncline(q))),f.length>a*g&&(q.factor=Math.max(0,q.factor-h),q.flipped++,m&&m(q),q.subscriptions.forEach(a=>a.onDecline&&a.onDecline(q))),s!==q.factor&&(s=q.factor,n&&n(q),q.subscriptions.forEach(a=>a.onChange&&a.onChange(q))),q.flipped>j&&!q.fallback&&(q.fallback=!0,o&&o(q),q.subscriptions.forEach(a=>a.onFallback&&a.onFallback(q))),q.averages=[]}q.frames=[]}}}),c.createElement(e.Provider,{value:q},p)}var g=a.i(30353),h=a.i(8560),i=a.i(90072);a.S([i,"ACESFilmicToneMapping,c2,AddEquation,qR,AddOperation,Kc,AdditiveAnimationBlendMode,Ti,AdditiveBlending,tq,AgXToneMapping,Li,AlphaFormat,jL,AlwaysCompare,IL,AlwaysDepth,Io,AlwaysStencilFunc,nS,AmbientLight,C3,AnimationAction,iB,AnimationClip,a7,AnimationLoader,bz,AnimationMixer,EV,AnimationObjectGroup,j_,AnimationUtils,Je,ArcCurve,lv,ArrayCamera,sm,ArrowHelper,lO,AttachedBindMode,CI,Audio,H,AudioAnalyser,He,AudioContext,g$,AudioListener,pl,AudioLoader,iw,AxesHelper,n8,BackSide,tw,BasicDepthPacking,Yx,BasicShadowMap,bS,BatchedMesh,Hl,BezierInterpolant,IF,Bone,So,BooleanKeyframeTrack,CA,Box2,Xl,Box3,VQ,Box3Helper,rp,BoxGeometry,kG,BoxHelper,av,BufferAttribute,f5,BufferGeometry,ld,BufferGeometryLoader,Kb,ByteType,tr,Cache,BO,Camera,VT,CameraHelper,gO,CanvasTexture,Nk,CapsuleGeometry,aQ,CatmullRomCurve3,$7,CineonToneMapping,d4,CircleGeometry,x5,ClampToEdgeWrapping,Jr,Clock,mR,Color,Es,ColorKeyframeTrack,Hw,ColorManagement,v0,Compatibility,zH,CompressedArrayTexture,wQ,CompressedCubeTexture,zn,CompressedTexture,ZR,CompressedTextureLoader,pt,ConeGeometry,e0,ConstantAlphaFactor,Zl,ConstantColorFactor,Zh,Controls,w1,CubeCamera,pg,CubeDepthTexture,Ag,CubeReflectionMapping,Zm,CubeRefractionMapping,oE,CubeTexture,z0,CubeTextureLoader,Mt,CubicBezierCurve,qc,CubicBezierCurve3,Kt,CubicInterpolant,Xv,CullFaceBack,b$,CullFaceFront,Xe,CullFaceFrontBack,pA,CullFaceNone,I5,Curve,c_,CurvePath,WE,CustomBlending,UM,CustomToneMapping,lG,CylinderGeometry,o1,Cylindrical,Vn,Data3DTexture,HY,DataArrayTexture,N,DataTexture,U7,DataTextureLoader,Iq,DataUtils,km,DecrementStencilOp,D$,DecrementWrapStencilOp,$G,DefaultLoadingManager,rA,DepthFormat,tF,DepthStencilFormat,nE,DepthTexture,ei,DetachedBindMode,OH,DirectionalLight,ya,DirectionalLightHelper,mZ,DiscreteInterpolant,sB,DodecahedronGeometry,Va,DoubleSide,Vs,DstAlphaFactor,bf,DstColorFactor,eq,DynamicCopyUsage,yF,DynamicDrawUsage,DT,DynamicReadUsage,Af,EdgesGeometry,nC,EllipseCurve,ig,EqualCompare,WG,EqualDepth,u4,EqualStencilFunc,CW,EquirectangularReflectionMapping,qM,EquirectangularRefractionMapping,fe,Euler,FS,EventDispatcher,q7,ExternalTexture,UN,ExtrudeGeometry,Jy,FileLoader,qJ,Float16BufferAttribute,OS,Float32BufferAttribute,ki,FloatType,h5,Fog,n5,FogExp2,IM,FramebufferTexture,v6,FrontSide,de,Frustum,eW,FrustumArray,ft,GLBufferAttribute,bj,GLSL1,oJ,GLSL3,n,GreaterCompare,UW,GreaterDepth,fu,GreaterEqualCompare,Yi,GreaterEqualDepth,mT,GreaterEqualStencilFunc,VC,GreaterStencilFunc,QX,GridHelper,TK,Group,C9,HTMLTexture,mU,HalfFloatType,HN,HemisphereLight,VF,HemisphereLightHelper,G$,IcosahedronGeometry,Pg,ImageBitmapLoader,li,ImageLoader,x1,ImageUtils,ph,IncrementStencilOp,vM,IncrementWrapStencilOp,n2,InstancedBufferAttribute,VZ,InstancedBufferGeometry,Kx,InstancedInterleavedBuffer,hC,InstancedMesh,YJ,Int16BufferAttribute,fs,Int32BufferAttribute,z7,Int8BufferAttribute,dn,IntType,_h,InterleavedBuffer,k4,InterleavedBufferAttribute,Zq,Interpolant,fN,InterpolateBezier,g3,InterpolateDiscrete,wu,InterpolateLinear,cf,InterpolateSmooth,hG,InterpolationSamplingMode,bJ,InterpolationSamplingType,gY,InvertStencilOp,d5,KeepStencilOp,HR,KeyframeTrack,DI,LOD,T4,LatheGeometry,rj,Layers,DV,LessCompare,BI,LessDepth,Ku,LessEqualCompare,Ey,LessEqualDepth,WO,LessEqualStencilFunc,A0,LessStencilFunc,v1,Light,Ms,LightProbe,Te,LightShadow,Ws,Line,DL,Line3,_i,LineBasicMaterial,NQ,LineCurve,n6,LineCurve3,CH,LineDashedMaterial,rd,LineLoop,XK,LineSegments,a1,LinearFilter,VV,LinearInterpolant,wC,LinearMipMapLinearFilter,Zw,LinearMipMapNearestFilter,Y1,LinearMipmapLinearFilter,Q4,LinearMipmapNearestFilter,_j,LinearSRGBColorSpace,Rg,LinearToneMapping,N9,LinearTransfer,R7,Loader,cD,LoaderUtils,kZ,LoadingManager,im,LoopOnce,ix,LoopPingPong,tn,LoopRepeat,H8,MOUSE,vN,Material,C2,MaterialBlending,sM,MaterialLoader,vr,MathUtils,rB,Matrix2,p9,Matrix3,hm,Matrix4,nd,MaxEquation,Fb,Mesh,kE,MeshBasicMaterial,p$,MeshDepthMaterial,QQ,MeshDistanceMaterial,JA,MeshLambertMaterial,ht,MeshMatcapMaterial,wi,MeshNormalMaterial,y6,MeshPhongMaterial,Z8,MeshPhysicalMaterial,Ox,MeshStandardMaterial,aV,MeshToonMaterial,bR,MinEquation,Tv,MirroredRepeatWrapping,p2,MixOperation,yG,MultiplyBlending,HU,MultiplyOperation,Dv,NearestFilter,r8,NearestMipMapLinearFilter,$h,NearestMipMapNearestFilter,Rh,NearestMipmapLinearFilter,Iy,NearestMipmapNearestFilter,o8,NeutralToneMapping,x8,NeverCompare,K5,NeverDepth,G3,NeverStencilFunc,T0,NoBlending,A1,NoColorSpace,Ik,NoNormalPacking,nN,NoToneMapping,rK,NormalAnimationBlendMode,Aq,NormalBlending,F_,NormalGAPacking,GW,NormalRGPacking,AK,NotEqualCompare,ej,NotEqualDepth,tt,NotEqualStencilFunc,nY,NumberKeyframeTrack,KC,Object3D,t,ObjectLoader,JD,ObjectSpaceNormalMap,dV,OctahedronGeometry,R6,OneFactor,Vt,OneMinusConstantAlphaFactor,Cn,OneMinusConstantColorFactor,LP,OneMinusDstAlphaFactor,PX,OneMinusDstColorFactor,_k,OneMinusSrcAlphaFactor,oL,OneMinusSrcColorFactor,b4,OrthographicCamera,Sc,PCFShadowMap,i8,PCFSoftShadowMap,up",0,h,"PMREMGenerator,c",0,i,"Path,pB,PerspectiveCamera,zm,Plane,_m,PlaneGeometry,CQ,PlaneHelper,WJ,PointLight,SN,PointLightHelper,zs,Points,sy,PointsMaterial,Nj,PolarGridHelper,bL,PolyhedronGeometry,Ko,PositionalAudio,n3,PropertyBinding,lx,PropertyMixer,NE,QuadraticBezierCurve,AG,QuadraticBezierCurve3,pN,Quaternion,as,QuaternionKeyframeTrack,eb,QuaternionLinearInterpolant,of,R11_EAC_Format,va,RED_GREEN_RGTC2_Format,an,RED_RGTC1_Format,jX,REVISION,Tu,RG11_EAC_Format,M7,RGBADepthPacking,Wq,RGBAFormat,W1,RGBAIntegerFormat,Hi,RGBA_ASTC_10x10_Format,h4,RGBA_ASTC_10x5_Format,lD,RGBA_ASTC_10x6_Format,sC,RGBA_ASTC_10x8_Format,$s,RGBA_ASTC_12x10_Format,Am,RGBA_ASTC_12x12_Format,pa,RGBA_ASTC_4x4_Format,Ap,RGBA_ASTC_5x4_Format,CY,RGBA_ASTC_5x5_Format,$c,RGBA_ASTC_6x5_Format,te,RGBA_ASTC_6x6_Format,GB,RGBA_ASTC_8x5_Format,eo,RGBA_ASTC_8x6_Format,GI,RGBA_ASTC_8x8_Format,NA,RGBA_BPTC_Format,Sh,RGBA_ETC2_EAC_Format,zJ,RGBA_PVRTC_2BPPV1_Format,bM,RGBA_PVRTC_4BPPV1_Format,kQ,RGBA_S3TC_DXT1_Format,UP,RGBA_S3TC_DXT3_Format,Cv,RGBA_S3TC_DXT5_Format,U8,RGBDepthPacking,U6,RGBFormat,rs,RGBIntegerFormat,Sa,RGB_BPTC_SIGNED_Format,jY,RGB_BPTC_UNSIGNED_Format,J2,RGB_ETC1_Format,Lx,RGB_ETC2_Format,PE,RGB_PVRTC_2BPPV1_Format,rH,RGB_PVRTC_4BPPV1_Format,BF,RGB_S3TC_DXT1_Format,Ba,RGDepthPacking,X4,RGFormat,V9,RGIntegerFormat,PB,RawShaderMaterial,or,Ray,Wk,Raycaster,zx,RectAreaLight,aU,RedFormat,Tr,RedIntegerFormat,at,ReinhardToneMapping,Gr,RenderObjectRefreshType,L,RenderTarget,k$,RenderTarget3D,C8,RepeatWrapping,FP,ReplaceStencilOp,zA,ReverseSubtractEquation,k,RingGeometry,qZ,SIGNED_R11_EAC_Format,QR,SIGNED_RED_GREEN_RGTC2_Format,r2,SIGNED_RED_RGTC1_Format,N3,SIGNED_RG11_EAC_Format,j6,SRGBColorSpace,nj,SRGBTransfer,W7,Scene,P6",0,h,"ShaderChunk,Y,ShaderLib,_",0,i,"ShaderMaterial,Zg,ShadowMaterial,r7,Shape,Ow,ShapeGeometry,pY,ShapePath,RC,ShapeUtils,DE,ShortType,Fh,Skeleton,S$,SkeletonHelper,xV,SkinnedMesh,mN,Source,j$,Sphere,L0,SphereGeometry,Gu,Spherical,tQ,SphericalHarmonics3,uk,SplineCurve,p,SpotLight,Ou,SpotLightHelper,VG,Sprite,r$,SpriteMaterial,xK,SrcAlphaFactor,tx,SrcAlphaSaturateFactor,AP,SrcColorFactor,Ch,StaticCopyUsage,P2,StaticDrawUsage,f8,StaticReadUsage,wL,StereoCamera,Av,StreamCopyUsage,GS,StreamDrawUsage,cq,StreamReadUsage,_K,StringKeyframeTrack,Sj,SubtractEquation,EI,SubtractiveBlending,DU,TOUCH,_l,TangentSpaceNormalMap,fw,TetrahedronGeometry,SW,Texture,Sk,TextureLoader,H5,TextureSource,dx,TextureUtils,K0,Timer,US,TimestampQuery,RG,TorusGeometry,fa,TorusKnotGeometry,eL,Triangle,x3,TriangleFanDrawMode,wD,TriangleStripDrawMode,ol,TrianglesDrawMode,pV,TubeGeometry,Dn,UVMapping,cl,Uint16BufferAttribute,_1,Uint32BufferAttribute,$3,Uint8BufferAttribute,Xf,Uint8ClampedBufferAttribute,wE,Uniform,MY,UniformsGroup,mY",0,h,"UniformsLib,O",0,i,"UniformsUtils,SP,UnsignedByteType,Zi,UnsignedInt101111Type,_L,UnsignedInt248Type,bH,UnsignedInt5999Type,CV,UnsignedIntType,MC,UnsignedShort4444Type,F9,UnsignedShort5551Type,Fi,UnsignedShortType,Za,VSMShadowMap,TR,Vector2,wq,Vector3,cE,Vector4,$i,VectorKeyframeTrack,EA,VideoFrameTexture,vw,VideoTexture,TS,WebGL3DRenderTarget,KR,WebGLArrayRenderTarget,VH,WebGLCoordinateSystem,wy",0,h,"WebGLCubeRenderTarget,P",0,i,"WebGLRenderTarget,qL",0,h,"WebGLRenderer,T,WebGLUtils,U",0,i,"WebGPUCoordinateSystem,Yf,WebXRController,_H,WireframeGeometry,nw,WrapAroundEnding,hs,ZeroCurvatureEnding,JX,ZeroFactor,DB,ZeroSlopeEnding,_n,ZeroStencilOp,R8,createCanvasElement,Nx,error,BQ,getConsoleFunction,ZF,log,W5,setConsoleFunction,Fl,warn,TO,warnOnce,DM"],32009);var j=a.i(32009);function k(a,b){let c;return(...d)=>{window.clearTimeout(c),c=window.setTimeout(()=>a(...d),b)}}let l=["x","y","top","bottom","left","right","width","height"];var m=a.i(46791);function n({ref:a,children:d,fallback:e,resize:f,style:h,gl:i,events:m=g.f,eventSource:o,eventPrefix:p,shadows:q,linear:r,flat:s,legacy:t,orthographic:u,frameloop:v,dpr:w,performance:x,raycaster:y,camera:z,scene:A,onPointerMissed:B,onCreated:C,...D}){c.useMemo(()=>(0,g.e)(j),[]);let E=(0,g.u)(),[F,G]=function({debounce:a,scroll:b,polyfill:d,offsetSize:e}={debounce:0,scroll:!1,offsetSize:!1}){var f,g,h;let i=d||("u"<typeof window?class{}:window.ResizeObserver);if(!i)throw Error("This browser does not support ResizeObserver out of the box. See: https://github.com/react-spring/react-use-measure/#resize-observer-polyfills");let[j,m]=(0,c.useState)({left:0,top:0,width:0,height:0,bottom:0,right:0,x:0,y:0}),n=(0,c.useRef)({element:null,scrollContainers:null,resizeObserver:null,lastBounds:j,orientationHandler:null}),o=a?"number"==typeof a?a:a.scroll:null,p=a?"number"==typeof a?a:a.resize:null,q=(0,c.useRef)(!1);(0,c.useEffect)(()=>(q.current=!0,()=>void(q.current=!1)));let[r,s,t]=(0,c.useMemo)(()=>{let a=()=>{let a,b;if(!n.current.element)return;let{left:c,top:d,width:f,height:g,bottom:h,right:i,x:j,y:k}=n.current.element.getBoundingClientRect(),o={left:c,top:d,width:f,height:g,bottom:h,right:i,x:j,y:k};n.current.element instanceof HTMLElement&&e&&(o.height=n.current.element.offsetHeight,o.width=n.current.element.offsetWidth),Object.freeze(o),q.current&&(a=n.current.lastBounds,b=o,!l.every(c=>a[c]===b[c]))&&m(n.current.lastBounds=o)};return[a,p?k(a,p):a,o?k(a,o):a]},[m,e,o,p]);function u(){n.current.scrollContainers&&(n.current.scrollContainers.forEach(a=>a.removeEventListener("scroll",t,!0)),n.current.scrollContainers=null),n.current.resizeObserver&&(n.current.resizeObserver.disconnect(),n.current.resizeObserver=null),n.current.orientationHandler&&("orientation"in screen&&"removeEventListener"in screen.orientation?screen.orientation.removeEventListener("change",n.current.orientationHandler):"onorientationchange"in window&&window.removeEventListener("orientationchange",n.current.orientationHandler))}function v(){n.current.element&&(n.current.resizeObserver=new i(t),n.current.resizeObserver.observe(n.current.element),b&&n.current.scrollContainers&&n.current.scrollContainers.forEach(a=>a.addEventListener("scroll",t,{capture:!0,passive:!0})),n.current.orientationHandler=()=>{t()},"orientation"in screen&&"addEventListener"in screen.orientation?screen.orientation.addEventListener("change",n.current.orientationHandler):"onorientationchange"in window&&window.addEventListener("orientationchange",n.current.orientationHandler))}return f=t,g=!!b,(0,c.useEffect)(()=>{if(g)return window.addEventListener("scroll",f,{capture:!0,passive:!0}),()=>void window.removeEventListener("scroll",f,!0)},[f,g]),h=s,(0,c.useEffect)(()=>(window.addEventListener("resize",h),()=>void window.removeEventListener("resize",h)),[h]),(0,c.useEffect)(()=>{u(),v()},[b,t,s]),(0,c.useEffect)(()=>u,[]),[a=>{a&&a!==n.current.element&&(u(),n.current.element=a,n.current.scrollContainers=function a(b){let c=[];if(!b||b===document.body)return c;let{overflow:d,overflowX:e,overflowY:f}=window.getComputedStyle(b);return[d,e,f].some(a=>"auto"===a||"scroll"===a)&&c.push(b),[...c,...a(b.parentElement)]}(a),v())},j,r]}({scroll:!0,debounce:{scroll:50,resize:0},...f}),H=c.useRef(null),I=c.useRef(null);c.useImperativeHandle(a,()=>H.current);let J=(0,g.a)(B),K=c.useCallback(a=>null==J.current?void 0:J.current(a),[J]),[L,M]=c.useState(!1),[N,O]=c.useState(!1);if(L)throw L;if(N)throw N;let P=c.useRef(null),[Q,R]=(0,g.b)(),S=c.useRef(null),T=()=>o?(0,g.i)(o)?o.current:o:I.current;c.useInsertionEffect(()=>()=>{let a=P.current;P.current=null,null==a||a.unmount()},[]),(0,g.c)(()=>{let a=H.current;G.width>0&&G.height>0&&a&&(P.current||(P.current=(0,g.d)(a)),P.current.configure({gl:i,scene:A,events:m,shadows:q,linear:r,flat:s,legacy:t,orthographic:u,frameloop:v,dpr:w,performance:x,raycaster:y,camera:z,size:G,onPointerMissed:K,onCreated:a=>{var b;S.current=a,null==a.events.connect||a.events.connect(null!=(b=T())?b:I.current),p&&a.setEvents({compute:(a,b)=>{let c=a[p+"X"],d=a[p+"Y"];b.pointer.set(c/b.size.width*2-1,-(2*(d/b.size.height))+1),b.raycaster.setFromCamera(b.pointer,b.camera)}}),null==C||C(a)}}).catch(O),"fulfilled"===P.current.ready.status?P.current.render((0,b.jsx)(E,{children:(0,b.jsx)(g.E,{set:O,children:(0,b.jsx)(c.Suspense,{fallback:(0,b.jsx)(g.B,{set:M}),children:null!=d?d:null})})})):"pending"===P.current.ready.status&&R(P.current.ready))}),c.useEffect(()=>{var a;let b=null==(a=S.current)?void 0:a.get(),c=T();b&&c&&b.events.connected!==c&&(null==b.events.connect||b.events.connect(c))}),c.useEffect(()=>{let a=H.current;return()=>{var b;a.isConnected||null==(b=P.current)||b.unmount()}},[]);let U=o?"none":"auto";return(0,b.jsxs)("div",{ref:I,style:{position:"relative",width:"100%",height:"100%",overflow:"hidden",pointerEvents:U,...h},...D,children:[(0,b.jsx)("div",{ref:F,style:{width:"100%",height:"100%"},children:(0,b.jsx)("canvas",{ref:H,style:{display:"block"},children:e})}),Q]})}function o(a){return(0,b.jsx)(m.Z,{children:(0,b.jsx)(n,{...a})})}a.i(89499);var p=a.i(38408),q=a.i(99317),r=a.i(28619),s=a.i(23973);let t=`
  varying vec3 vPos;
  varying vec2 vUv;
  void main() {
    vPos = position;
    vUv = vec2(uv.x, 1.0 - uv.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,u=`
  // One invalid pixel would be spread over the whole picture by the glow, turning it black.
  gl_FragColor = clamp(gl_FragColor, 0.0, 100.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`,v=`
  float hash(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float value(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  float fbm(vec3 p) {
    float s = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { s += a * value(p); a *= 0.5; p = p * 2.03 + 7.1; }
    return s / 0.9375;
  }
`,w=()=>({uSun:{value:new i.cE},uEye:{value:new i.cE}});function x(a,b){a.updateWorldMatrix(!0,!1);let{uEye:c,uSun:d}=a.material.uniforms;a.worldToLocal(c.value.copy(b.position)),a.worldToLocal(d.value.set(0,0,0)).normalize()}function y({day:a,dusk:b,reach:c,fall:d,strength:e}){return new i.Zg({vertexShader:t,fragmentShader:`
      uniform vec3 uSun, uEye, uDay, uDusk;
      uniform float uReach, uFall, uStrength;
      varying vec3 vPos;
      void main() {
        vec3 ray = normalize(vPos - uEye);
        vec3 nearest = uEye - ray * dot(uEye, ray);
        float r = length(nearest);
        float h = max(r - 1.0, 0.0);
        float height = dot(nearest / max(r, 1e-4), uSun);
        float glow = exp(-h * uFall) * 0.95 + exp(-h * uFall * 0.32) * 0.2;
        glow *= smoothstep(-0.32, 0.45, height) * smoothstep(uReach - 1.0, (uReach - 1.0) * 0.38, h);
        vec3 col = mix(uDusk, uDay, smoothstep(-0.22, 0.16, height));
        gl_FragColor = vec4(col * glow * uStrength, 1.0);
        ${u}
      }
    `,uniforms:{...w(),uDay:{value:new i.Es().setStyle(a,i.Rg)},uDusk:{value:new i.Es().setStyle(b,i.Rg)},uReach:{value:c},uFall:{value:d},uStrength:{value:e}},side:i.tw,blending:i.tq,transparent:!0,depthWrite:!1})}function z(a,b,e,f,g,h=!0){let i=(0,p.f)(a=>a.invalidate),j=(0,p.f)(a=>a.gl),k=(0,c.useMemo)(()=>q.q.flatMap((a,c)=>c&&!a.closing&&a.body===b?[c]:[]),[b]),l=(0,c.useRef)({failed:[]});(0,c.useEffect)(()=>{let a=l.current;return()=>{a.abort?.abort(),a.texture&&(0,s.O)(a.texture),l.current={failed:[]}}},[e,f]),(0,d.f)((b,c)=>{let d;if(!a||q.T.warming)return;let m=l.current,n=q.T.time/2,o=Math.min(...k.map(a=>Math.abs(a+.25-n))),{uMap:p,uMix:r}=a.uniforms;if(o<1.4||m.level===f&&o<2.4?d=f:h&&n>q.q.length-2&&(d="mini"),d){if(d!==m.level&&d!==m.pending&&!m.failed.includes(d)){let a=d;m.abort?.abort();let b=m.abort=new AbortController;m.pending=a,(0,s.L)(e,a,b.signal).then(b=>{m.texture&&(0,s.O)(m.texture),m.texture=b,m.level=a,p.value=b,j.initTexture(b),g&&(r.value=1),i()}).catch(c=>{b.signal.aborted||(m.failed.push(a),console.warn(`Orrery: ${e} is shown without its map.`,c))}).finally(()=>{m.abort===b&&(m.abort=m.pending=void 0)})}}else m.abort?.abort(),m.abort=m.pending=void 0,m.texture&&(r.value=0,p.value=null,(0,s.O)(m.texture),m.texture=m.level=void 0);m.texture&&r.value<1&&(r.value=g?1:Math.min(1,r.value+1.6*Math.min(c,.05)))})}let A=i.rB.degToRad(23.4),B={day:"#3880ff",dusk:"#e65c29",reach:1.16,fall:62,strength:1.15},C=`
  uniform sampler2D uDay, uNight, uClouds, uNormal, uOcean;
  uniform vec3 uSun, uEye;
  uniform float uCloudShift;
  varying vec3 vPos;
  varying vec2 vUv;

  void main() {
    vec3 up = normalize(vPos);
    vec3 view = normalize(uEye - vPos);
    vec3 east = normalize(vec3(up.z, 0.0, -up.x) + vec3(1e-5, 0.0, 0.0));
    vec3 north = cross(up, east);
    vec3 relief = texture2D(uNormal, vUv).xyz * 2.0 - 1.0;
    vec3 n = normalize(up * relief.z + (east * relief.x + north * relief.y) * 0.9);

    float height = dot(up, uSun);
    float daylight = smoothstep(-0.1, 0.22, height);
    float light = max(dot(n, uSun), 0.0) * smoothstep(-0.06, 0.12, height);

    // Clouds throw soft shadows away from the sun.
    vec2 toSun = vec2(dot(uSun, east), -dot(uSun, north)) * vec2(0.5, 1.0) * 0.0035;
    float shade = texture2D(uClouds, vUv + toSun + vec2(uCloudShift, 0.0)).r;

    vec3 warm = mix(vec3(1.0, 0.46, 0.2), vec3(1.0, 0.97, 0.92), smoothstep(0.0, 0.38, height));
    vec3 day = texture2D(uDay, vUv).rgb;
    vec3 col = day * warm * light * 2.5 * (1.0 - shade * 0.55);

    float sea = texture2D(uOcean, vUv).r;
    vec3 halfway = normalize(uSun + view);
    float glint = pow(max(dot(up, halfway), 0.0), 90.0) * 0.9 + pow(max(dot(up, halfway), 0.0), 14.0) * 0.1;
    col += warm * glint * sea * daylight * (1.0 - shade);

    float cities = texture2D(uNight, vUv).r;
    col += vec3(1.0, 0.62, 0.3) * cities * cities * 2.2 * (1.0 - daylight) * (1.0 - shade * 0.8);

    // Air seen at a shallow angle turns the lit edge blue, and orange where day ends.
    float edge = pow(clamp(1.0 - dot(up, view), 0.0, 1.0), 3.2);
    vec3 air = mix(vec3(0.6, 0.26, 0.13), vec3(0.24, 0.52, 1.0), smoothstep(-0.05, 0.3, height));
    col += air * edge * smoothstep(-0.18, 0.4, height) * 1.1;
    col += day * 0.006;

    gl_FragColor = vec4(col, 1.0);
    gl_FragColor = clamp(gl_FragColor, 0.0, 100.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`,D=`
  uniform sampler2D uClouds;
  uniform vec3 uSun, uEye;
  varying vec3 vPos;
  varying vec2 vUv;

  void main() {
    vec3 up = normalize(vPos);
    float height = dot(up, uSun);
    float cover = texture2D(uClouds, vUv).r;
    float light = smoothstep(-0.08, 0.7, height);
    vec3 warm = mix(vec3(1.0, 0.42, 0.2), vec3(1.0, 0.985, 0.96), smoothstep(-0.02, 0.32, height));
    float edge = clamp(1.0 - dot(up, normalize(uEye - vPos)), 0.0, 1.0);
    vec3 col = warm * light * mix(0.62, 1.05, cover) + vec3(0.004, 0.006, 0.01);
    gl_FragColor = vec4(col, cover * 0.94 * (1.0 - pow(edge, 5.0)));
    gl_FragColor = clamp(gl_FragColor, 0.0, 100.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`,E=(0,q.K)(0,1.6,(0,q.B)()).quaternion.multiply(new i.as().setFromEuler(new i.FS(.12,0,-A))),F=(0,r.B)("earth",E);function G({textures:a,segments:e,still:f}){let g=(0,c.useRef)(null),h=(0,c.useRef)(null),j=(0,c.useRef)(null),k=(0,c.useRef)(0),l=(0,c.useMemo)(()=>({surface:new i.Zg({vertexShader:t,fragmentShader:C,uniforms:{...w(),uDay:{value:a["earth-day"]},uNight:{value:a["earth-night"]},uClouds:{value:a["earth-clouds"]},uNormal:{value:a["earth-normal"]},uOcean:{value:a["earth-ocean"]},uCloudShift:{value:0}}}),clouds:new i.Zg({vertexShader:t,fragmentShader:D,uniforms:{...w(),uClouds:{value:a["earth-clouds"]}},transparent:!0,depthWrite:!1}),air:y(B)}),[a]);return(0,c.useEffect)(()=>()=>Object.values(l).forEach(a=>a.dispose()),[l]),(0,d.f)(({camera:a},b)=>{if(!g.current||!h.current||!j.current)return;let c=g.current.parent;for(let d of(c?.scale.setScalar((0,q.t)("earth",q.T.time,q.T.aspect,c.position)),c?.quaternion.copy(r.b.earth.hold),f||(k.current+=.004*Math.min(b,.05)),r.b.earth.base=q.T.time<4?4.35:F,g.current.rotation.y=r.b.earth.turn,h.current.rotation.y=r.b.earth.turn+k.current,l.surface.uniforms.uCloudShift.value=(g.current.rotation.y-h.current.rotation.y)/(2*Math.PI),[g.current,h.current,j.current]))x(d,a)}),(0,b.jsxs)("group",{position:q.w.earth,quaternion:E,children:[(0,b.jsx)("mesh",{ref:g,material:l.surface,children:(0,b.jsx)("sphereGeometry",{args:[1,e,e/2]})}),(0,b.jsx)("mesh",{ref:h,material:l.clouds,scale:1.006,children:(0,b.jsx)("sphereGeometry",{args:[1,e,e/2]})}),(0,b.jsx)("mesh",{ref:j,material:l.air,children:(0,b.jsx)("sphereGeometry",{args:[B.reach,64,32]})})]})}Object.assign(r.b.earth,{tilt:E,base:4.35,rate:.014});var H=a.i(48301);let I=`
  uniform sampler2D uMap;
  uniform vec3 uSun, uEye, uPlain, uHaze;
  uniform float uMix, uRelief, uSoft, uGain;
  uniform vec2 uTexel;
  // Venus only: the ground under the clouds, and how far they have parted around a point.
  uniform sampler2D uGround;
  uniform float uGroundMix, uPart;
  uniform vec3 uHole;
  varying vec3 vPos;
  varying vec2 vUv;
  ${v}

  float grey(vec2 at) { return dot(texture2D(uMap, at).rgb, vec3(0.3, 0.6, 0.1)); }

  void main() {
    vec3 up = normalize(vPos);
    vec3 view = normalize(uEye - vPos);
    vec3 east = normalize(vec3(up.z, 0.0, -up.x) + vec3(1e-5, 0.0, 0.0));
    vec3 north = cross(up, east);
    vec3 col = mix(uPlain, texture2D(uMap, vUv).rgb, uMix);

    // Bright rims and dark floors stand in for height, which gives low sun something to catch.
    vec3 n = up;
    if (uRelief > 0.0) {
      float dx = grey(vUv + vec2(uTexel.x, 0.0)) - grey(vUv - vec2(uTexel.x, 0.0));
      float dy = grey(vUv - vec2(0.0, uTexel.y)) - grey(vUv + vec2(0.0, uTexel.y));
      n = normalize(up - (east * dx + north * dy) * uRelief * uMix);
    }

    float height = dot(up, uSun);
    float sunward = max(dot(n, uSun), 0.0);
    // Bare dusty ground looks almost flat when fully lit and drops sharply to black.
    float bare = 1.7 * sunward / (sunward + max(dot(up, view), 0.0) + 0.12) * smoothstep(-0.015, 0.05, height);
    float hazy = smoothstep(-0.14, 0.95, height) * (0.7 + 0.3 * smoothstep(0.0, 0.5, dot(up, view)));
    col *= mix(bare, hazy * 1.25 + sunward * 0.25, uSoft) * uGain;
    col += uPlain * 0.0025;

    if (uPart > 0.0) {
      // Ragged at the rim, with the cloud heaped up where it has been pushed aside.
      float d = length(up - uHole) + (fbm(up * 5.0) - 0.5) * 0.55;
      float rim = uPart * 1.05;
      float open = smoothstep(rim, rim - 0.22, d) * uGroundMix;
      vec3 ground = texture2D(uGround, vUv).rgb;
      ground *= smoothstep(-0.1, 0.8, height) * (0.75 + 0.6 * sunward);
      col *= 1.0 + 0.25 * smoothstep(rim + 0.2, rim, d) * uPart;
      col = mix(col, ground, open);
    }

    float edge = pow(clamp(1.0 - dot(up, view), 0.0, 1.0), 3.0);
    col += uHaze * edge * smoothstep(-0.2, 0.5, height);
    gl_FragColor = vec4(col, 1.0);
    ${u}
  }
`,J={mercury:{map:"mercury",plain:"#7d7770",relief:3.2,soft:0,gain:1.25,haze:"#000000",axis:[.05,1,.3],spin:.01},venus:{map:"venus-clouds",plain:"#dcc08a",relief:0,soft:1,gain:.86,haze:"#8a6a3a",axis:[-.12,1,.12],spin:-.03,air:{day:"#ffd9a0",dusk:"#d07a3c",reach:1.1,fall:90,strength:.38}},mars:{map:"mars",plain:"#a8653e",relief:2.4,soft:.22,gain:1.3,haze:"#6b4632",axis:[-.226,.84,-.49],spin:.012,air:{day:"#d9a184",dusk:"#6f8fb8",reach:1.06,fall:170,strength:.32}}},K={map:"moon",plain:"#8d8a85",relief:2.6,soft:0,gain:1.2,haze:"#000000",axis:[0,1,0],spin:0};function L(a,b,d,e){let f=(0,c.useMemo)(()=>new i.Zg({vertexShader:t,fragmentShader:I,uniforms:{...w(),uMap:{value:null},uMix:{value:0},uPlain:{value:new i.Es(a.plain)},uHaze:{value:new i.Es(a.haze)},uRelief:{value:a.relief},uSoft:{value:a.soft},uGain:{value:a.gain},uGround:{value:null},uGroundMix:{value:0},uPart:{value:0},uHole:{value:new i.cE(0,0,1)},uTexel:{value:new i.wq(625e-6,1/800)}}}),[a]);return(0,c.useEffect)(()=>()=>f.dispose(),[f]),z(f,b,a.map,d,e),f}function M({name:a,look:e,segments:f,size:g,still:h}){let{radius:j}=q.f[a],k=(0,c.useRef)(null),l=(0,c.useRef)(null),m=(0,c.useRef)(null),n=L(e,a,g,h),o=(0,c.useMemo)(()=>e.air&&y(e.air),[e]);(0,c.useEffect)(()=>()=>o?.dispose(),[o]),z((0,c.useMemo)(()=>{let{uGround:b,uGroundMix:c}=n.uniforms;return"venus"===a?{uniforms:{uMap:b,uMix:c}}:void 0},[a,n]),a,"venus-surface",g,h,!1);let p=(0,c.useMemo)(()=>{let b=(0,q.x)(q.q.findIndex(b=>b.body===a),e.axis),c=new i.as().setFromUnitVectors(new i.cE(0,1,0),b);return Object.assign(r.b[a],{tilt:c,base:(0,r.B)(a,c),rate:e.spin})},[a,e]);return(0,d.f)(({camera:b},c)=>{if(k.current&&l.current){if(k.current.scale.setScalar((0,q.t)(a,q.T.time,q.T.aspect,k.current.position)),k.current.quaternion.copy(p.hold),l.current.rotation.y=p.turn,"venus"===a){let{uPart:a,uHole:b}=n.uniforms,{spot:d,open:e}=r.G,f=e&&d?.body==="venus"?1:0;f&&d?.at.on==="ground"&&b.value.set(...(0,H.c)(d.at)),a.value=h?f:i.rB.damp(a.value,f,2.2,Math.min(c,.05)),a.value<.003&&(a.value=0)}x(l.current,b),m.current&&x(m.current,b)}}),(0,b.jsxs)("group",{ref:k,position:q.w[a],scale:j,children:[(0,b.jsx)("mesh",{ref:l,material:n,children:(0,b.jsx)("sphereGeometry",{args:[1,f,f/2]})}),e.air&&o&&(0,b.jsx)("mesh",{ref:m,material:o,children:(0,b.jsx)("sphereGeometry",{args:[e.air.reach,96,48]})})]})}function N({segments:a,size:e,still:f}){let g=(0,c.useRef)(null),h=(0,c.useRef)((0,q.B)()),i=L(K,"earth",e,f);return(0,d.f)(({camera:a,size:b})=>{g.current&&(g.current.visible=(0,q.D)(q.T.time,b.width/b.height,g.current.position,h.current),g.current.visible&&x(g.current,a))}),(0,b.jsx)("mesh",{ref:g,material:i,scale:.273,rotation:[.1,2.4,0],visible:!1,children:(0,b.jsx)("sphereGeometry",{args:[1,a/2,a/4]})})}function O(a){return(0,b.jsxs)(b.Fragment,{children:[Object.keys(J).map(c=>(0,b.jsx)(M,{name:c,look:J[c],...a},c)),(0,b.jsx)(N,{...a})]})}let P=Object.keys(q.f).filter(a=>"sun"!==a),Q=`
  varying vec2 vAt;
  void main() {
    vAt = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,R=`
  uniform float uRadius, uDrawn, uLit, uWidth, uPlanet;
  varying vec2 vAt;
  void main() {
    float r = length(vAt);
    float wide = uWidth * (1.0 + uLit);
    float line = 1.0 - smoothstep(wide * 0.5 - 0.5, wide * 0.5 + 0.5, abs(r - uRadius) / fwidth(r));
    // How far behind the planet this point lies, from 0 to 1 of a turn. The line is drawn from there.
    float behind = fract((atan(vAt.y, vAt.x) - uPlanet) / 6.2831853);
    float drawn = smoothstep(uDrawn, uDrawn - 0.02, behind);
    float trail = 0.17 + 0.5 * exp(-behind * 5.0) + uLit * 0.6;
    vec3 col = mix(vec3(0.77, 0.73, 0.65), vec3(0.35, 0.53, 0.64), uLit);
    gl_FragColor = vec4(col, line * drawn * trail);
    ${u}
  }
`;function S(){let a=(0,p.f)(a=>a.invalidate),e=(0,c.useRef)(null),f=(0,c.useRef)([]),g=(0,c.useRef)(new i.cE),h=(0,c.useMemo)(()=>P.map(a=>{let{distance:b}=q.G[a];return{name:a,geometry:new i.qZ(b-6,b+6,180,1),material:new i.Zg({vertexShader:Q,fragmentShader:R,uniforms:{uRadius:{value:b},uDrawn:{value:0},uLit:{value:0},uWidth:{value:1},uPlanet:{value:0}},transparent:!0,side:i.Vs,depthWrite:!1})}}),[]);return(0,c.useEffect)(()=>()=>h.forEach(a=>{a.geometry.dispose(),a.material.dispose()}),[h]),(0,c.useEffect)(()=>{f.current=[...document.querySelectorAll("[data-marker]")].map(a=>({element:a,name:a.dataset.marker})),a()},[a]),(0,d.f)(({camera:a,size:b,viewport:c})=>{if(!e.current)return;let{time:d,aspect:j,lit:k}=q.T,l=d-q.$;if(e.current.visible=l>0||q.T.warming,e.current.visible)for(let{name:e,element:m}of(h.forEach(({name:a,material:b},e)=>{(0,q.t)(a,d,j,g.current);let f=b.uniforms;f.uPlanet.value=Math.atan2(g.current.z,g.current.x),f.uDrawn.value=1.03*i.rB.smoothstep(l,.12+.045*e,.52+.045*e),f.uLit.value=+(k===a),f.uWidth.value=Math.max(1,c.dpr)}),f.current)){let c=(0,q.t)(e,d,j,g.current),f=g.current.distanceTo(a.position);g.current.project(a);let h=(g.current.x+1)/2*b.width,i=(1-g.current.y)/2*b.height,l=c/f*a.projectionMatrix.elements[5]*b.height;m.style.transform=`translate(${h.toFixed(1)}px, ${i.toFixed(1)}px)`,m.style.setProperty("--size",`${Math.max(30,l+12).toFixed(0)}px`),m.classList.toggle("is-lit",k===e)}}),(0,b.jsx)("group",{ref:e,position:q.w.sun,rotation:[Math.PI/2,0,0],visible:!1,children:h.map(({name:a,geometry:c,material:d})=>(0,b.jsx)("mesh",{geometry:c,material:d,frustumCulled:!1},a))})}let T=`
  uniform sampler2D uMap, uRing;
  uniform vec3 uSun, uEye, uPlain, uHaze;
  uniform float uMix, uRingMix, uTime, uBands, uFlow, uGain;
  uniform vec2 uSpan;
  uniform vec4 uStorm; // centre, then half its width and height, all as shares of the map
  uniform float uSwirl;
  varying vec3 vPos;
  varying vec2 vUv;

  // How the clouds move at this point, in map units per second: neighbouring bands slide
  // past each other, and the storm turns in its place.
  vec2 wind(vec2 at) {
    float narrow = 2.0 * max(sin(at.y * 3.14159), 0.05);
    vec2 q = vec2(fract(at.x - uStorm.x + 0.5) - 0.5, at.y - uStorm.y);
    vec2 e = q / uStorm.zw;
    float d = length(e);
    vec2 slide = vec2(sin(at.y * uBands) * uFlow / narrow, 0.0);
    vec2 turn = vec2(e.y * uStorm.z, -e.x * uStorm.w) * uSwirl * exp(-d * d * 1.4);
    return slide * smoothstep(0.9, 2.4, d) + turn;
  }

  void main() {
    vec3 up = normalize(vPos);
    vec3 view = normalize(uEye - vPos);
    vec3 col = uPlain;
    if (uMix > 0.0) {
      // Two copies of the map drift and take turns, so the flow never stretches it out of shape.
      vec2 flow = wind(vUv);
      const float SPAN = 24.0;
      float a = fract(uTime / SPAN), b = fract(uTime / SPAN + 0.5);
      vec3 one = texture2D(uMap, vUv - flow * (a - 0.5) * SPAN).rgb;
      vec3 two = texture2D(uMap, vUv - flow * (b - 0.5) * SPAN).rgb;
      col = mix(uPlain, mix(one, two, abs(2.0 * a - 1.0)), uMix);
    }

    float height = dot(up, uSun);
    float facing = clamp(dot(up, view), 0.0, 1.0);
    float light = smoothstep(-0.1, 0.95, height) * (0.55 + 0.45 * pow(facing, 0.5));

    // The rings stand between this point and the Sun wherever its ray crosses them.
    if (uSpan.y > 0.0 && vPos.y * uSun.y < 0.0) {
      vec3 hit = vPos - uSun * (vPos.y / uSun.y);
      float t = (length(hit.xz) - uSpan.x) / (uSpan.y - uSpan.x);
      if (t > 0.0 && t < 1.0) light *= 1.0 - 0.93 * texture2D(uRing, vec2(t, 0.5)).a * uRingMix;
    }

    col *= light * 1.5 * uGain;
    col += uPlain * 0.0025;
    col += uHaze * pow(1.0 - facing, 3.0) * smoothstep(-0.2, 0.5, height);
    gl_FragColor = vec4(col, 1.0);
    ${u}
  }
`,U=`
  uniform vec3 uSun, uEye;
  uniform vec2 uSpan;
  uniform float uSquash;
  varying vec3 vPos;
  float sunlight(vec3 p) {
    // Stretched so that the flattened planet becomes a plain sphere of radius 1.
    vec3 s = normalize(vec3(uSun.xy, uSun.z / uSquash));
    float along = dot(p, s);
    float miss = length(p - s * along);
    return along > 0.0 ? 1.0 : smoothstep(0.985, 1.02, miss);
  }
`,V=`
  uniform sampler2D uMap;
  uniform float uMix;
  ${U}
  void main() {
    float t = (length(vPos.xy) - uSpan.x) / (uSpan.y - uSpan.x);
    vec4 ice = mix(vec4(0.62, 0.55, 0.44, 0.45 * smoothstep(0.0, 0.3, t)), texture2D(uMap, vec2(clamp(t, 0.002, 0.998), 0.5)), uMix);
    // Seen from the side the Sun doesn't reach, only light that leaks through the thin parts shows.
    float lit = uSun.z * uEye.z > 0.0 ? 1.0 : 0.12 + 0.35 * (1.0 - ice.a);
    vec3 col = ice.rgb * lit * (0.02 + 0.98 * sunlight(vPos)) * 1.35;
    gl_FragColor = vec4(col, ice.a);
    ${u}
  }
`,W=`
  ${U}
  // A narrow ring at r, never thinner than a pixel; it fades instead.
  float ring(float d, float r, float width, float px) {
    float w = max(width, px * 0.9);
    return width / w * (1.0 - smoothstep(w * 0.4, w * 0.4 + px, abs(d - r)));
  }
  void main() {
    float d = length(vPos.xy), px = fwidth(d);
    float a = ring(d, 1.637, 0.004, px) * 0.35 + ring(d, 1.652, 0.004, px) * 0.35 + ring(d, 1.666, 0.004, px) * 0.35
      + ring(d, 1.75, 0.006, px) * 0.5 + ring(d, 1.786, 0.006, px) * 0.5 + ring(d, 1.862, 0.004, px) * 0.4
      + ring(d, 1.9, 0.006, px) * 0.45 + ring(d, 2.006, 0.013, px) * 0.95;
    gl_FragColor = vec4(vec3(0.6, 0.64, 0.66) * (0.03 + 0.97 * sunlight(vPos)), a * 0.75);
    ${u}
  }
`,X={jupiter:{map:"jupiter",plain:"#b8977a",gain:.92,haze:"#4a3a2c",squash:.935,axis:[.06,1,.02],axisAt:.5,bands:46,flow:.0011,storm:{at:(0,H.V)(H.a),size:[.036,.037],swirl:.16},spin:.004,air:{day:"#e0b98c",dusk:"#7a4a30",reach:1.03,fall:220,strength:.28}},saturn:{map:"saturn",plain:"#c9b07c",gain:1.1,haze:"#4d4026",squash:.902,axis:[-.2,.98,0],axisAt:.14,bands:30,flow:8e-4,storm:{at:[.5,.3],size:[.01,.01],swirl:0},spin:.006,air:{day:"#e2c894",dusk:"#8a6a40",reach:1.03,fall:220,strength:.22},ring:{from:1.24,to:2.27,map:"saturn-ring"}},uranus:{map:"uranus",plain:"#a5d3d9",gain:.92,haze:"#2f5f68",squash:.977,axis:[.95,.08,.32],axisAt:.9,bands:12,flow:4e-4,storm:{at:[.5,.5],size:[.01,.01],swirl:0},spin:-.006,air:{day:"#9fe0ea",dusk:"#4f8fa8",reach:1.05,fall:130,strength:.4},ring:{from:1.6,to:2.03}},neptune:{map:"neptune",plain:"#4066b8",gain:1.2,haze:"#1d3f8a",squash:.983,axis:[.42,.9,.1],axisAt:.6,bands:18,flow:.0013,storm:{at:(0,H.V)(H.I),size:[.036,.03],swirl:.05},spin:.005,air:{day:"#5c96ff",dusk:"#3458b0",reach:1.06,fall:110,strength:.6}}};function Y({name:a,look:e,segments:f,size:g,still:h}){let j=(0,c.useRef)(null),k=(0,c.useRef)(null),l=(0,c.useRef)(null),m=(0,c.useRef)(null),{radius:n}=q.f[a],o=(0,c.useMemo)(()=>{let b=q.q.findIndex(b=>b.body===a),c=new i.as().setFromUnitVectors(new i.cE(0,1,0),(0,q.x)(b,e.axis,e.axisAt));return Object.assign(r.b[a],{tilt:c,base:(0,r.B)(a,c,.6),rate:e.spin,squash:e.squash})},[a,e]),p=(0,c.useMemo)(()=>{let a=new i.wq(e.ring?.from??0,e.ring?.map?e.ring.to:0),{at:b,size:c,swirl:d}=e.storm;return{surface:new i.Zg({vertexShader:t,fragmentShader:T,uniforms:{...w(),uMap:{value:null},uMix:{value:0},uRing:{value:null},uRingMix:{value:0},uSpan:{value:a},uPlain:{value:new i.Es(e.plain)},uHaze:{value:new i.Es(e.haze)},uGain:{value:e.gain},uTime:{value:0},uBands:{value:e.bands},uFlow:{value:e.flow},uStorm:{value:new i.$i(...b,...c)},uSwirl:{value:d}}}),ring:e.ring&&new i.Zg({vertexShader:t,fragmentShader:e.ring.map?V:W,uniforms:{...w(),uMap:{value:null},uMix:{value:0},uSpan:{value:new i.wq(e.ring.from,e.ring.to)},uSquash:{value:e.squash}},transparent:!0,side:i.Vs,depthWrite:!1}),air:y(e.air)}},[e]);return(0,c.useEffect)(()=>()=>Object.values(p).forEach(a=>a?.dispose()),[p]),z(p.surface,a,e.map,g,h),z(e.ring?.map?p.ring:void 0,a,e.ring?.map??e.map,g,h),(0,d.f)(({camera:b},c)=>{if(!j.current||!k.current||!l.current)return;j.current.scale.setScalar((0,q.t)(a,q.T.time,q.T.aspect,j.current.position)),j.current.quaternion.copy(o.hold),k.current.rotation.y=o.turn;let{surface:d,ring:e}=p;h||(d.uniforms.uTime.value+=Math.min(c,.05)),e&&(d.uniforms.uRing.value=e.uniforms.uMap.value,d.uniforms.uRingMix.value=e.uniforms.uMix.value),x(k.current,b),x(l.current,b),m.current&&x(m.current,b)}),(0,b.jsxs)("group",{ref:j,position:q.w[a],scale:n,children:[(0,b.jsx)("mesh",{ref:k,material:p.surface,scale:[1,e.squash,1],children:(0,b.jsx)("sphereGeometry",{args:[1,f,f/2]})}),(0,b.jsx)("mesh",{ref:l,material:p.air,scale:[1,e.squash,1],children:(0,b.jsx)("sphereGeometry",{args:[e.air.reach,96,48]})}),e.ring&&p.ring&&(0,b.jsx)("mesh",{ref:m,material:p.ring,rotation:[Math.PI/2,0,0],children:(0,b.jsx)("ringGeometry",{args:[e.ring.from,e.ring.to,192,1]})})]})}function Z(a){return(0,b.jsx)(b.Fragment,{children:Object.keys(X).map(c=>(0,b.jsx)(Y,{name:c,look:X[c],...a},c))})}let $=`
  attribute float size;
  attribute vec3 tint;
  uniform float uDpr;
  varying vec3 vTint;
  void main() {
    vTint = tint;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * uDpr;
  }
`,_=`
  uniform float uGlow;
  varying vec3 vTint;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    gl_FragColor = vec4(uGlow * vTint * exp(-d * d * 4.5) * smoothstep(1.0, 0.8, d), 1.0);
    gl_FragColor = clamp(gl_FragColor, 0.0, 100.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`,aa=`
  varying vec2 vUv;
  void main() {
    vUv = vec2(uv.x, 1.0 - uv.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    // Behind everything, so it can be drawn after the planets and skip what they cover.
    gl_Position.z = gl_Position.w * 0.999999;
  }
`,ab=`
  uniform sampler2D uMap;
  varying vec2 vUv;
  void main() {
    gl_FragColor = vec4(texture2D(uMap, vUv).rgb * 0.36, 1.0);
    gl_FragColor = clamp(gl_FragColor, 0.0, 100.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;function ac({count:a,milkyWay:e}){let f=(0,p.f)(a=>a.viewport.dpr),g=(0,c.useMemo)(()=>(function(a){var b;let c=(b=1704,()=>{let a=Math.imul((b=b+0x6d2b79f5|0)^b>>>15,1|b);return(((a=a+Math.imul(a^a>>>7,61|a)^a)^a>>>14)>>>0)/0x100000000}),d=new Float32Array(3*a),e=new Float32Array(3*a),f=new Float32Array(a),g=new i.cE;for(let b=0;b<a;b++){let a=[70,150,280][b%3]*(.85+.3*c());if(g.set(2*c()-1,2*c()-1,2*c()-1),g.lengthSq()>1||.01>g.lengthSq()){b--;continue}g.normalize().multiplyScalar(a).toArray(d,3*b);let h=.32+2.4*Math.pow(c(),6),i=c(),[j,k,l]=i<.2?[1,.78,.6]:i<.75?[1,.97,.93]:[.74,.85,1];e.set([j*h,k*h,l*h],3*b),f[b]=2+1.7*Math.min(h,1.6)}let h=new i.ld;return h.setAttribute("position",new i.f5(d,3)),h.setAttribute("tint",new i.f5(e,3)),h.setAttribute("size",new i.f5(f,1)),h})(a),[a]),h=(0,c.useMemo)(()=>new i.Zg({vertexShader:$,fragmentShader:_,uniforms:{uDpr:{value:1},uGlow:{value:1}},blending:i.tq,transparent:!0,depthWrite:!1}),[]),j=(0,c.useMemo)(()=>new i.Zg({vertexShader:aa,fragmentShader:ab,uniforms:{uMap:{value:e}},side:i.tw,depthWrite:!1}),[e]);(0,c.useEffect)(()=>{h.uniforms.uDpr.value=f},[h,f]),(0,c.useEffect)(()=>()=>g.dispose(),[g]),(0,c.useEffect)(()=>()=>h.dispose(),[h]),(0,c.useEffect)(()=>()=>j.dispose(),[j]);let k=(0,c.useRef)(null),l=(0,c.useRef)(null);return(0,d.f)(({camera:a})=>{h.uniforms.uGlow.value=1-.62*i.rB.smoothstep(q.T.time,q.$,q.$+.75),k.current?.position.copy(a.position),l.current?.position.copy(a.position).multiplyScalar(.96)}),(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("mesh",{ref:k,material:j,rotation:[.5,1.2,.35],renderOrder:1,children:(0,b.jsx)("sphereGeometry",{args:[400,48,24]})}),(0,b.jsx)("points",{ref:l,geometry:g,material:h,frustumCulled:!1,renderOrder:-1})]})}let ad=new i.as().setFromEuler(new i.FS(.12,0,-.1));Object.assign(r.b.sun,{tilt:ad,base:(0,r.B)("sun",ad),rate:.004});let ae=H.L.find(a=>"sunspots"===a.id).at,af=new i.cE(..."ground"===ae.on?(0,H.c)(ae):[0,0,1]),ag=`
  uniform sampler2D uMap;
  uniform vec3 uEye, uGroup;
  uniform float uTime, uMix, uStar;
  varying vec3 vPos;
  varying vec2 vUv;
  ${v}
  // A dark heart in a paler, ragged fringe.
  float sunspot(vec3 n, vec3 at, float size) {
    float d = length(n - at) / size;
    if (d > 2.0) return 1.0;
    d *= 0.8 + 0.4 * value(n * 90.0);
    return 1.0 - 0.42 * smoothstep(1.05, 0.85, d) - 0.5 * smoothstep(0.52, 0.4, d);
  }
  void main() {
    vec3 n = normalize(vPos);
    float t = uTime;
    // The map drifts and folds slowly, with finer cells boiling on top.
    vec2 churn = vec2(value(n * 11.0 + vec3(0.0, t * 0.16, 0.0)), value(n * 11.0 + vec3(9.0, 0.0, -t * 0.16))) - 0.5;
    float map = mix(0.5, texture2D(uMap, vUv + churn * 0.007).r, uMix);
    float cells = value(n * 64.0 + vec3(churn * 3.0, t * 0.22)) - 0.5;
    float facing = max(dot(n, normalize(uEye - vPos)), 0.0);

    // The edge is cooler and darker: there we see only the upper layers.
    float heat = map * 0.92 + cells * 0.13 + (pow(facing, 0.6) - 0.78) * 0.62;
    heat *= sunspot(n, uGroup, 0.06) * sunspot(n, normalize(uGroup + vec3(0.09, -0.03, 0.09)), 0.034) * sunspot(n, normalize(uGroup + vec3(0.03, 0.06, 0.08)), 0.016);
    vec3 col = mix(vec3(0.1, 0.012, 0.002), vec3(0.95, 0.2, 0.025), smoothstep(-0.05, 0.42, heat));
    col = mix(col, vec3(1.55, 0.72, 0.2), smoothstep(0.34, 0.8, heat));
    col += vec3(1.2, 0.8, 0.4) * smoothstep(0.76, 1.1, heat);
    gl_FragColor = vec4(mix(col, vec3(3.0, 2.7, 2.3), uStar), 1.0);
    ${u}
  }
`,ah=`
  uniform float uSize;
  varying vec2 vAt;
  void main() {
    vAt = position.xy * 2.0;
    vec4 centre = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    centre.xy += position.xy * 2.0 * uSize;
    gl_Position = projectionMatrix * centre;
  }
`,ai=`
  uniform float uCore, uTime, uStar;
  varying vec2 vAt;
  ${v}
  void main() {
    float d = length(vAt);
    if (d > 1.0) discard;
    float away = max(d - uCore, 0.0) / uCore;
    vec3 dir = vec3(vAt / max(d, 1e-4), 0.0);
    // Long streamers, uneven around the disc, then short flames hugging the edge.
    float streams = value(dir * 3.2 + vec3(0.0, 0.0, uTime * 0.03)) * 0.65 + value(dir * 11.0 + vec3(4.0, 0.0, uTime * 0.05)) * 0.35;
    float fade = smoothstep(1.0, 0.35, d);
    float glow = exp(-away * mix(7.5, 3.0, streams)) * 0.42 + exp(-away * 1.5) * 0.05;
    // The flames die out close to the edge, so most of the screen can skip them.
    float flames = away > 0.3 ? 0.0 : exp(-away * 60.0 / (0.25 + 1.6 * pow(value(dir * 26.0 + vec3(0.0, away * 9.0, uTime * 0.12)), 3.0)));
    vec3 col = vec3(1.0, 0.5, 0.2) * glow * fade + vec3(1.3, 0.3, 0.07) * flames * 0.8;
    // From the outer planets it is only a dazzling star.
    col = mix(col, vec3(1.0, 0.86, 0.7) * (exp(-away * 1.1) * 0.9 + exp(-away * 0.35) * 0.08) * fade, uStar);
    gl_FragColor = vec4(col, 1.0);
    ${u}
  }
`,aj=new i.cE(0,1,0),ak=new i.as;function al({segments:a,size:e,still:f}){let{radius:g}=q.f.sun,h=(0,c.useRef)(null),j=(0,c.useMemo)(()=>new i.Zg({vertexShader:t,fragmentShader:ag,uniforms:{uMap:{value:null},uMix:{value:0},uGroup:{value:af},uEye:{value:new i.cE},uTime:{value:0},uStar:{value:0}}}),[]),k=(0,c.useMemo)(()=>new i.Zg({vertexShader:ah,fragmentShader:ai,uniforms:{uSize:{value:1},uCore:{value:.2},uTime:{value:0},uStar:{value:0}},blending:i.tq,transparent:!0,depthWrite:!1}),[]);return(0,c.useEffect)(()=>()=>j.dispose(),[j]),(0,c.useEffect)(()=>()=>k.dispose(),[k]),z(j,"sun","sun",e,f),(0,d.f)(({camera:a},b)=>{f||(j.uniforms.uTime.value+=Math.min(b,.05)),k.uniforms.uTime.value=j.uniforms.uTime.value;let{smoothstep:c}=i.rB,d=c(a.position.length(),150,380)*(1-c(q.T.time,q.$,q.$+.5));j.uniforms.uStar.value=k.uniforms.uStar.value=d;let e=(h.current?(0,q.t)("sun",q.T.time,q.T.aspect,h.current.position):g)*(1-.68*d);h.current&&(h.current.scale.setScalar(e),h.current.quaternion.copy(r.b.sun.hold).multiply(ak.setFromAxisAngle(aj,r.b.sun.turn)),h.current.updateWorldMatrix(!0,!1),h.current.worldToLocal(j.uniforms.uEye.value.copy(a.position)));let l=Math.max(3.4*e,.055*a.position.length());k.uniforms.uSize.value=l,k.uniforms.uCore.value=e/l}),(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("mesh",{ref:h,material:j,scale:g,children:(0,b.jsx)("sphereGeometry",{args:[1,a,a/2]})}),(0,b.jsx)("mesh",{material:k,frustumCulled:!1,children:(0,b.jsx)("planeGeometry",{})})]})}let am=Math.tan(i.rB.degToRad(q.S/2)),an={saturn:1.7,uranus:1.6};function ao(){let a=(0,p.f)(a=>a.invalidate),b=(0,c.useRef)([]),e=(0,c.useRef)([]),f=(0,c.useRef)((0,q.B)()),g=(0,c.useRef)(new i.cE);return(0,c.useEffect)(()=>{let c=[...document.querySelectorAll("[data-stop]")];b.current=c.map(a=>a.querySelector("[data-turn]")),e.current=[...document.querySelectorAll("[data-spot]")].map(a=>({element:a,spot:H.L.find(b=>b.id===a.dataset.spot),stop:c.findIndex(b=>b.contains(a))})),a()},[a]),(0,d.f)(({camera:a,size:c})=>{let{body:d,closing:h}=q.q[r.G.stop];if(h)return;let j=f.current;j.position.copy(a.position),j.quaternion.copy(a.quaternion);let{zoom:k,view:l}=a,[m,n]=[-2*(l?.offsetX??0)/c.width,2*(l?.offsetY??0)/c.height],o=a=>{let[b,d,e]=(0,r.t)(a,j);return[(b*k+m+1)/2*c.width,(1-d*k-n)/2*c.height,e]},p=(0,q.t)(d,q.T.time,q.T.aspect,g.current),[s,t,u]=o(g.current),v=Math.tan(Math.asin(Math.min(.99,p/u)))/am*k*c.height/2;r.G.px=i.rB.clamp(v,70,460);let w=b.current[r.G.stop];if(w&&(w.style.setProperty("--x",`${s.toFixed(0)}px`),w.style.setProperty("--y",`${t.toFixed(0)}px`),w.style.setProperty("--r",`${Math.max(44,v*(an[d]??1.03)).toFixed(0)}px`),document.activeElement===w)){let[a,b]=[r.b[d].spin,r.b[d].lean].map(a=>5*Math.round(i.rB.radToDeg(a)/5)),c=String((a%360+360)%360),e=`${c}\xb0 round${b?`, tipped ${b}\xb0`:""}`;w.getAttribute("aria-valuetext")!==e&&(w.setAttribute("aria-valuenow",c),w.setAttribute("aria-valuetext",e))}let x=[];for(let{spot:a,element:b,stop:d}of e.current){if(d!==r.G.stop)continue;let e=(0,r.u)(a,j,g.current),[f,h]=o(g.current);if(e){let{clamp:a,lerp:b}=i.rB,d=a(h,c.height<480?74:82,c.height-76),e=a(f,28,c.width-28);for(let[a,b]of x)50>Math.abs(a-e)&&50>Math.abs(b-d)&&(e=a<c.width/2?a+50:a-50);x.push([e,d]),f=b(e,f,r.G.weight),h=b(d,h,r.G.weight)}b.style.transform=`translate(${f.toFixed(1)}px, ${h.toFixed(1)}px)`,b.classList.toggle("is-away",!e),b.classList.toggle("is-right",f>.8*c.width)}}),null}let ap=(0,c.lazy)(()=>a.A(73675));function aq({progress:a,reduced:b}){let e=(0,c.useRef)(a.current),f=(0,c.useRef)((0,q.B)()),g=(0,p.f)(a=>a.invalidate);return(0,c.useEffect)(()=>g(),[g,b]),(0,d.f)(({camera:c,size:d},g)=>{let h=a.current,j=b||q.T.jump>0;q.T.jump>0&&q.T.jump--,e.current=j?h:i.rB.damp(e.current,h,6,Math.min(g,.05)),q.T.time=e.current,q.T.aspect=d.width/d.height,(0,q.K)(e.current,q.T.aspect,f.current),(0,r.J)(Math.min(g,.05),f.current,b);let k=(0,r.T)(f.current),{position:l,quaternion:m,x:n,y:o}=f.current;c.near=e.current>q.$?2:.1,c.position.copy(l),c.quaternion.copy(m),c.zoom=k,c.setViewOffset(d.width,d.height,-n*d.width/2,o*d.height/2,d.width,d.height),c.updateMatrixWorld()}),null}function ar(){let a=(0,c.useRef)(-1),b=(0,c.useRef)(!1),e=(0,c.useRef)([]);return(0,d.f)(({gl:c,scene:d,camera:f,invalidate:g})=>{if(!(a.current>60)){if(q.T.warming=!0,-1===a.current){a.current=0;let e=()=>{b.current=!0,g()};setTimeout(()=>c.compileAsync(d,f).then(e,e),50)}b.current&&(0===a.current&&(d.traverse(a=>{a.frustumCulled&&e.current.push(a)}),e.current.forEach(a=>a.frustumCulled=!1)),60==a.current++&&e.current.forEach(a=>a.frustumCulled=!0),q.T.warming=a.current<=60,g())}}),null}function as(){let a=(0,g.C)();return(0,c.useEffect)(()=>{let{gl:b}=a.getState(),[c,d]=[b.domElement.width,b.domElement.height],e=!1;return a.subscribe(()=>{let f=b.domElement;e||f.width===c&&f.height===d||(e=!0,queueMicrotask(()=>{e=!1,[c,d]=[f.width,f.height],a.getState().internal.active&&a.getState().advance(performance.now())}))})},[a]),null}function at({request:a}){let b=(0,p.f)(a=>a.invalidate);return(0,c.useEffect)(()=>(a.current=()=>b(),()=>{a.current=()=>{}}),[b,a]),null}let au=a=>Math.min(window.devicePixelRatio,a.maxDpr,Math.sqrt(a.maxPixels/(window.innerWidth*window.innerHeight)));a.s(["default",0,function({textures:a,quality:d,progress:e,request:g,reduced:h,still:i,onReady:j,onFail:k}){let[l,m]=(0,c.useState)(()=>au(d)),[n,p]=(0,c.useState)(1),r=(0,c.useRef)(!1),s=(0,c.useRef)(!1);return(0,c.useEffect)(()=>{let a=()=>m(au(d));return window.addEventListener("resize",a),()=>window.removeEventListener("resize",a)},[d]),(0,b.jsx)(o,{dpr:l*n,frameloop:h?"demand":"always",camera:{fov:q.S,near:.1,far:9e3,position:[0,0,4]},gl:{antialias:!d.effects,powerPreference:"high-performance"},onCreated:({gl:a})=>{a.setClearColor("#050608"),a.debug.checkShaderErrors=!1,a.domElement.addEventListener("webglcontextlost",k,{once:!0}),requestAnimationFrame(()=>requestAnimationFrame(j))},children:(0,b.jsxs)(f,{bounds:()=>[28,50],onIncline:()=>{s.current||1===n||(r.current=!0,p(Math.min(1,n+.12)))},onDecline:()=>{!q.T.warming&&(s.current||=r.current,n>.5&&p(n-.12))},children:[(0,b.jsx)(aq,{progress:e,reduced:h}),(0,b.jsx)(ar,{}),(0,b.jsx)(as,{}),(0,b.jsx)(at,{request:g}),(0,b.jsx)(ac,{count:d.stars,milkyWay:a["milky-way"]}),(0,b.jsx)(G,{textures:a,segments:d.segments,still:h||i}),(0,b.jsx)(al,{segments:d.segments,size:d.textures,still:h||i}),(0,b.jsx)(O,{segments:d.segments,size:d.textures,still:h||i}),(0,b.jsx)(Z,{segments:d.segments,size:d.textures,still:h||i}),(0,b.jsx)(S,{}),(0,b.jsx)(ao,{}),d.effects&&(0,b.jsx)(c.Suspense,{fallback:null,children:(0,b.jsx)(ap,{multisampling:d.multisampling})})]})})}],61499)}]);