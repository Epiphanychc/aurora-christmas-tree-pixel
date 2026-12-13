(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))i(n);new MutationObserver(n=>{for(const r of n)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function e(n){const r={};return n.integrity&&(r.integrity=n.integrity),n.referrerPolicy&&(r.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?r.credentials="include":n.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(n){if(n.ep)return;n.ep=!0;const r=e(n);fetch(n.href,r)}})();const xe={recipientName:"亲爱的你",senderName:"你的星光",bgmPath:"./audio/bgm.mp3",mountainReveal:{message:"",subtitle:"流星坠落的方向，也是我永远望向你的方向"},memories:[{id:1,title:"记忆星光 01",date:"2026",caption:"",photo:"",placeholderPalette:["#1e1b4b","#6d28d9","#f472b6"],placeholderSymbol:"✦"},{id:2,title:"记忆星光 02",date:"2026",caption:"",photo:"",placeholderPalette:["#0f172a","#0284c7","#c084fc"],placeholderSymbol:"☾"},{id:3,title:"记忆星光 03",date:"2026",caption:"",photo:"",placeholderPalette:["#064e3b","#0d9488","#5eead4"],placeholderSymbol:"✧"},{id:4,title:"记忆星光 04",date:"2026",caption:"",photo:"",placeholderPalette:["#3b0764","#a855f7","#fb7185"],placeholderSymbol:"❋"},{id:5,title:"记忆星光 05",date:"2026",caption:"",photo:"",placeholderPalette:["#082f49","#2563eb","#67e8f9"],placeholderSymbol:"❄"},{id:6,title:"记忆星光 06",date:"2026",caption:"",photo:"",placeholderPalette:["#312e81","#7c3aed","#f9a8d4"],placeholderSymbol:"✵"},{id:7,title:"记忆星光 07",date:"2026",caption:"",photo:"",placeholderPalette:["#172554","#6366f1","#f0abfc"],placeholderSymbol:"❅"},{id:8,title:"记忆星光 08",date:"2026",caption:"",photo:"",placeholderPalette:["#1e1b4b","#db2777","#fbcfe8"],placeholderSymbol:"♥"},{id:9,title:"记忆星光 09",date:"2026",caption:"",photo:"",placeholderPalette:["#042f2e","#0891b2","#c084fc"],placeholderSymbol:"★"}],loveLetter:{heading:"",dateLine:"2026 年圣诞夜 · 极光流星雨下",paragraphs:[],signature:""}};class Wf{constructor(t){this.bgmPath=t}ctx=null;analyser=null;masterGain=null;freqData=null;audioEl=null;mediaSource=null;usingSynth=!1;synthTimer=null;synthStep=0;isStarted=!1;isMuted=!1;smoothed={bass:0,mid:0,treble:0,energy:0,beatPulse:0};prevBass=0;async unlockAndStart(){if(this.isStarted)return this.ctx&&this.ctx.state==="suspended"&&await this.ctx.resume(),{mode:this.usingSynth?"synth":"file"};const t=window.AudioContext||window.webkitAudioContext;return this.ctx=new t,this.ctx.state==="suspended"&&await this.ctx.resume(),this.analyser=this.ctx.createAnalyser(),this.analyser.fftSize=512,this.analyser.smoothingTimeConstant=.82,this.freqData=new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount)),this.masterGain=this.ctx.createGain(),this.masterGain.gain.setValueAtTime(1e-4,this.ctx.currentTime),this.masterGain.gain.exponentialRampToValueAtTime(.75,this.ctx.currentTime+2.2),this.masterGain.connect(this.analyser),this.analyser.connect(this.ctx.destination),this.isStarted=!0,await this.tryLoadAudioFile()||(this.usingSynth=!0,this.startMusicBoxSynth()),{mode:this.usingSynth?"synth":"file"}}async tryLoadAudioFile(){if(!this.ctx||!this.masterGain)return!1;try{const t=await fetch(this.bgmPath,{method:"HEAD"}),e=t.headers.get("content-type")||"";if(!t.ok||e.includes("text/html"))return!1;const i=new Audio(this.bgmPath);return i.loop=!0,i.crossOrigin="anonymous",this.audioEl=i,this.mediaSource=this.ctx.createMediaElementSource(i),this.mediaSource.connect(this.masterGain),await i.play(),!0}catch{return!1}}startMusicBoxSynth(){if(!this.ctx||!this.masterGain)return;const t=[{freq:523.25,bass:174.61,pad:[261.63,329.63,392]},{freq:587.33},{freq:523.25},{freq:440,bass:130.81},{freq:659.25},{freq:523.25},{freq:587.33,bass:146.83,pad:[293.66,349.23,440]},{freq:523.25},{freq:440},{freq:392,bass:196},{freq:587.33},{freq:659.25},{freq:783.99,bass:174.61,pad:[349.23,440,523.25]},{freq:698.46},{freq:659.25},{freq:587.33,bass:130.81},{freq:523.25},{freq:659.25},{freq:698.46,bass:116.54,pad:[233.08,293.66,349.23]},{freq:659.25},{freq:523.25},{freq:587.33,bass:130.81},{freq:523.25},{freq:440}],e=()=>{if(!this.ctx||!this.masterGain||this.isMuted)return;const i=this.ctx.currentTime,n=t[this.synthStep%t.length];this.synthStep++,n.freq&&(this.triggerBellNote(n.freq,i,.24,2.4),this.triggerBellNote(n.freq*2,i+.015,.045,1.3)),n.bass&&this.triggerWarmBass(n.bass,i,.22,2.2),n.pad&&n.pad.forEach(r=>{this.triggerWarmPad(r,i,.055,3.6)})};e(),this.synthTimer=window.setInterval(e,620)}triggerBellNote(t,e,i,n){if(!this.ctx||!this.masterGain)return;const r=this.ctx.createOscillator(),o=this.ctx.createOscillator(),a=this.ctx.createGain(),l=this.ctx.createGain();r.type="sine",r.frequency.setValueAtTime(t,e),o.type="triangle",o.frequency.setValueAtTime(t*3,e),a.gain.setValueAtTime(1e-4,e),a.gain.linearRampToValueAtTime(i,e+.018),a.gain.exponentialRampToValueAtTime(1e-4,e+n),l.gain.setValueAtTime(1e-4,e),l.gain.linearRampToValueAtTime(i*.16,e+.01),l.gain.exponentialRampToValueAtTime(1e-4,e+n*.45),r.connect(a),o.connect(l),l.connect(a),a.connect(this.masterGain),r.start(e),o.start(e),r.stop(e+n+.05),o.stop(e+n+.05)}triggerWarmBass(t,e,i,n){if(!this.ctx||!this.masterGain)return;const r=this.ctx.createOscillator(),o=this.ctx.createBiquadFilter(),a=this.ctx.createGain();r.type="sine",r.frequency.setValueAtTime(t,e),o.type="lowpass",o.frequency.setValueAtTime(280,e),a.gain.setValueAtTime(1e-4,e),a.gain.linearRampToValueAtTime(i,e+.08),a.gain.exponentialRampToValueAtTime(1e-4,e+n),r.connect(o),o.connect(a),a.connect(this.masterGain),r.start(e),r.stop(e+n+.05)}triggerWarmPad(t,e,i,n){if(!this.ctx||!this.masterGain)return;const r=this.ctx.createOscillator(),o=this.ctx.createBiquadFilter(),a=this.ctx.createGain();r.type="triangle",r.frequency.setValueAtTime(t,e),o.type="lowpass",o.frequency.setValueAtTime(900,e),a.gain.setValueAtTime(1e-4,e),a.gain.linearRampToValueAtTime(i,e+.9),a.gain.exponentialRampToValueAtTime(1e-4,e+n),r.connect(o),o.connect(a),a.connect(this.masterGain),r.start(e),r.stop(e+n+.05)}playChime(t=1){if(!this.ctx||!this.masterGain||this.isMuted)return;const e=this.ctx.currentTime;[587.33,880,1174.66].forEach((n,r)=>{this.triggerBellNote(n*t,e+r*.065,.14,1.3)})}playWhistle(){if(!this.ctx||!this.masterGain||this.isMuted)return;const t=this.ctx.currentTime,e=(i,n,r,o,a)=>{if(!this.ctx||!this.masterGain)return;const l=this.ctx.createOscillator(),c=this.ctx.createOscillator(),h=this.ctx.createGain(),u=this.ctx.createGain();l.type="sine",l.frequency.setValueAtTime(i,r),l.frequency.exponentialRampToValueAtTime(n,r+o*.85),c.type="sine",c.frequency.setValueAtTime(6.5,r),h.gain.setValueAtTime(14,r),c.connect(h),h.connect(l.frequency),u.gain.setValueAtTime(1e-4,r),u.gain.linearRampToValueAtTime(a,r+.045),u.gain.setValueAtTime(a*.9,r+o*.7),u.gain.exponentialRampToValueAtTime(1e-4,r+o),l.connect(u),u.connect(this.masterGain),l.start(r),c.start(r),l.stop(r+o+.04),c.stop(r+o+.04)};e(1318.5,1661.2,t,.2,.14),e(1568,2093,t+.24,.28,.16)}toggleMute(){if(!this.ctx||!this.masterGain)return!1;this.isMuted=!this.isMuted;const t=this.ctx.currentTime;return this.masterGain.gain.cancelScheduledValues(t),this.isMuted?(this.masterGain.gain.setTargetAtTime(1e-4,t,.12),this.audioEl&&this.audioEl.pause()):(this.ctx.state==="suspended"&&this.ctx.resume(),this.masterGain.gain.setTargetAtTime(.75,t,.2),this.audioEl&&this.audioEl.play()),this.isMuted}getMuted(){return this.isMuted}getModeLabel(){return this.usingSynth?"星夜八音盒":"圣诞旋律"}update(t){if(!this.analyser||!this.freqData||!this.isStarted||this.isMuted){const l=.12+.08*Math.sin(t*1.6);return this.smoothed.bass+=(l-this.smoothed.bass)*.08,this.smoothed.mid+=(l*.8-this.smoothed.mid)*.08,this.smoothed.treble+=(l*.6-this.smoothed.treble)*.08,this.smoothed.energy+=(l-this.smoothed.energy)*.08,this.smoothed.beatPulse*=.9,this.smoothed}this.analyser.getByteFrequencyData(this.freqData);const e=(l,c)=>{let h=0;const u=Math.min(c,this.freqData.length);for(let d=l;d<u;d++)h+=this.freqData[d];return h/Math.max(1,u-l)/255},i=Math.min(1,e(1,14)*1.45),n=Math.min(1,e(14,56)*1.55),r=Math.min(1,e(56,140)*1.75),o=i*.45+n*.35+r*.2;this.smoothed.bass+=(i-this.smoothed.bass)*.16,this.smoothed.mid+=(n-this.smoothed.mid)*.16,this.smoothed.treble+=(r-this.smoothed.treble)*.18,this.smoothed.energy+=(o-this.smoothed.energy)*.14;const a=i-this.prevBass;return a>.055&&i>.2?this.smoothed.beatPulse=Math.min(1,this.smoothed.beatPulse+a*3):this.smoothed.beatPulse*=.91,this.prevBass=i,this.smoothed}dispose(){this.synthTimer!==null&&window.clearInterval(this.synthTimer),this.audioEl&&this.audioEl.pause(),this.ctx&&this.ctx.close()}}/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const fc="174",qs={ROTATE:0,DOLLY:1,PAN:2},Hs={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Xf=0,ah=1,qf=2,Yf=0,Gu=1,jf=2,mn=3,nn=0,Ke=1,Ne=2,yn=0,Ys=1,pe=2,oh=3,lh=4,$f=5,os=100,Kf=101,Zf=102,Jf=103,Qf=104,tp=200,ep=201,ip=202,np=203,cl=204,hl=205,sp=206,rp=207,ap=208,op=209,lp=210,cp=211,hp=212,up=213,dp=214,ul=0,dl=1,fl=2,er=3,pl=4,ml=5,gl=6,vl=7,Hu=0,fp=1,pp=2,Bn=0,mp=1,gp=2,vp=3,Vu=4,_p=5,xp=6,yp=7,Wu=300,ir=301,nr=302,_l=303,xl=304,oo=306,qa=1e3,cs=1001,yl=1002,Ze=1003,Mp=1004,ia=1005,bi=1006,xo=1007,hs=1008,bn=1009,Xu=1010,qu=1011,zr=1012,pc=1013,vs=1014,_n=1015,en=1016,mc=1017,gc=1018,sr=1020,Yu=35902,ju=1021,$u=1022,Ui=1023,Ku=1024,Zu=1025,js=1026,rr=1027,vc=1028,_c=1029,Ju=1030,xc=1031,yc=1033,Oa=33776,Ua=33777,Fa=33778,Na=33779,Ml=35840,bl=35841,Sl=35842,wl=35843,Tl=36196,El=37492,Al=37496,Cl=37808,Pl=37809,Rl=37810,Dl=37811,Ll=37812,Il=37813,Ol=37814,Ul=37815,Fl=37816,Nl=37817,Bl=37818,zl=37819,kl=37820,Gl=37821,Ba=36492,Hl=36494,Vl=36495,Qu=36283,Wl=36284,Xl=36285,ql=36286,bp=3200,Sp=3201,td=0,wp=1,Ln="",Oi="srgb",ar="srgb-linear",Ya="linear",ce="srgb",bs=7680,ch=519,Tp=512,Ep=513,Ap=514,ed=515,Cp=516,Pp=517,Rp=518,Dp=519,hh=35044,uh="300 es",xn=2e3,ja=2001;class xs{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){const i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){const i=this._listeners;if(i===void 0)return;const n=i[t];if(n!==void 0){const r=n.indexOf(e);r!==-1&&n.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const i=e[t.type];if(i!==void 0){t.target=this;const n=i.slice(0);for(let r=0,o=n.length;r<o;r++)n[r].call(this,t);t.target=null}}}const We=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let dh=1234567;const Lr=Math.PI/180,kr=180/Math.PI;function mr(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(We[s&255]+We[s>>8&255]+We[s>>16&255]+We[s>>24&255]+"-"+We[t&255]+We[t>>8&255]+"-"+We[t>>16&15|64]+We[t>>24&255]+"-"+We[e&63|128]+We[e>>8&255]+"-"+We[e>>16&255]+We[e>>24&255]+We[i&255]+We[i>>8&255]+We[i>>16&255]+We[i>>24&255]).toLowerCase()}function qt(s,t,e){return Math.max(t,Math.min(e,s))}function Mc(s,t){return(s%t+t)%t}function Lp(s,t,e,i,n){return i+(s-t)*(n-i)/(e-t)}function Ip(s,t,e){return s!==t?(e-s)/(t-s):0}function Ir(s,t,e){return(1-e)*s+e*t}function Op(s,t,e,i){return Ir(s,t,1-Math.exp(-e*i))}function Up(s,t=1){return t-Math.abs(Mc(s,t*2)-t)}function Fp(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function Np(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function Bp(s,t){return s+Math.floor(Math.random()*(t-s+1))}function zp(s,t){return s+Math.random()*(t-s)}function kp(s){return s*(.5-Math.random())}function Gp(s){s!==void 0&&(dh=s);let t=dh+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Hp(s){return s*Lr}function Vp(s){return s*kr}function Wp(s){return(s&s-1)===0&&s!==0}function Xp(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function qp(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Yp(s,t,e,i,n){const r=Math.cos,o=Math.sin,a=r(e/2),l=o(e/2),c=r((t+i)/2),h=o((t+i)/2),u=r((t-i)/2),d=o((t-i)/2),m=r((i-t)/2),v=o((i-t)/2);switch(n){case"XYX":s.set(a*h,l*u,l*d,a*c);break;case"YZY":s.set(l*d,a*h,l*u,a*c);break;case"ZXZ":s.set(l*u,l*d,a*h,a*c);break;case"XZX":s.set(a*h,l*v,l*m,a*c);break;case"YXY":s.set(l*m,a*h,l*v,a*c);break;case"ZYZ":s.set(l*v,l*m,a*h,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+n)}}function zs(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function ti(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}const pt={DEG2RAD:Lr,RAD2DEG:kr,generateUUID:mr,clamp:qt,euclideanModulo:Mc,mapLinear:Lp,inverseLerp:Ip,lerp:Ir,damp:Op,pingpong:Up,smoothstep:Fp,smootherstep:Np,randInt:Bp,randFloat:zp,randFloatSpread:kp,seededRandom:Gp,degToRad:Hp,radToDeg:Vp,isPowerOfTwo:Wp,ceilPowerOfTwo:Xp,floorPowerOfTwo:qp,setQuaternionFromProperEuler:Yp,normalize:ti,denormalize:zs};class mt{constructor(t=0,e=0){mt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=qt(this.x,t.x,e.x),this.y=qt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=qt(this.x,t,e),this.y=qt(this.y,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(qt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(qt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),n=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*n+t.x,this.y=r*n+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Gt{constructor(t,e,i,n,r,o,a,l,c){Gt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,o,a,l,c)}set(t,e,i,n,r,o,a,l,c){const h=this.elements;return h[0]=t,h[1]=n,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,n=e.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],m=i[5],v=i[8],g=n[0],f=n[3],p=n[6],y=n[1],x=n[4],_=n[7],S=n[2],E=n[5],w=n[8];return r[0]=o*g+a*y+l*S,r[3]=o*f+a*x+l*E,r[6]=o*p+a*_+l*w,r[1]=c*g+h*y+u*S,r[4]=c*f+h*x+u*E,r[7]=c*p+h*_+u*w,r[2]=d*g+m*y+v*S,r[5]=d*f+m*x+v*E,r[8]=d*p+m*_+v*w,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-i*r*h+i*a*l+n*r*c-n*o*l}invert(){const t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*o-a*c,d=a*l-h*r,m=c*r-o*l,v=e*u+i*d+n*m;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);const g=1/v;return t[0]=u*g,t[1]=(n*c-h*i)*g,t[2]=(a*i-n*o)*g,t[3]=d*g,t[4]=(h*e-n*l)*g,t[5]=(n*r-a*e)*g,t[6]=m*g,t[7]=(i*l-c*e)*g,t[8]=(o*e-i*r)*g,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,r,o,a){const l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+t,-n*c,n*l,-n*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(yo.makeScale(t,e)),this}rotate(t){return this.premultiply(yo.makeRotation(-t)),this}translate(t,e){return this.premultiply(yo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const yo=new Gt;function id(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function $a(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function jp(){const s=$a("canvas");return s.style.display="block",s}const fh={};function ns(s){s in fh||(fh[s]=!0,console.warn(s))}function $p(s,t,e){return new Promise(function(i,n){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}function Kp(s){const t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Zp(s){const t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const ph=new Gt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),mh=new Gt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Jp(){const s={enabled:!0,workingColorSpace:ar,spaces:{},convert:function(n,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===ce&&(n.r=Mn(n.r),n.g=Mn(n.g),n.b=Mn(n.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(n.applyMatrix3(this.spaces[r].toXYZ),n.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===ce&&(n.r=$s(n.r),n.g=$s(n.g),n.b=$s(n.b))),n},fromWorkingColorSpace:function(n,r){return this.convert(n,this.workingColorSpace,r)},toWorkingColorSpace:function(n,r){return this.convert(n,r,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===Ln?Ya:this.spaces[n].transfer},getLuminanceCoefficients:function(n,r=this.workingColorSpace){return n.fromArray(this.spaces[r].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,r,o){return n.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return s.define({[ar]:{primaries:t,whitePoint:i,transfer:Ya,toXYZ:ph,fromXYZ:mh,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Oi},outputColorSpaceConfig:{drawingBufferColorSpace:Oi}},[Oi]:{primaries:t,whitePoint:i,transfer:ce,toXYZ:ph,fromXYZ:mh,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Oi}}}),s}const ie=Jp();function Mn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function $s(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let Ss;class Qp{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Ss===void 0&&(Ss=$a("canvas")),Ss.width=t.width,Ss.height=t.height;const i=Ss.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=Ss}return e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=$a("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const n=i.getImageData(0,0,t.width,t.height),r=n.data;for(let o=0;o<r.length;o++)r[o]=Mn(r[o]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Mn(e[i]/255)*255):e[i]=Mn(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let tm=0;class bc{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:tm++}),this.uuid=mr(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let r;if(Array.isArray(n)){r=[];for(let o=0,a=n.length;o<a;o++)n[o].isDataTexture?r.push(Mo(n[o].image)):r.push(Mo(n[o]))}else r=Mo(n);i.url=r}return e||(t.images[this.uuid]=i),i}}function Mo(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Qp.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let em=0;class ni extends xs{constructor(t=ni.DEFAULT_IMAGE,e=ni.DEFAULT_MAPPING,i=cs,n=cs,r=bi,o=hs,a=Ui,l=bn,c=ni.DEFAULT_ANISOTROPY,h=Ln){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:em++}),this.uuid=mr(),this.name="",this.source=new bc(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new mt(0,0),this.repeat=new mt(1,1),this.center=new mt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Gt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Wu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case qa:t.x=t.x-Math.floor(t.x);break;case cs:t.x=t.x<0?0:1;break;case yl:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case qa:t.y=t.y-Math.floor(t.y);break;case cs:t.y=t.y<0?0:1;break;case yl:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}ni.DEFAULT_IMAGE=null;ni.DEFAULT_MAPPING=Wu;ni.DEFAULT_ANISOTROPY=1;class te{constructor(t=0,e=0,i=0,n=1){te.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,n=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*n+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*n+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*n+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*n+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,n,r;const l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],m=l[5],v=l[9],g=l[2],f=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-g)<.01&&Math.abs(v-f)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+g)<.1&&Math.abs(v+f)<.1&&Math.abs(c+m+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const x=(c+1)/2,_=(m+1)/2,S=(p+1)/2,E=(h+d)/4,w=(u+g)/4,P=(v+f)/4;return x>_&&x>S?x<.01?(i=0,n=.707106781,r=.707106781):(i=Math.sqrt(x),n=E/i,r=w/i):_>S?_<.01?(i=.707106781,n=0,r=.707106781):(n=Math.sqrt(_),i=E/n,r=P/n):S<.01?(i=.707106781,n=.707106781,r=0):(r=Math.sqrt(S),i=w/r,n=P/r),this.set(i,n,r,e),this}let y=Math.sqrt((f-v)*(f-v)+(u-g)*(u-g)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(f-v)/y,this.y=(u-g)/y,this.z=(d-h)/y,this.w=Math.acos((c+m+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=qt(this.x,t.x,e.x),this.y=qt(this.y,t.y,e.y),this.z=qt(this.z,t.z,e.z),this.w=qt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=qt(this.x,t,e),this.y=qt(this.y,t,e),this.z=qt(this.z,t,e),this.w=qt(this.w,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(qt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class im extends xs{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new te(0,0,t,e),this.scissorTest=!1,this.viewport=new te(0,0,t,e);const n={width:t,height:e,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:bi,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);const r=new ni(n,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);r.flipY=!1,r.generateMipmaps=i.generateMipmaps,r.internalFormat=i.internalFormat,this.textures=[];const o=i.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let n=0,r=this.textures.length;n<r;n++)this.textures[n].image.width=t,this.textures[n].image.height=e,this.textures[n].image.depth=i;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const n=Object.assign({},t.textures[e].image);this.textures[e].source=new bc(n)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Bi extends im{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class nd extends ni{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Ze,this.minFilter=Ze,this.wrapR=cs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class nm extends ni{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Ze,this.minFilter=Ze,this.wrapR=cs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class _s{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,r,o,a){let l=i[n+0],c=i[n+1],h=i[n+2],u=i[n+3];const d=r[o+0],m=r[o+1],v=r[o+2],g=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=d,t[e+1]=m,t[e+2]=v,t[e+3]=g;return}if(u!==g||l!==d||c!==m||h!==v){let f=1-a;const p=l*d+c*m+h*v+u*g,y=p>=0?1:-1,x=1-p*p;if(x>Number.EPSILON){const S=Math.sqrt(x),E=Math.atan2(S,p*y);f=Math.sin(f*E)/S,a=Math.sin(a*E)/S}const _=a*y;if(l=l*f+d*_,c=c*f+m*_,h=h*f+v*_,u=u*f+g*_,f===1-a){const S=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=S,c*=S,h*=S,u*=S}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,n,r,o){const a=i[n],l=i[n+1],c=i[n+2],h=i[n+3],u=r[o],d=r[o+1],m=r[o+2],v=r[o+3];return t[e]=a*v+h*u+l*m-c*d,t[e+1]=l*v+h*d+c*u-a*m,t[e+2]=c*v+h*m+a*d-l*u,t[e+3]=h*v-a*u-l*d-c*m,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,n=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(n/2),u=a(r/2),d=l(i/2),m=l(n/2),v=l(r/2);switch(o){case"XYZ":this._x=d*h*u+c*m*v,this._y=c*m*u-d*h*v,this._z=c*h*v+d*m*u,this._w=c*h*u-d*m*v;break;case"YXZ":this._x=d*h*u+c*m*v,this._y=c*m*u-d*h*v,this._z=c*h*v-d*m*u,this._w=c*h*u+d*m*v;break;case"ZXY":this._x=d*h*u-c*m*v,this._y=c*m*u+d*h*v,this._z=c*h*v+d*m*u,this._w=c*h*u-d*m*v;break;case"ZYX":this._x=d*h*u-c*m*v,this._y=c*m*u+d*h*v,this._z=c*h*v-d*m*u,this._w=c*h*u+d*m*v;break;case"YZX":this._x=d*h*u+c*m*v,this._y=c*m*u+d*h*v,this._z=c*h*v-d*m*u,this._w=c*h*u-d*m*v;break;case"XZY":this._x=d*h*u-c*m*v,this._y=c*m*u-d*h*v,this._z=c*h*v+d*m*u,this._w=c*h*u+d*m*v;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],n=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=i+a+u;if(d>0){const m=.5/Math.sqrt(d+1);this._w=.25/m,this._x=(h-l)*m,this._y=(r-c)*m,this._z=(o-n)*m}else if(i>a&&i>u){const m=2*Math.sqrt(1+i-a-u);this._w=(h-l)/m,this._x=.25*m,this._y=(n+o)/m,this._z=(r+c)/m}else if(a>u){const m=2*Math.sqrt(1+a-i-u);this._w=(r-c)/m,this._x=(n+o)/m,this._y=.25*m,this._z=(l+h)/m}else{const m=2*Math.sqrt(1+u-i-a);this._w=(o-n)/m,this._x=(r+c)/m,this._y=(l+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(qt(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,n=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+o*a+n*c-r*l,this._y=n*h+o*l+r*a-i*c,this._z=r*h+o*c+i*l-n*a,this._w=o*h-i*a-n*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,n=this._y,r=this._z,o=this._w;let a=o*t._w+i*t._x+n*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=i,this._y=n,this._z=r,this;const l=1-a*a;if(l<=Number.EPSILON){const m=1-e;return this._w=m*o+e*this._w,this._x=m*i+e*this._x,this._y=m*n+e*this._y,this._z=m*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,a),u=Math.sin((1-e)*h)/c,d=Math.sin(e*h)/c;return this._w=o*u+this._w*d,this._x=i*u+this._x*d,this._y=n*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class I{constructor(t=0,e=0,i=0){I.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(gh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(gh.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*n,this.y=r[1]*e+r[4]*i+r[7]*n,this.z=r[2]*e+r[5]*i+r[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,n=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*n+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*n+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*n+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*n+r[14])*o,this}applyQuaternion(t){const e=this.x,i=this.y,n=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*n-a*i),h=2*(a*e-r*n),u=2*(r*i-o*e);return this.x=e+l*c+o*u-a*h,this.y=i+l*h+a*c-r*u,this.z=n+l*u+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n,this.y=r[1]*e+r[5]*i+r[9]*n,this.z=r[2]*e+r[6]*i+r[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=qt(this.x,t.x,e.x),this.y=qt(this.y,t.y,e.y),this.z=qt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=qt(this.x,t,e),this.y=qt(this.y,t,e),this.z=qt(this.z,t,e),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(qt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,n=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=n*l-r*a,this.y=r*o-i*l,this.z=i*a-n*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return bo.copy(this).projectOnVector(t),this.sub(bo)}reflect(t){return this.sub(bo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(qt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const bo=new I,gh=new _s;class Kr{constructor(t=new I(1/0,1/0,1/0),e=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Gi.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Gi.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=Gi.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Gi):Gi.fromBufferAttribute(r,o),Gi.applyMatrix4(t.matrixWorld),this.expandByPoint(Gi);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),na.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),na.copy(i.boundingBox)),na.applyMatrix4(t.matrixWorld),this.union(na)}const n=t.children;for(let r=0,o=n.length;r<o;r++)this.expandByObject(n[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Gi),Gi.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(xr),sa.subVectors(this.max,xr),ws.subVectors(t.a,xr),Ts.subVectors(t.b,xr),Es.subVectors(t.c,xr),Tn.subVectors(Ts,ws),En.subVectors(Es,Ts),$n.subVectors(ws,Es);let e=[0,-Tn.z,Tn.y,0,-En.z,En.y,0,-$n.z,$n.y,Tn.z,0,-Tn.x,En.z,0,-En.x,$n.z,0,-$n.x,-Tn.y,Tn.x,0,-En.y,En.x,0,-$n.y,$n.x,0];return!So(e,ws,Ts,Es,sa)||(e=[1,0,0,0,1,0,0,0,1],!So(e,ws,Ts,Es,sa))?!1:(ra.crossVectors(Tn,En),e=[ra.x,ra.y,ra.z],So(e,ws,Ts,Es,sa))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Gi).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Gi).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(an[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),an[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),an[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),an[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),an[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),an[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),an[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),an[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(an),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const an=[new I,new I,new I,new I,new I,new I,new I,new I],Gi=new I,na=new Kr,ws=new I,Ts=new I,Es=new I,Tn=new I,En=new I,$n=new I,xr=new I,sa=new I,ra=new I,Kn=new I;function So(s,t,e,i,n){for(let r=0,o=s.length-3;r<=o;r+=3){Kn.fromArray(s,r);const a=n.x*Math.abs(Kn.x)+n.y*Math.abs(Kn.y)+n.z*Math.abs(Kn.z),l=t.dot(Kn),c=e.dot(Kn),h=i.dot(Kn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}const sm=new Kr,yr=new I,wo=new I;class lo{constructor(t=new I,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):sm.setFromPoints(t).getCenter(i);let n=0;for(let r=0,o=t.length;r<o;r++)n=Math.max(n,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;yr.subVectors(t,this.center);const e=yr.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(yr,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(wo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(yr.copy(t.center).add(wo)),this.expandByPoint(yr.copy(t.center).sub(wo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const on=new I,To=new I,aa=new I,An=new I,Eo=new I,oa=new I,Ao=new I;class co{constructor(t=new I,e=new I(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,on)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=on.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(on.copy(this.origin).addScaledVector(this.direction,e),on.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){To.copy(t).add(e).multiplyScalar(.5),aa.copy(e).sub(t).normalize(),An.copy(this.origin).sub(To);const r=t.distanceTo(e)*.5,o=-this.direction.dot(aa),a=An.dot(this.direction),l=-An.dot(aa),c=An.lengthSq(),h=Math.abs(1-o*o);let u,d,m,v;if(h>0)if(u=o*l-a,d=o*a-l,v=r*h,u>=0)if(d>=-v)if(d<=v){const g=1/h;u*=g,d*=g,m=u*(u+o*d+2*a)+d*(o*u+d+2*l)+c}else d=r,u=Math.max(0,-(o*d+a)),m=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(o*d+a)),m=-u*u+d*(d+2*l)+c;else d<=-v?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-l),r),m=-u*u+d*(d+2*l)+c):d<=v?(u=0,d=Math.min(Math.max(-r,-l),r),m=d*(d+2*l)+c):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-l),r),m=-u*u+d*(d+2*l)+c);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),m=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),n&&n.copy(To).addScaledVector(aa,d),m}intersectSphere(t,e){on.subVectors(t.center,this.origin);const i=on.dot(this.direction),n=on.dot(on)-i*i,r=t.radius*t.radius;if(n>r)return null;const o=Math.sqrt(r-n),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,r,o,a,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(t.min.x-d.x)*c,n=(t.max.x-d.x)*c):(i=(t.max.x-d.x)*c,n=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,o=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,o=(t.min.y-d.y)*h),i>o||r>n||((r>i||isNaN(i))&&(i=r),(o<n||isNaN(n))&&(n=o),u>=0?(a=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(a=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),i>l||a>n)||((a>i||i!==i)&&(i=a),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,on)!==null}intersectTriangle(t,e,i,n,r){Eo.subVectors(e,t),oa.subVectors(i,t),Ao.crossVectors(Eo,oa);let o=this.direction.dot(Ao),a;if(o>0){if(n)return null;a=1}else if(o<0)a=-1,o=-o;else return null;An.subVectors(this.origin,t);const l=a*this.direction.dot(oa.crossVectors(An,oa));if(l<0)return null;const c=a*this.direction.dot(Eo.cross(An));if(c<0||l+c>o)return null;const h=-a*An.dot(Ao);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class le{constructor(t,e,i,n,r,o,a,l,c,h,u,d,m,v,g,f){le.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,o,a,l,c,h,u,d,m,v,g,f)}set(t,e,i,n,r,o,a,l,c,h,u,d,m,v,g,f){const p=this.elements;return p[0]=t,p[4]=e,p[8]=i,p[12]=n,p[1]=r,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=m,p[7]=v,p[11]=g,p[15]=f,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new le().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,n=1/As.setFromMatrixColumn(t,0).length(),r=1/As.setFromMatrixColumn(t,1).length(),o=1/As.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,n=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(n),c=Math.sin(n),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const d=o*h,m=o*u,v=a*h,g=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=m+v*c,e[5]=d-g*c,e[9]=-a*l,e[2]=g-d*c,e[6]=v+m*c,e[10]=o*l}else if(t.order==="YXZ"){const d=l*h,m=l*u,v=c*h,g=c*u;e[0]=d+g*a,e[4]=v*a-m,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=m*a-v,e[6]=g+d*a,e[10]=o*l}else if(t.order==="ZXY"){const d=l*h,m=l*u,v=c*h,g=c*u;e[0]=d-g*a,e[4]=-o*u,e[8]=v+m*a,e[1]=m+v*a,e[5]=o*h,e[9]=g-d*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){const d=o*h,m=o*u,v=a*h,g=a*u;e[0]=l*h,e[4]=v*c-m,e[8]=d*c+g,e[1]=l*u,e[5]=g*c+d,e[9]=m*c-v,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){const d=o*l,m=o*c,v=a*l,g=a*c;e[0]=l*h,e[4]=g-d*u,e[8]=v*u+m,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=m*u+v,e[10]=d-g*u}else if(t.order==="XZY"){const d=o*l,m=o*c,v=a*l,g=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+g,e[5]=o*h,e[9]=m*u-v,e[2]=v*u-m,e[6]=a*h,e[10]=g*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(rm,t,am)}lookAt(t,e,i){const n=this.elements;return vi.subVectors(t,e),vi.lengthSq()===0&&(vi.z=1),vi.normalize(),Cn.crossVectors(i,vi),Cn.lengthSq()===0&&(Math.abs(i.z)===1?vi.x+=1e-4:vi.z+=1e-4,vi.normalize(),Cn.crossVectors(i,vi)),Cn.normalize(),la.crossVectors(vi,Cn),n[0]=Cn.x,n[4]=la.x,n[8]=vi.x,n[1]=Cn.y,n[5]=la.y,n[9]=vi.y,n[2]=Cn.z,n[6]=la.z,n[10]=vi.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,n=e.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],m=i[13],v=i[2],g=i[6],f=i[10],p=i[14],y=i[3],x=i[7],_=i[11],S=i[15],E=n[0],w=n[4],P=n[8],M=n[12],b=n[1],C=n[5],L=n[9],D=n[13],U=n[2],N=n[6],B=n[10],G=n[14],F=n[3],Z=n[7],J=n[11],et=n[15];return r[0]=o*E+a*b+l*U+c*F,r[4]=o*w+a*C+l*N+c*Z,r[8]=o*P+a*L+l*B+c*J,r[12]=o*M+a*D+l*G+c*et,r[1]=h*E+u*b+d*U+m*F,r[5]=h*w+u*C+d*N+m*Z,r[9]=h*P+u*L+d*B+m*J,r[13]=h*M+u*D+d*G+m*et,r[2]=v*E+g*b+f*U+p*F,r[6]=v*w+g*C+f*N+p*Z,r[10]=v*P+g*L+f*B+p*J,r[14]=v*M+g*D+f*G+p*et,r[3]=y*E+x*b+_*U+S*F,r[7]=y*w+x*C+_*N+S*Z,r[11]=y*P+x*L+_*B+S*J,r[15]=y*M+x*D+_*G+S*et,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],n=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],m=t[14],v=t[3],g=t[7],f=t[11],p=t[15];return v*(+r*l*u-n*c*u-r*a*d+i*c*d+n*a*m-i*l*m)+g*(+e*l*m-e*c*d+r*o*d-n*o*m+n*c*h-r*l*h)+f*(+e*c*u-e*a*m-r*o*u+i*o*m+r*a*h-i*c*h)+p*(-n*a*h-e*l*u+e*a*d+n*o*u-i*o*d+i*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],m=t[11],v=t[12],g=t[13],f=t[14],p=t[15],y=u*f*c-g*d*c+g*l*m-a*f*m-u*l*p+a*d*p,x=v*d*c-h*f*c-v*l*m+o*f*m+h*l*p-o*d*p,_=h*g*c-v*u*c+v*a*m-o*g*m-h*a*p+o*u*p,S=v*u*l-h*g*l-v*a*d+o*g*d+h*a*f-o*u*f,E=e*y+i*x+n*_+r*S;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const w=1/E;return t[0]=y*w,t[1]=(g*d*r-u*f*r-g*n*m+i*f*m+u*n*p-i*d*p)*w,t[2]=(a*f*r-g*l*r+g*n*c-i*f*c-a*n*p+i*l*p)*w,t[3]=(u*l*r-a*d*r-u*n*c+i*d*c+a*n*m-i*l*m)*w,t[4]=x*w,t[5]=(h*f*r-v*d*r+v*n*m-e*f*m-h*n*p+e*d*p)*w,t[6]=(v*l*r-o*f*r-v*n*c+e*f*c+o*n*p-e*l*p)*w,t[7]=(o*d*r-h*l*r+h*n*c-e*d*c-o*n*m+e*l*m)*w,t[8]=_*w,t[9]=(v*u*r-h*g*r-v*i*m+e*g*m+h*i*p-e*u*p)*w,t[10]=(o*g*r-v*a*r+v*i*c-e*g*c-o*i*p+e*a*p)*w,t[11]=(h*a*r-o*u*r-h*i*c+e*u*c+o*i*m-e*a*m)*w,t[12]=S*w,t[13]=(h*g*n-v*u*n+v*i*d-e*g*d-h*i*f+e*u*f)*w,t[14]=(v*a*n-o*g*n-v*i*l+e*g*l+o*i*f-e*a*f)*w,t[15]=(o*u*n-h*a*n+h*i*l-e*u*l-o*i*d+e*a*d)*w,this}scale(t){const e=this.elements,i=t.x,n=t.y,r=t.z;return e[0]*=i,e[4]*=n,e[8]*=r,e[1]*=i,e[5]*=n,e[9]*=r,e[2]*=i,e[6]*=n,e[10]*=r,e[3]*=i,e[7]*=n,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),n=Math.sin(e),r=1-i,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+i,c*a-n*l,c*l+n*a,0,c*a+n*l,h*a+i,h*l-n*o,0,c*l-n*a,h*l+n*o,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,r,o){return this.set(1,i,r,0,t,1,o,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){const n=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,u=a+a,d=r*c,m=r*h,v=r*u,g=o*h,f=o*u,p=a*u,y=l*c,x=l*h,_=l*u,S=i.x,E=i.y,w=i.z;return n[0]=(1-(g+p))*S,n[1]=(m+_)*S,n[2]=(v-x)*S,n[3]=0,n[4]=(m-_)*E,n[5]=(1-(d+p))*E,n[6]=(f+y)*E,n[7]=0,n[8]=(v+x)*w,n[9]=(f-y)*w,n[10]=(1-(d+g))*w,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){const n=this.elements;let r=As.set(n[0],n[1],n[2]).length();const o=As.set(n[4],n[5],n[6]).length(),a=As.set(n[8],n[9],n[10]).length();this.determinant()<0&&(r=-r),t.x=n[12],t.y=n[13],t.z=n[14],Hi.copy(this);const c=1/r,h=1/o,u=1/a;return Hi.elements[0]*=c,Hi.elements[1]*=c,Hi.elements[2]*=c,Hi.elements[4]*=h,Hi.elements[5]*=h,Hi.elements[6]*=h,Hi.elements[8]*=u,Hi.elements[9]*=u,Hi.elements[10]*=u,e.setFromRotationMatrix(Hi),i.x=r,i.y=o,i.z=a,this}makePerspective(t,e,i,n,r,o,a=xn){const l=this.elements,c=2*r/(e-t),h=2*r/(i-n),u=(e+t)/(e-t),d=(i+n)/(i-n);let m,v;if(a===xn)m=-(o+r)/(o-r),v=-2*o*r/(o-r);else if(a===ja)m=-o/(o-r),v=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=v,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,n,r,o,a=xn){const l=this.elements,c=1/(e-t),h=1/(i-n),u=1/(o-r),d=(e+t)*c,m=(i+n)*h;let v,g;if(a===xn)v=(o+r)*u,g=-2*u;else if(a===ja)v=r*u,g=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-m,l[2]=0,l[6]=0,l[10]=g,l[14]=-v,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const As=new I,Hi=new le,rm=new I(0,0,0),am=new I(1,1,1),Cn=new I,la=new I,vi=new I,vh=new le,_h=new _s;class Ti{constructor(t=0,e=0,i=0,n=Ti.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const n=t.elements,r=n[0],o=n[4],a=n[8],l=n[1],c=n[5],h=n[9],u=n[2],d=n[6],m=n[10];switch(e){case"XYZ":this._y=Math.asin(qt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-qt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,m),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(qt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,m),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-qt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,m),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(qt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,m));break;case"XZY":this._z=Math.asin(-qt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return vh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(vh,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return _h.setFromEuler(this),this.setFromQuaternion(_h,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Ti.DEFAULT_ORDER="XYZ";class Sc{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let om=0;const xh=new I,Cs=new _s,ln=new le,ca=new I,Mr=new I,lm=new I,cm=new _s,yh=new I(1,0,0),Mh=new I(0,1,0),bh=new I(0,0,1),Sh={type:"added"},hm={type:"removed"},Ps={type:"childadded",child:null},Co={type:"childremoved",child:null};class ze extends xs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:om++}),this.uuid=mr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ze.DEFAULT_UP.clone();const t=new I,e=new Ti,i=new _s,n=new I(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new le},normalMatrix:{value:new Gt}}),this.matrix=new le,this.matrixWorld=new le,this.matrixAutoUpdate=ze.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ze.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Sc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Cs.setFromAxisAngle(t,e),this.quaternion.multiply(Cs),this}rotateOnWorldAxis(t,e){return Cs.setFromAxisAngle(t,e),this.quaternion.premultiply(Cs),this}rotateX(t){return this.rotateOnAxis(yh,t)}rotateY(t){return this.rotateOnAxis(Mh,t)}rotateZ(t){return this.rotateOnAxis(bh,t)}translateOnAxis(t,e){return xh.copy(t).applyQuaternion(this.quaternion),this.position.add(xh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(yh,t)}translateY(t){return this.translateOnAxis(Mh,t)}translateZ(t){return this.translateOnAxis(bh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ln.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?ca.copy(t):ca.set(t,e,i);const n=this.parent;this.updateWorldMatrix(!0,!1),Mr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ln.lookAt(Mr,ca,this.up):ln.lookAt(ca,Mr,this.up),this.quaternion.setFromRotationMatrix(ln),n&&(ln.extractRotation(n.matrixWorld),Cs.setFromRotationMatrix(ln),this.quaternion.premultiply(Cs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Sh),Ps.child=t,this.dispatchEvent(Ps),Ps.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(hm),Co.child=t,this.dispatchEvent(Co),Co.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),ln.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),ln.multiply(t.parent.matrixWorld)),t.applyMatrix4(ln),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Sh),Ps.child=t,this.dispatchEvent(Ps),Ps.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){const o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const n=this.children;for(let r=0,o=n.length;r<o;r++)n[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Mr,t,lm),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Mr,cm,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const n=this.children;for(let r=0,o=n.length;r<o;r++)n[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const n={};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.castShadow===!0&&(n.castShadow=!0),this.receiveShadow===!0&&(n.receiveShadow=!0),this.visible===!1&&(n.visible=!1),this.frustumCulled===!1&&(n.frustumCulled=!1),this.renderOrder!==0&&(n.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(n.matrixAutoUpdate=!1),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.visibility=this._visibility,n.active=this._active,n.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.geometryCount=this._geometryCount,n.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere={center:n.boundingSphere.center.toArray(),radius:n.boundingSphere.radius}),this.boundingBox!==null&&(n.boundingBox={min:n.boundingBox.min.toArray(),max:n.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));n.material=a}else n.material=r(t.materials,this.material);if(this.children.length>0){n.children=[];for(let a=0;a<this.children.length;a++)n.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];n.animations.push(r(t.animations,l))}}if(e){const a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),d=o(t.skeletons),m=o(t.animations),v=o(t.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),m.length>0&&(i.animations=m),v.length>0&&(i.nodes=v)}return i.object=n,i;function o(a){const l=[];for(const c in a){const h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const n=t.children[i];this.add(n.clone())}return this}}ze.DEFAULT_UP=new I(0,1,0);ze.DEFAULT_MATRIX_AUTO_UPDATE=!0;ze.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Vi=new I,cn=new I,Po=new I,hn=new I,Rs=new I,Ds=new I,wh=new I,Ro=new I,Do=new I,Lo=new I,Io=new te,Oo=new te,Uo=new te;class qi{constructor(t=new I,e=new I,i=new I){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),Vi.subVectors(t,e),n.cross(Vi);const r=n.lengthSq();return r>0?n.multiplyScalar(1/Math.sqrt(r)):n.set(0,0,0)}static getBarycoord(t,e,i,n,r){Vi.subVectors(n,e),cn.subVectors(i,e),Po.subVectors(t,e);const o=Vi.dot(Vi),a=Vi.dot(cn),l=Vi.dot(Po),c=cn.dot(cn),h=cn.dot(Po),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;const d=1/u,m=(c*l-a*h)*d,v=(o*h-a*l)*d;return r.set(1-m-v,v,m)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,hn)===null?!1:hn.x>=0&&hn.y>=0&&hn.x+hn.y<=1}static getInterpolation(t,e,i,n,r,o,a,l){return this.getBarycoord(t,e,i,n,hn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,hn.x),l.addScaledVector(o,hn.y),l.addScaledVector(a,hn.z),l)}static getInterpolatedAttribute(t,e,i,n,r,o){return Io.setScalar(0),Oo.setScalar(0),Uo.setScalar(0),Io.fromBufferAttribute(t,e),Oo.fromBufferAttribute(t,i),Uo.fromBufferAttribute(t,n),o.setScalar(0),o.addScaledVector(Io,r.x),o.addScaledVector(Oo,r.y),o.addScaledVector(Uo,r.z),o}static isFrontFacing(t,e,i,n){return Vi.subVectors(i,e),cn.subVectors(t,e),Vi.cross(cn).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Vi.subVectors(this.c,this.b),cn.subVectors(this.a,this.b),Vi.cross(cn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return qi.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return qi.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,r){return qi.getInterpolation(t,this.a,this.b,this.c,e,i,n,r)}containsPoint(t){return qi.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return qi.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,n=this.b,r=this.c;let o,a;Rs.subVectors(n,i),Ds.subVectors(r,i),Ro.subVectors(t,i);const l=Rs.dot(Ro),c=Ds.dot(Ro);if(l<=0&&c<=0)return e.copy(i);Do.subVectors(t,n);const h=Rs.dot(Do),u=Ds.dot(Do);if(h>=0&&u<=h)return e.copy(n);const d=l*u-h*c;if(d<=0&&l>=0&&h<=0)return o=l/(l-h),e.copy(i).addScaledVector(Rs,o);Lo.subVectors(t,r);const m=Rs.dot(Lo),v=Ds.dot(Lo);if(v>=0&&m<=v)return e.copy(r);const g=m*c-l*v;if(g<=0&&c>=0&&v<=0)return a=c/(c-v),e.copy(i).addScaledVector(Ds,a);const f=h*v-m*u;if(f<=0&&u-h>=0&&m-v>=0)return wh.subVectors(r,n),a=(u-h)/(u-h+(m-v)),e.copy(n).addScaledVector(wh,a);const p=1/(f+g+d);return o=g*p,a=d*p,e.copy(i).addScaledVector(Rs,o).addScaledVector(Ds,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const sd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Pn={h:0,s:0,l:0},ha={h:0,s:0,l:0};function Fo(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class ft{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Oi){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ie.toWorkingColorSpace(this,e),this}setRGB(t,e,i,n=ie.workingColorSpace){return this.r=t,this.g=e,this.b=i,ie.toWorkingColorSpace(this,n),this}setHSL(t,e,i,n=ie.workingColorSpace){if(t=Mc(t,1),e=qt(e,0,1),i=qt(i,0,1),e===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=Fo(o,r,t+1/3),this.g=Fo(o,r,t),this.b=Fo(o,r,t-1/3)}return ie.toWorkingColorSpace(this,n),this}setStyle(t,e=Oi){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=n[1],a=n[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=n[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Oi){const i=sd[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Mn(t.r),this.g=Mn(t.g),this.b=Mn(t.b),this}copyLinearToSRGB(t){return this.r=$s(t.r),this.g=$s(t.g),this.b=$s(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Oi){return ie.fromWorkingColorSpace(Xe.copy(this),t),Math.round(qt(Xe.r*255,0,255))*65536+Math.round(qt(Xe.g*255,0,255))*256+Math.round(qt(Xe.b*255,0,255))}getHexString(t=Oi){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ie.workingColorSpace){ie.fromWorkingColorSpace(Xe.copy(this),e);const i=Xe.r,n=Xe.g,r=Xe.b,o=Math.max(i,n,r),a=Math.min(i,n,r);let l,c;const h=(a+o)/2;if(a===o)l=0,c=0;else{const u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case i:l=(n-r)/u+(n<r?6:0);break;case n:l=(r-i)/u+2;break;case r:l=(i-n)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ie.workingColorSpace){return ie.fromWorkingColorSpace(Xe.copy(this),e),t.r=Xe.r,t.g=Xe.g,t.b=Xe.b,t}getStyle(t=Oi){ie.fromWorkingColorSpace(Xe.copy(this),t);const e=Xe.r,i=Xe.g,n=Xe.b;return t!==Oi?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(Pn),this.setHSL(Pn.h+t,Pn.s+e,Pn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Pn),t.getHSL(ha);const i=Ir(Pn.h,ha.h,e),n=Ir(Pn.s,ha.s,e),r=Ir(Pn.l,ha.l,e);return this.setHSL(i,n,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,n=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*n,this.g=r[1]*e+r[4]*i+r[7]*n,this.b=r[2]*e+r[5]*i+r[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Xe=new ft;ft.NAMES=sd;let um=0;class gr extends xs{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:um++}),this.uuid=mr(),this.name="",this.type="Material",this.blending=Ys,this.side=nn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=cl,this.blendDst=hl,this.blendEquation=os,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ft(0,0,0),this.blendAlpha=0,this.depthFunc=er,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ch,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=bs,this.stencilZFail=bs,this.stencilZPass=bs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const n=this[e];if(n===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Ys&&(i.blending=this.blending),this.side!==nn&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==cl&&(i.blendSrc=this.blendSrc),this.blendDst!==hl&&(i.blendDst=this.blendDst),this.blendEquation!==os&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==er&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ch&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==bs&&(i.stencilFail=this.stencilFail),this.stencilZFail!==bs&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==bs&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(r){const o=[];for(const a in r){const l=r[a];delete l.metadata,o.push(l)}return o}if(e){const r=n(t.textures),o=n(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const n=e.length;i=new Array(n);for(let r=0;r!==n;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Yi extends gr{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ft(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ti,this.combine=Hu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Pe=new I,ua=new mt;let dm=0;class Ct{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:dm++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=hh,this.updateRanges=[],this.gpuType=_n,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,r=this.itemSize;n<r;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)ua.fromBufferAttribute(this,e),ua.applyMatrix3(t),this.setXY(e,ua.x,ua.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Pe.fromBufferAttribute(this,e),Pe.applyMatrix3(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Pe.fromBufferAttribute(this,e),Pe.applyMatrix4(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Pe.fromBufferAttribute(this,e),Pe.applyNormalMatrix(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Pe.fromBufferAttribute(this,e),Pe.transformDirection(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=zs(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=ti(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=zs(e,this.array)),e}setX(t,e){return this.normalized&&(e=ti(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=zs(e,this.array)),e}setY(t,e){return this.normalized&&(e=ti(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=zs(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ti(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=zs(e,this.array)),e}setW(t,e){return this.normalized&&(e=ti(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=ti(e,this.array),i=ti(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=ti(e,this.array),i=ti(i,this.array),n=ti(n,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t*=this.itemSize,this.normalized&&(e=ti(e,this.array),i=ti(i,this.array),n=ti(n,this.array),r=ti(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==hh&&(t.usage=this.usage),t}}class rd extends Ct{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class ad extends Ct{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class kt extends Ct{constructor(t,e,i){super(new Float32Array(t),e,i)}}let fm=0;const Li=new le,No=new ze,Ls=new I,_i=new Kr,br=new Kr,Fe=new I;class ne extends xs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:fm++}),this.uuid=mr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(id(t)?ad:rd)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Gt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}const n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Li.makeRotationFromQuaternion(t),this.applyMatrix4(Li),this}rotateX(t){return Li.makeRotationX(t),this.applyMatrix4(Li),this}rotateY(t){return Li.makeRotationY(t),this.applyMatrix4(Li),this}rotateZ(t){return Li.makeRotationZ(t),this.applyMatrix4(Li),this}translate(t,e,i){return Li.makeTranslation(t,e,i),this.applyMatrix4(Li),this}scale(t,e,i){return Li.makeScale(t,e,i),this.applyMatrix4(Li),this}lookAt(t){return No.lookAt(t),No.updateMatrix(),this.applyMatrix4(No.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ls).negate(),this.translate(Ls.x,Ls.y,Ls.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let n=0,r=t.length;n<r;n++){const o=t[n];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new kt(i,3))}else{const i=Math.min(t.length,e.count);for(let n=0;n<i;n++){const r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Kr);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){const r=e[i];_i.setFromBufferAttribute(r),this.morphTargetsRelative?(Fe.addVectors(this.boundingBox.min,_i.min),this.boundingBox.expandByPoint(Fe),Fe.addVectors(this.boundingBox.max,_i.max),this.boundingBox.expandByPoint(Fe)):(this.boundingBox.expandByPoint(_i.min),this.boundingBox.expandByPoint(_i.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new lo);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(t){const i=this.boundingSphere.center;if(_i.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];br.setFromBufferAttribute(a),this.morphTargetsRelative?(Fe.addVectors(_i.min,br.min),_i.expandByPoint(Fe),Fe.addVectors(_i.max,br.max),_i.expandByPoint(Fe)):(_i.expandByPoint(br.min),_i.expandByPoint(br.max))}_i.getCenter(i);let n=0;for(let r=0,o=t.count;r<o;r++)Fe.fromBufferAttribute(t,r),n=Math.max(n,i.distanceToSquared(Fe));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Fe.fromBufferAttribute(a,c),l&&(Ls.fromBufferAttribute(t,c),Fe.add(Ls)),n=Math.max(n,i.distanceToSquared(Fe))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,n=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ct(new Float32Array(4*i.count),4));const o=this.getAttribute("tangent"),a=[],l=[];for(let P=0;P<i.count;P++)a[P]=new I,l[P]=new I;const c=new I,h=new I,u=new I,d=new mt,m=new mt,v=new mt,g=new I,f=new I;function p(P,M,b){c.fromBufferAttribute(i,P),h.fromBufferAttribute(i,M),u.fromBufferAttribute(i,b),d.fromBufferAttribute(r,P),m.fromBufferAttribute(r,M),v.fromBufferAttribute(r,b),h.sub(c),u.sub(c),m.sub(d),v.sub(d);const C=1/(m.x*v.y-v.x*m.y);isFinite(C)&&(g.copy(h).multiplyScalar(v.y).addScaledVector(u,-m.y).multiplyScalar(C),f.copy(u).multiplyScalar(m.x).addScaledVector(h,-v.x).multiplyScalar(C),a[P].add(g),a[M].add(g),a[b].add(g),l[P].add(f),l[M].add(f),l[b].add(f))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let P=0,M=y.length;P<M;++P){const b=y[P],C=b.start,L=b.count;for(let D=C,U=C+L;D<U;D+=3)p(t.getX(D+0),t.getX(D+1),t.getX(D+2))}const x=new I,_=new I,S=new I,E=new I;function w(P){S.fromBufferAttribute(n,P),E.copy(S);const M=a[P];x.copy(M),x.sub(S.multiplyScalar(S.dot(M))).normalize(),_.crossVectors(E,M);const C=_.dot(l[P])<0?-1:1;o.setXYZW(P,x.x,x.y,x.z,C)}for(let P=0,M=y.length;P<M;++P){const b=y[P],C=b.start,L=b.count;for(let D=C,U=C+L;D<U;D+=3)w(t.getX(D+0)),w(t.getX(D+1)),w(t.getX(D+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Ct(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,m=i.count;d<m;d++)i.setXYZ(d,0,0,0);const n=new I,r=new I,o=new I,a=new I,l=new I,c=new I,h=new I,u=new I;if(t)for(let d=0,m=t.count;d<m;d+=3){const v=t.getX(d+0),g=t.getX(d+1),f=t.getX(d+2);n.fromBufferAttribute(e,v),r.fromBufferAttribute(e,g),o.fromBufferAttribute(e,f),h.subVectors(o,r),u.subVectors(n,r),h.cross(u),a.fromBufferAttribute(i,v),l.fromBufferAttribute(i,g),c.fromBufferAttribute(i,f),a.add(h),l.add(h),c.add(h),i.setXYZ(v,a.x,a.y,a.z),i.setXYZ(g,l.x,l.y,l.z),i.setXYZ(f,c.x,c.y,c.z)}else for(let d=0,m=e.count;d<m;d+=3)n.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),h.subVectors(o,r),u.subVectors(n,r),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Fe.fromBufferAttribute(t,e),Fe.normalize(),t.setXYZ(e,Fe.x,Fe.y,Fe.z)}toNonIndexed(){function t(a,l){const c=a.array,h=a.itemSize,u=a.normalized,d=new c.constructor(l.length*h);let m=0,v=0;for(let g=0,f=l.length;g<f;g++){a.isInterleavedBufferAttribute?m=l[g]*a.data.stride+a.offset:m=l[g]*h;for(let p=0;p<h;p++)d[v++]=c[m++]}return new Ct(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new ne,i=this.index.array,n=this.attributes;for(const a in n){const l=n[a],c=t(l,i);e.setAttribute(a,c)}const r=this.morphAttributes;for(const a in r){const l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){const d=c[h],m=t(d,i);l.push(m)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,l=o.length;a<l;a++){const c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const l in i){const c=i[l];t.data.attributes[l]=c.toJSON(t.data)}const n={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){const m=c[u];h.push(m.toJSON(t.data))}h.length>0&&(n[l]=h,r=!0)}r&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone(e));const n=t.attributes;for(const c in n){const h=n[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let d=0,m=u.length;d<m;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let c=0,h=o.length;c<h;c++){const u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Th=new le,Zn=new co,da=new lo,Eh=new I,fa=new I,pa=new I,ma=new I,Bo=new I,ga=new I,Ah=new I,va=new I;class bt extends ze{constructor(t=new ne,e=new Yi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=n.length;r<o;r++){const a=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const i=this.geometry,n=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(n,t);const a=this.morphTargetInfluences;if(r&&a){ga.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=a[l],u=r[l];h!==0&&(Bo.fromBufferAttribute(u,t),o?ga.addScaledVector(Bo,h):ga.addScaledVector(Bo.sub(e),h))}e.add(ga)}return e}raycast(t,e){const i=this.geometry,n=this.material,r=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),da.copy(i.boundingSphere),da.applyMatrix4(r),Zn.copy(t.ray).recast(t.near),!(da.containsPoint(Zn.origin)===!1&&(Zn.intersectSphere(da,Eh)===null||Zn.origin.distanceToSquared(Eh)>(t.far-t.near)**2))&&(Th.copy(r).invert(),Zn.copy(t.ray).applyMatrix4(Th),!(i.boundingBox!==null&&Zn.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Zn)))}_computeIntersections(t,e,i){let n;const r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,m=r.drawRange;if(a!==null)if(Array.isArray(o))for(let v=0,g=d.length;v<g;v++){const f=d[v],p=o[f.materialIndex],y=Math.max(f.start,m.start),x=Math.min(a.count,Math.min(f.start+f.count,m.start+m.count));for(let _=y,S=x;_<S;_+=3){const E=a.getX(_),w=a.getX(_+1),P=a.getX(_+2);n=_a(this,p,t,i,c,h,u,E,w,P),n&&(n.faceIndex=Math.floor(_/3),n.face.materialIndex=f.materialIndex,e.push(n))}}else{const v=Math.max(0,m.start),g=Math.min(a.count,m.start+m.count);for(let f=v,p=g;f<p;f+=3){const y=a.getX(f),x=a.getX(f+1),_=a.getX(f+2);n=_a(this,o,t,i,c,h,u,y,x,_),n&&(n.faceIndex=Math.floor(f/3),e.push(n))}}else if(l!==void 0)if(Array.isArray(o))for(let v=0,g=d.length;v<g;v++){const f=d[v],p=o[f.materialIndex],y=Math.max(f.start,m.start),x=Math.min(l.count,Math.min(f.start+f.count,m.start+m.count));for(let _=y,S=x;_<S;_+=3){const E=_,w=_+1,P=_+2;n=_a(this,p,t,i,c,h,u,E,w,P),n&&(n.faceIndex=Math.floor(_/3),n.face.materialIndex=f.materialIndex,e.push(n))}}else{const v=Math.max(0,m.start),g=Math.min(l.count,m.start+m.count);for(let f=v,p=g;f<p;f+=3){const y=f,x=f+1,_=f+2;n=_a(this,o,t,i,c,h,u,y,x,_),n&&(n.faceIndex=Math.floor(f/3),e.push(n))}}}}function pm(s,t,e,i,n,r,o,a){let l;if(t.side===Ke?l=i.intersectTriangle(o,r,n,!0,a):l=i.intersectTriangle(n,r,o,t.side===nn,a),l===null)return null;va.copy(a),va.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(va);return c<e.near||c>e.far?null:{distance:c,point:va.clone(),object:s}}function _a(s,t,e,i,n,r,o,a,l,c){s.getVertexPosition(a,fa),s.getVertexPosition(l,pa),s.getVertexPosition(c,ma);const h=pm(s,t,e,i,fa,pa,ma,Ah);if(h){const u=new I;qi.getBarycoord(Ah,fa,pa,ma,u),n&&(h.uv=qi.getInterpolatedAttribute(n,a,l,c,u,new mt)),r&&(h.uv1=qi.getInterpolatedAttribute(r,a,l,c,u,new mt)),o&&(h.normal=qi.getInterpolatedAttribute(o,a,l,c,u,new I),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const d={a,b:l,c,normal:new I,materialIndex:0};qi.getNormal(fa,pa,ma,d.normal),h.face=d,h.barycoord=u}return h}class Xn extends ne{constructor(t=1,e=1,i=1,n=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:r,depthSegments:o};const a=this;n=Math.floor(n),r=Math.floor(r),o=Math.floor(o);const l=[],c=[],h=[],u=[];let d=0,m=0;v("z","y","x",-1,-1,i,e,t,o,r,0),v("z","y","x",1,-1,i,e,-t,o,r,1),v("x","z","y",1,1,t,i,e,n,o,2),v("x","z","y",1,-1,t,i,-e,n,o,3),v("x","y","z",1,-1,t,e,i,n,r,4),v("x","y","z",-1,-1,t,e,-i,n,r,5),this.setIndex(l),this.setAttribute("position",new kt(c,3)),this.setAttribute("normal",new kt(h,3)),this.setAttribute("uv",new kt(u,2));function v(g,f,p,y,x,_,S,E,w,P,M){const b=_/w,C=S/P,L=_/2,D=S/2,U=E/2,N=w+1,B=P+1;let G=0,F=0;const Z=new I;for(let J=0;J<B;J++){const et=J*C-D;for(let vt=0;vt<N;vt++){const Lt=vt*b-L;Z[g]=Lt*y,Z[f]=et*x,Z[p]=U,c.push(Z.x,Z.y,Z.z),Z[g]=0,Z[f]=0,Z[p]=E>0?1:-1,h.push(Z.x,Z.y,Z.z),u.push(vt/w),u.push(1-J/P),G+=1}}for(let J=0;J<P;J++)for(let et=0;et<w;et++){const vt=d+et+N*J,Lt=d+et+N*(J+1),q=d+(et+1)+N*(J+1),tt=d+(et+1)+N*J;l.push(vt,Lt,tt),l.push(Lt,q,tt),F+=6}a.addGroup(m,F,M),m+=F,d+=G}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Xn(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function or(s){const t={};for(const e in s){t[e]={};for(const i in s[e]){const n=s[e][i];n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)?n.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone():Array.isArray(n)?t[e][i]=n.slice():t[e][i]=n}}return t}function ei(s){const t={};for(let e=0;e<s.length;e++){const i=or(s[e]);for(const n in i)t[n]=i[n]}return t}function mm(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function od(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ie.workingColorSpace}const Ka={clone:or,merge:ei};var gm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,vm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Dt extends gr{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=gm,this.fragmentShader=vm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=or(t.uniforms),this.uniformsGroups=mm(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const n in this.uniforms){const o=this.uniforms[n].value;o&&o.isTexture?e.uniforms[n]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[n]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[n]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[n]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[n]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[n]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[n]={type:"m4",value:o.toArray()}:e.uniforms[n]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}}class ld extends ze{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new le,this.projectionMatrix=new le,this.projectionMatrixInverse=new le,this.coordinateSystem=xn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Rn=new I,Ch=new mt,Ph=new mt;class yi extends ld{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=kr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Lr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return kr*2*Math.atan(Math.tan(Lr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Rn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Rn.x,Rn.y).multiplyScalar(-t/Rn.z),Rn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Rn.x,Rn.y).multiplyScalar(-t/Rn.z)}getViewSize(t,e){return this.getViewBounds(t,Ch,Ph),e.subVectors(Ph,Ch)}setViewOffset(t,e,i,n,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Lr*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,r=-.5*n;const o=this.view;if(this.view!==null&&this.view.enabled){const l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*n/l,e-=o.offsetY*i/c,n*=o.width/l,i*=o.height/c}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+n,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Is=-90,Os=1;class _m extends ze{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const n=new yi(Is,Os,t,e);n.layers=this.layers,this.add(n);const r=new yi(Is,Os,t,e);r.layers=this.layers,this.add(r);const o=new yi(Is,Os,t,e);o.layers=this.layers,this.add(o);const a=new yi(Is,Os,t,e);a.layers=this.layers,this.add(a);const l=new yi(Is,Os,t,e);l.layers=this.layers,this.add(l);const c=new yi(Is,Os,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,n,r,o,a,l]=e;for(const c of e)this.remove(c);if(t===xn)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===ja)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),m=t.getActiveMipmapLevel(),v=t.xr.enabled;t.xr.enabled=!1;const g=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,n),t.render(e,r),t.setRenderTarget(i,1,n),t.render(e,o),t.setRenderTarget(i,2,n),t.render(e,a),t.setRenderTarget(i,3,n),t.render(e,l),t.setRenderTarget(i,4,n),t.render(e,c),i.texture.generateMipmaps=g,t.setRenderTarget(i,5,n),t.render(e,h),t.setRenderTarget(u,d,m),t.xr.enabled=v,i.texture.needsPMREMUpdate=!0}}class cd extends ni{constructor(t,e,i,n,r,o,a,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:ir,super(t,e,i,n,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class xm extends Bi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new cd(n,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:bi}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},n=new Xn(5,5,5),r=new Dt({name:"CubemapFromEquirect",uniforms:or(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Ke,blending:yn});r.uniforms.tEquirect.value=e;const o=new bt(n,r),a=e.minFilter;return e.minFilter===hs&&(e.minFilter=bi),new _m(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,i,n){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,n);t.setRenderTarget(r)}}class ae extends ze{constructor(){super(),this.isGroup=!0,this.type="Group"}}const ym={type:"move"};class zo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ae,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ae,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ae,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,r=null,o=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(const g of t.hand.values()){const f=e.getJointPose(g,i),p=this._getHandJoint(c,g);f!==null&&(p.matrix.fromArray(f.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=f.radius),p.visible=f!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),m=.02,v=.005;c.inputState.pinching&&d>m+v?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=m-v&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&r!==null&&(n=r),n!==null&&(a.matrix.fromArray(n.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,n.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(n.linearVelocity)):a.hasLinearVelocity=!1,n.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(n.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(ym)))}return a!==null&&(a.visible=n!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new ae;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}class wc{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new ft(t),this.density=e}clone(){return new wc(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class hd extends ze{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ti,this.environmentIntensity=1,this.environmentRotation=new Ti,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class ho extends ni{constructor(t=null,e=1,i=1,n,r,o,a,l,c=Ze,h=Ze,u,d){super(null,o,a,l,c,h,n,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const ko=new I,Mm=new I,bm=new Gt;class Dn{constructor(t=new I(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const n=ko.subVectors(i,e).cross(Mm.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const i=t.delta(ko),n=this.normal.dot(i);if(n===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/n;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||bm.getNormalMatrix(t),n=this.coplanarPoint(ko).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Jn=new lo,xa=new I;class Tc{constructor(t=new Dn,e=new Dn,i=new Dn,n=new Dn,r=new Dn,o=new Dn){this.planes=[t,e,i,n,r,o]}set(t,e,i,n,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(n),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=xn){const i=this.planes,n=t.elements,r=n[0],o=n[1],a=n[2],l=n[3],c=n[4],h=n[5],u=n[6],d=n[7],m=n[8],v=n[9],g=n[10],f=n[11],p=n[12],y=n[13],x=n[14],_=n[15];if(i[0].setComponents(l-r,d-c,f-m,_-p).normalize(),i[1].setComponents(l+r,d+c,f+m,_+p).normalize(),i[2].setComponents(l+o,d+h,f+v,_+y).normalize(),i[3].setComponents(l-o,d-h,f-v,_-y).normalize(),i[4].setComponents(l-a,d-u,f-g,_-x).normalize(),e===xn)i[5].setComponents(l+a,d+u,f+g,_+x).normalize();else if(e===ja)i[5].setComponents(a,u,g,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Jn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Jn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Jn)}intersectsSprite(t){return Jn.center.set(0,0,0),Jn.radius=.7071067811865476,Jn.applyMatrix4(t.matrixWorld),this.intersectsSphere(Jn)}intersectsSphere(t){const e=this.planes,i=t.center,n=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const n=e[i];if(xa.x=n.normal.x>0?t.max.x:t.min.x,xa.y=n.normal.y>0?t.max.y:t.min.y,xa.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(xa)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Sm extends gr{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ft(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const Rh=new le,Yl=new co,ya=new lo,Ma=new I;class Ai extends ze{constructor(t=new ne,e=new Sm){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const i=this.geometry,n=this.matrixWorld,r=t.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ya.copy(i.boundingSphere),ya.applyMatrix4(n),ya.radius+=r,t.ray.intersectsSphere(ya)===!1)return;Rh.copy(n).invert(),Yl.copy(t.ray).applyMatrix4(Rh);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=i.index,u=i.attributes.position;if(c!==null){const d=Math.max(0,o.start),m=Math.min(c.count,o.start+o.count);for(let v=d,g=m;v<g;v++){const f=c.getX(v);Ma.fromBufferAttribute(u,f),Dh(Ma,f,l,n,t,e,this)}}else{const d=Math.max(0,o.start),m=Math.min(u.count,o.start+o.count);for(let v=d,g=m;v<g;v++)Ma.fromBufferAttribute(u,v),Dh(Ma,v,l,n,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=n.length;r<o;r++){const a=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function Dh(s,t,e,i,n,r,o){const a=Yl.distanceSqToPoint(s);if(a<e){const l=new I;Yl.closestPointToPoint(s,l),l.applyMatrix4(i);const c=n.ray.origin.distanceTo(l);if(c<n.near||c>n.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}class ud extends ni{constructor(t,e,i,n,r,o,a,l,c,h=js){if(h!==js&&h!==rr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&h===js&&(i=vs),i===void 0&&h===rr&&(i=sr),super(null,n,r,o,a,l,h,i,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:Ze,this.minFilter=l!==void 0?l:Ze,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new bc(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}class Ec extends ne{constructor(t=1,e=32,i=0,n=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:n},e=Math.max(3,e);const r=[],o=[],a=[],l=[],c=new I,h=new mt;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){const m=i+u/e*n;c.x=t*Math.cos(m),c.y=t*Math.sin(m),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[d]/t+1)/2,h.y=(o[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new kt(o,3)),this.setAttribute("normal",new kt(a,3)),this.setAttribute("uv",new kt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ec(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Ac extends ne{constructor(t=1,e=1,i=1,n=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:n,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};const c=this;n=Math.floor(n),r=Math.floor(r);const h=[],u=[],d=[],m=[];let v=0;const g=[],f=i/2;let p=0;y(),o===!1&&(t>0&&x(!0),e>0&&x(!1)),this.setIndex(h),this.setAttribute("position",new kt(u,3)),this.setAttribute("normal",new kt(d,3)),this.setAttribute("uv",new kt(m,2));function y(){const _=new I,S=new I;let E=0;const w=(e-t)/i;for(let P=0;P<=r;P++){const M=[],b=P/r,C=b*(e-t)+t;for(let L=0;L<=n;L++){const D=L/n,U=D*l+a,N=Math.sin(U),B=Math.cos(U);S.x=C*N,S.y=-b*i+f,S.z=C*B,u.push(S.x,S.y,S.z),_.set(N,w,B).normalize(),d.push(_.x,_.y,_.z),m.push(D,1-b),M.push(v++)}g.push(M)}for(let P=0;P<n;P++)for(let M=0;M<r;M++){const b=g[M][P],C=g[M+1][P],L=g[M+1][P+1],D=g[M][P+1];(t>0||M!==0)&&(h.push(b,C,D),E+=3),(e>0||M!==r-1)&&(h.push(C,L,D),E+=3)}c.addGroup(p,E,0),p+=E}function x(_){const S=v,E=new mt,w=new I;let P=0;const M=_===!0?t:e,b=_===!0?1:-1;for(let L=1;L<=n;L++)u.push(0,f*b,0),d.push(0,b,0),m.push(.5,.5),v++;const C=v;for(let L=0;L<=n;L++){const U=L/n*l+a,N=Math.cos(U),B=Math.sin(U);w.x=M*B,w.y=f*b,w.z=M*N,u.push(w.x,w.y,w.z),d.push(0,b,0),E.x=N*.5+.5,E.y=B*.5*b+.5,m.push(E.x,E.y),v++}for(let L=0;L<n;L++){const D=S+L,U=C+L;_===!0?h.push(U,U+1,D):h.push(U+1,U,D),P+=3}c.addGroup(p,P,_===!0?1:2),p+=P}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ac(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class je extends ne{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};const r=t/2,o=e/2,a=Math.floor(i),l=Math.floor(n),c=a+1,h=l+1,u=t/a,d=e/l,m=[],v=[],g=[],f=[];for(let p=0;p<h;p++){const y=p*d-o;for(let x=0;x<c;x++){const _=x*u-r;v.push(_,-y,0),g.push(0,0,1),f.push(x/a),f.push(1-p/l)}}for(let p=0;p<l;p++)for(let y=0;y<a;y++){const x=y+c*p,_=y+c*(p+1),S=y+1+c*(p+1),E=y+1+c*p;m.push(x,_,E),m.push(_,S,E)}this.setIndex(m),this.setAttribute("position",new kt(v,3)),this.setAttribute("normal",new kt(g,3)),this.setAttribute("uv",new kt(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new je(t.width,t.height,t.widthSegments,t.heightSegments)}}class zn extends ne{constructor(t=1,e=32,i=16,n=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const l=Math.min(o+a,Math.PI);let c=0;const h=[],u=new I,d=new I,m=[],v=[],g=[],f=[];for(let p=0;p<=i;p++){const y=[],x=p/i;let _=0;p===0&&o===0?_=.5/e:p===i&&l===Math.PI&&(_=-.5/e);for(let S=0;S<=e;S++){const E=S/e;u.x=-t*Math.cos(n+E*r)*Math.sin(o+x*a),u.y=t*Math.cos(o+x*a),u.z=t*Math.sin(n+E*r)*Math.sin(o+x*a),v.push(u.x,u.y,u.z),d.copy(u).normalize(),g.push(d.x,d.y,d.z),f.push(E+_,1-x),y.push(c++)}h.push(y)}for(let p=0;p<i;p++)for(let y=0;y<e;y++){const x=h[p][y+1],_=h[p][y],S=h[p+1][y],E=h[p+1][y+1];(p!==0||o>0)&&m.push(x,_,E),(p!==i-1||l<Math.PI)&&m.push(_,S,E)}this.setIndex(m),this.setAttribute("position",new kt(v,3)),this.setAttribute("normal",new kt(g,3)),this.setAttribute("uv",new kt(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new zn(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class dd extends gr{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new ft(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ft(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=td,this.normalScale=new mt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ti,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Lh extends dd{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new mt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return qt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new ft(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new ft(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new ft(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}}class wm extends gr{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=bp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Tm extends gr{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}class Cc extends ze{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new ft(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}const Go=new le,Ih=new I,Oh=new I;class fd{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new mt(512,512),this.map=null,this.mapPass=null,this.matrix=new le,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Tc,this._frameExtents=new mt(1,1),this._viewportCount=1,this._viewports=[new te(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,i=this.matrix;Ih.setFromMatrixPosition(t.matrixWorld),e.position.copy(Ih),Oh.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Oh),e.updateMatrixWorld(),Go.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Go),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(Go)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const Uh=new le,Sr=new I,Ho=new I;class Em extends fd{constructor(){super(new yi(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new mt(4,2),this._viewportCount=6,this._viewports=[new te(2,1,1,1),new te(0,1,1,1),new te(3,1,1,1),new te(1,1,1,1),new te(3,0,1,1),new te(1,0,1,1)],this._cubeDirections=[new I(1,0,0),new I(-1,0,0),new I(0,0,1),new I(0,0,-1),new I(0,1,0),new I(0,-1,0)],this._cubeUps=[new I(0,1,0),new I(0,1,0),new I(0,1,0),new I(0,1,0),new I(0,0,1),new I(0,0,-1)]}updateMatrices(t,e=0){const i=this.camera,n=this.matrix,r=t.distance||i.far;r!==i.far&&(i.far=r,i.updateProjectionMatrix()),Sr.setFromMatrixPosition(t.matrixWorld),i.position.copy(Sr),Ho.copy(i.position),Ho.add(this._cubeDirections[e]),i.up.copy(this._cubeUps[e]),i.lookAt(Ho),i.updateMatrixWorld(),n.makeTranslation(-Sr.x,-Sr.y,-Sr.z),Uh.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Uh)}}class pd extends Cc{constructor(t,e,i=0,n=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=n,this.shadow=new Em}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class Pc extends ld{constructor(t=-1,e=1,i=1,n=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2;let r=i-t,o=i+t,a=n+e,l=n-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class Am extends fd{constructor(){super(new Pc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Ar extends Cc{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ze.DEFAULT_UP),this.updateMatrix(),this.target=new ze,this.shadow=new Am}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class Cm extends Cc{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}}class Pm extends yi{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t,this.index=0}}class md{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Fh(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const e=Fh();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}}function Fh(){return performance.now()}const Nh=new le;class Rm{constructor(t,e,i=0,n=1/0){this.ray=new co(t,e),this.near=i,this.far=n,this.camera=null,this.layers=new Sc,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Nh.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Nh),this}intersectObject(t,e=!0,i=[]){return jl(t,this,i,e),i.sort(Bh),i}intersectObjects(t,e=!0,i=[]){for(let n=0,r=t.length;n<r;n++)jl(t[n],this,i,e);return i.sort(Bh),i}}function Bh(s,t){return s.distance-t.distance}function jl(s,t,e,i){let n=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(n=!1),n===!0&&i===!0){const r=s.children;for(let o=0,a=r.length;o<a;o++)jl(r[o],t,e,!0)}}class zh{constructor(t=1,e=0,i=0){this.radius=t,this.phi=e,this.theta=i}set(t,e,i){return this.radius=t,this.phi=e,this.theta=i,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=qt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,i){return this.radius=Math.sqrt(t*t+e*e+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,i),this.phi=Math.acos(qt(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}class Dm extends xs{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}}function kh(s,t,e,i){const n=Lm(i);switch(e){case ju:return s*t;case Ku:return s*t;case Zu:return s*t*2;case vc:return s*t/n.components*n.byteLength;case _c:return s*t/n.components*n.byteLength;case Ju:return s*t*2/n.components*n.byteLength;case xc:return s*t*2/n.components*n.byteLength;case $u:return s*t*3/n.components*n.byteLength;case Ui:return s*t*4/n.components*n.byteLength;case yc:return s*t*4/n.components*n.byteLength;case Oa:case Ua:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Fa:case Na:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case bl:case wl:return Math.max(s,16)*Math.max(t,8)/4;case Ml:case Sl:return Math.max(s,8)*Math.max(t,8)/2;case Tl:case El:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Al:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Cl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Pl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case Rl:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Dl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Ll:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Il:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Ol:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Ul:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case Fl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Nl:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Bl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case zl:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case kl:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Gl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Ba:case Hl:case Vl:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Qu:case Wl:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Xl:case ql:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Lm(s){switch(s){case bn:case Xu:return{byteLength:1,components:1};case zr:case qu:case en:return{byteLength:2,components:1};case mc:case gc:return{byteLength:2,components:4};case vs:case pc:case _n:return{byteLength:4,components:1};case Yu:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:fc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=fc);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function gd(){let s=null,t=!1,e=null,i=null;function n(r,o){e(r,o),i=s.requestAnimationFrame(n)}return{start:function(){t!==!0&&e!==null&&(i=s.requestAnimationFrame(n),t=!0)},stop:function(){s.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Im(s){const t=new WeakMap;function e(a,l){const c=a.array,h=a.usage,u=c.byteLength,d=s.createBuffer();s.bindBuffer(l,d),s.bufferData(l,c,h),a.onUploadCallback();let m;if(c instanceof Float32Array)m=s.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?m=s.HALF_FLOAT:m=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)m=s.SHORT;else if(c instanceof Uint32Array)m=s.UNSIGNED_INT;else if(c instanceof Int32Array)m=s.INT;else if(c instanceof Int8Array)m=s.BYTE;else if(c instanceof Uint8Array)m=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)m=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:m,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function i(a,l,c){const h=l.array,u=l.updateRanges;if(s.bindBuffer(c,a),u.length===0)s.bufferSubData(c,0,h);else{u.sort((m,v)=>m.start-v.start);let d=0;for(let m=1;m<u.length;m++){const v=u[d],g=u[m];g.start<=v.start+v.count+1?v.count=Math.max(v.count,g.start+g.count-v.start):(++d,u[d]=g)}u.length=d+1;for(let m=0,v=u.length;m<v;m++){const g=u[m];s.bufferSubData(c,g.start*h.BYTES_PER_ELEMENT,h,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function n(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=t.get(a);l&&(s.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:n,remove:r,update:o}}var Om=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Um=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Fm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Nm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Bm=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,zm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,km=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Gm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Hm=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Vm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Wm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Xm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,qm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Ym=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,jm=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,$m=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Km=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Zm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Jm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Qm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,t0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,e0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,i0=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,n0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,s0=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,r0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,a0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,o0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,l0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,c0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,h0="gl_FragColor = linearToOutputTexel( gl_FragColor );",u0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,d0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,f0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,p0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,m0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,g0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,v0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,_0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,x0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,y0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,M0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,b0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,S0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,w0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,T0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,E0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,A0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,C0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,P0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,R0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,D0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,L0=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,I0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,O0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,U0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,F0=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,N0=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,B0=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,z0=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,k0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,G0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,H0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,V0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,W0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,X0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,q0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Y0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,j0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,$0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,K0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Z0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,J0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Q0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,tg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,eg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,ig=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,ng=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,sg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,rg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ag=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,og=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,lg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,cg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,hg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,ug=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,fg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,pg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,mg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,gg=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,vg=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,_g=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,xg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,yg=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Mg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,bg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Sg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,wg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Tg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Eg=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Ag=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Cg=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Pg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Rg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Dg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Lg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Ig=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Og=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ug=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Fg=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ng=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Bg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,kg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Gg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Hg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Vg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Wg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Xg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,qg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Yg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,jg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$g=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Kg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Jg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,tv=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,ev=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,iv=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,nv=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,sv=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,rv=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,av=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ov=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,lv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,cv=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,hv=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,uv=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,dv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Xt={alphahash_fragment:Om,alphahash_pars_fragment:Um,alphamap_fragment:Fm,alphamap_pars_fragment:Nm,alphatest_fragment:Bm,alphatest_pars_fragment:zm,aomap_fragment:km,aomap_pars_fragment:Gm,batching_pars_vertex:Hm,batching_vertex:Vm,begin_vertex:Wm,beginnormal_vertex:Xm,bsdfs:qm,iridescence_fragment:Ym,bumpmap_pars_fragment:jm,clipping_planes_fragment:$m,clipping_planes_pars_fragment:Km,clipping_planes_pars_vertex:Zm,clipping_planes_vertex:Jm,color_fragment:Qm,color_pars_fragment:t0,color_pars_vertex:e0,color_vertex:i0,common:n0,cube_uv_reflection_fragment:s0,defaultnormal_vertex:r0,displacementmap_pars_vertex:a0,displacementmap_vertex:o0,emissivemap_fragment:l0,emissivemap_pars_fragment:c0,colorspace_fragment:h0,colorspace_pars_fragment:u0,envmap_fragment:d0,envmap_common_pars_fragment:f0,envmap_pars_fragment:p0,envmap_pars_vertex:m0,envmap_physical_pars_fragment:E0,envmap_vertex:g0,fog_vertex:v0,fog_pars_vertex:_0,fog_fragment:x0,fog_pars_fragment:y0,gradientmap_pars_fragment:M0,lightmap_pars_fragment:b0,lights_lambert_fragment:S0,lights_lambert_pars_fragment:w0,lights_pars_begin:T0,lights_toon_fragment:A0,lights_toon_pars_fragment:C0,lights_phong_fragment:P0,lights_phong_pars_fragment:R0,lights_physical_fragment:D0,lights_physical_pars_fragment:L0,lights_fragment_begin:I0,lights_fragment_maps:O0,lights_fragment_end:U0,logdepthbuf_fragment:F0,logdepthbuf_pars_fragment:N0,logdepthbuf_pars_vertex:B0,logdepthbuf_vertex:z0,map_fragment:k0,map_pars_fragment:G0,map_particle_fragment:H0,map_particle_pars_fragment:V0,metalnessmap_fragment:W0,metalnessmap_pars_fragment:X0,morphinstance_vertex:q0,morphcolor_vertex:Y0,morphnormal_vertex:j0,morphtarget_pars_vertex:$0,morphtarget_vertex:K0,normal_fragment_begin:Z0,normal_fragment_maps:J0,normal_pars_fragment:Q0,normal_pars_vertex:tg,normal_vertex:eg,normalmap_pars_fragment:ig,clearcoat_normal_fragment_begin:ng,clearcoat_normal_fragment_maps:sg,clearcoat_pars_fragment:rg,iridescence_pars_fragment:ag,opaque_fragment:og,packing:lg,premultiplied_alpha_fragment:cg,project_vertex:hg,dithering_fragment:ug,dithering_pars_fragment:dg,roughnessmap_fragment:fg,roughnessmap_pars_fragment:pg,shadowmap_pars_fragment:mg,shadowmap_pars_vertex:gg,shadowmap_vertex:vg,shadowmask_pars_fragment:_g,skinbase_vertex:xg,skinning_pars_vertex:yg,skinning_vertex:Mg,skinnormal_vertex:bg,specularmap_fragment:Sg,specularmap_pars_fragment:wg,tonemapping_fragment:Tg,tonemapping_pars_fragment:Eg,transmission_fragment:Ag,transmission_pars_fragment:Cg,uv_pars_fragment:Pg,uv_pars_vertex:Rg,uv_vertex:Dg,worldpos_vertex:Lg,background_vert:Ig,background_frag:Og,backgroundCube_vert:Ug,backgroundCube_frag:Fg,cube_vert:Ng,cube_frag:Bg,depth_vert:zg,depth_frag:kg,distanceRGBA_vert:Gg,distanceRGBA_frag:Hg,equirect_vert:Vg,equirect_frag:Wg,linedashed_vert:Xg,linedashed_frag:qg,meshbasic_vert:Yg,meshbasic_frag:jg,meshlambert_vert:$g,meshlambert_frag:Kg,meshmatcap_vert:Zg,meshmatcap_frag:Jg,meshnormal_vert:Qg,meshnormal_frag:tv,meshphong_vert:ev,meshphong_frag:iv,meshphysical_vert:nv,meshphysical_frag:sv,meshtoon_vert:rv,meshtoon_frag:av,points_vert:ov,points_frag:lv,shadow_vert:cv,shadow_frag:hv,sprite_vert:uv,sprite_frag:dv},ot={common:{diffuse:{value:new ft(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Gt}},envmap:{envMap:{value:null},envMapRotation:{value:new Gt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Gt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Gt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Gt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Gt},normalScale:{value:new mt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Gt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Gt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Gt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Gt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ft(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ft(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0},uvTransform:{value:new Gt}},sprite:{diffuse:{value:new ft(16777215)},opacity:{value:1},center:{value:new mt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}}},Zi={basic:{uniforms:ei([ot.common,ot.specularmap,ot.envmap,ot.aomap,ot.lightmap,ot.fog]),vertexShader:Xt.meshbasic_vert,fragmentShader:Xt.meshbasic_frag},lambert:{uniforms:ei([ot.common,ot.specularmap,ot.envmap,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.fog,ot.lights,{emissive:{value:new ft(0)}}]),vertexShader:Xt.meshlambert_vert,fragmentShader:Xt.meshlambert_frag},phong:{uniforms:ei([ot.common,ot.specularmap,ot.envmap,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.fog,ot.lights,{emissive:{value:new ft(0)},specular:{value:new ft(1118481)},shininess:{value:30}}]),vertexShader:Xt.meshphong_vert,fragmentShader:Xt.meshphong_frag},standard:{uniforms:ei([ot.common,ot.envmap,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.roughnessmap,ot.metalnessmap,ot.fog,ot.lights,{emissive:{value:new ft(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xt.meshphysical_vert,fragmentShader:Xt.meshphysical_frag},toon:{uniforms:ei([ot.common,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.gradientmap,ot.fog,ot.lights,{emissive:{value:new ft(0)}}]),vertexShader:Xt.meshtoon_vert,fragmentShader:Xt.meshtoon_frag},matcap:{uniforms:ei([ot.common,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.fog,{matcap:{value:null}}]),vertexShader:Xt.meshmatcap_vert,fragmentShader:Xt.meshmatcap_frag},points:{uniforms:ei([ot.points,ot.fog]),vertexShader:Xt.points_vert,fragmentShader:Xt.points_frag},dashed:{uniforms:ei([ot.common,ot.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xt.linedashed_vert,fragmentShader:Xt.linedashed_frag},depth:{uniforms:ei([ot.common,ot.displacementmap]),vertexShader:Xt.depth_vert,fragmentShader:Xt.depth_frag},normal:{uniforms:ei([ot.common,ot.bumpmap,ot.normalmap,ot.displacementmap,{opacity:{value:1}}]),vertexShader:Xt.meshnormal_vert,fragmentShader:Xt.meshnormal_frag},sprite:{uniforms:ei([ot.sprite,ot.fog]),vertexShader:Xt.sprite_vert,fragmentShader:Xt.sprite_frag},background:{uniforms:{uvTransform:{value:new Gt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xt.background_vert,fragmentShader:Xt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Gt}},vertexShader:Xt.backgroundCube_vert,fragmentShader:Xt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xt.cube_vert,fragmentShader:Xt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xt.equirect_vert,fragmentShader:Xt.equirect_frag},distanceRGBA:{uniforms:ei([ot.common,ot.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xt.distanceRGBA_vert,fragmentShader:Xt.distanceRGBA_frag},shadow:{uniforms:ei([ot.lights,ot.fog,{color:{value:new ft(0)},opacity:{value:1}}]),vertexShader:Xt.shadow_vert,fragmentShader:Xt.shadow_frag}};Zi.physical={uniforms:ei([Zi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Gt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Gt},clearcoatNormalScale:{value:new mt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Gt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Gt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Gt},sheen:{value:0},sheenColor:{value:new ft(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Gt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Gt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Gt},transmissionSamplerSize:{value:new mt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Gt},attenuationDistance:{value:0},attenuationColor:{value:new ft(0)},specularColor:{value:new ft(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Gt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Gt},anisotropyVector:{value:new mt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Gt}}]),vertexShader:Xt.meshphysical_vert,fragmentShader:Xt.meshphysical_frag};const ba={r:0,b:0,g:0},Qn=new Ti,fv=new le;function pv(s,t,e,i,n,r,o){const a=new ft(0);let l=r===!0?0:1,c,h,u=null,d=0,m=null;function v(x){let _=x.isScene===!0?x.background:null;return _&&_.isTexture&&(_=(x.backgroundBlurriness>0?e:t).get(_)),_}function g(x){let _=!1;const S=v(x);S===null?p(a,l):S&&S.isColor&&(p(S,1),_=!0);const E=s.xr.getEnvironmentBlendMode();E==="additive"?i.buffers.color.setClear(0,0,0,1,o):E==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(s.autoClear||_)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function f(x,_){const S=v(_);S&&(S.isCubeTexture||S.mapping===oo)?(h===void 0&&(h=new bt(new Xn(1,1,1),new Dt({name:"BackgroundCubeMaterial",uniforms:or(Zi.backgroundCube.uniforms),vertexShader:Zi.backgroundCube.vertexShader,fragmentShader:Zi.backgroundCube.fragmentShader,side:Ke,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(E,w,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(h)),Qn.copy(_.backgroundRotation),Qn.x*=-1,Qn.y*=-1,Qn.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(Qn.y*=-1,Qn.z*=-1),h.material.uniforms.envMap.value=S,h.material.uniforms.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(fv.makeRotationFromEuler(Qn)),h.material.toneMapped=ie.getTransfer(S.colorSpace)!==ce,(u!==S||d!==S.version||m!==s.toneMapping)&&(h.material.needsUpdate=!0,u=S,d=S.version,m=s.toneMapping),h.layers.enableAll(),x.unshift(h,h.geometry,h.material,0,0,null)):S&&S.isTexture&&(c===void 0&&(c=new bt(new je(2,2),new Dt({name:"BackgroundMaterial",uniforms:or(Zi.background.uniforms),vertexShader:Zi.background.vertexShader,fragmentShader:Zi.background.fragmentShader,side:nn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=S,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.toneMapped=ie.getTransfer(S.colorSpace)!==ce,S.matrixAutoUpdate===!0&&S.updateMatrix(),c.material.uniforms.uvTransform.value.copy(S.matrix),(u!==S||d!==S.version||m!==s.toneMapping)&&(c.material.needsUpdate=!0,u=S,d=S.version,m=s.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null))}function p(x,_){x.getRGB(ba,od(s)),i.buffers.color.setClear(ba.r,ba.g,ba.b,_,o)}function y(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(x,_=1){a.set(x),l=_,p(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(x){l=x,p(a,l)},render:g,addToRenderList:f,dispose:y}}function mv(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=d(null);let r=n,o=!1;function a(b,C,L,D,U){let N=!1;const B=u(D,L,C);r!==B&&(r=B,c(r.object)),N=m(b,D,L,U),N&&v(b,D,L,U),U!==null&&t.update(U,s.ELEMENT_ARRAY_BUFFER),(N||o)&&(o=!1,_(b,C,L,D),U!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(U).buffer))}function l(){return s.createVertexArray()}function c(b){return s.bindVertexArray(b)}function h(b){return s.deleteVertexArray(b)}function u(b,C,L){const D=L.wireframe===!0;let U=i[b.id];U===void 0&&(U={},i[b.id]=U);let N=U[C.id];N===void 0&&(N={},U[C.id]=N);let B=N[D];return B===void 0&&(B=d(l()),N[D]=B),B}function d(b){const C=[],L=[],D=[];for(let U=0;U<e;U++)C[U]=0,L[U]=0,D[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:L,attributeDivisors:D,object:b,attributes:{},index:null}}function m(b,C,L,D){const U=r.attributes,N=C.attributes;let B=0;const G=L.getAttributes();for(const F in G)if(G[F].location>=0){const J=U[F];let et=N[F];if(et===void 0&&(F==="instanceMatrix"&&b.instanceMatrix&&(et=b.instanceMatrix),F==="instanceColor"&&b.instanceColor&&(et=b.instanceColor)),J===void 0||J.attribute!==et||et&&J.data!==et.data)return!0;B++}return r.attributesNum!==B||r.index!==D}function v(b,C,L,D){const U={},N=C.attributes;let B=0;const G=L.getAttributes();for(const F in G)if(G[F].location>=0){let J=N[F];J===void 0&&(F==="instanceMatrix"&&b.instanceMatrix&&(J=b.instanceMatrix),F==="instanceColor"&&b.instanceColor&&(J=b.instanceColor));const et={};et.attribute=J,J&&J.data&&(et.data=J.data),U[F]=et,B++}r.attributes=U,r.attributesNum=B,r.index=D}function g(){const b=r.newAttributes;for(let C=0,L=b.length;C<L;C++)b[C]=0}function f(b){p(b,0)}function p(b,C){const L=r.newAttributes,D=r.enabledAttributes,U=r.attributeDivisors;L[b]=1,D[b]===0&&(s.enableVertexAttribArray(b),D[b]=1),U[b]!==C&&(s.vertexAttribDivisor(b,C),U[b]=C)}function y(){const b=r.newAttributes,C=r.enabledAttributes;for(let L=0,D=C.length;L<D;L++)C[L]!==b[L]&&(s.disableVertexAttribArray(L),C[L]=0)}function x(b,C,L,D,U,N,B){B===!0?s.vertexAttribIPointer(b,C,L,U,N):s.vertexAttribPointer(b,C,L,D,U,N)}function _(b,C,L,D){g();const U=D.attributes,N=L.getAttributes(),B=C.defaultAttributeValues;for(const G in N){const F=N[G];if(F.location>=0){let Z=U[G];if(Z===void 0&&(G==="instanceMatrix"&&b.instanceMatrix&&(Z=b.instanceMatrix),G==="instanceColor"&&b.instanceColor&&(Z=b.instanceColor)),Z!==void 0){const J=Z.normalized,et=Z.itemSize,vt=t.get(Z);if(vt===void 0)continue;const Lt=vt.buffer,q=vt.type,tt=vt.bytesPerElement,ht=q===s.INT||q===s.UNSIGNED_INT||Z.gpuType===pc;if(Z.isInterleavedBufferAttribute){const it=Z.data,rt=it.stride,lt=Z.offset;if(it.isInstancedInterleavedBuffer){for(let xt=0;xt<F.locationSize;xt++)p(F.location+xt,it.meshPerAttribute);b.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=it.meshPerAttribute*it.count)}else for(let xt=0;xt<F.locationSize;xt++)f(F.location+xt);s.bindBuffer(s.ARRAY_BUFFER,Lt);for(let xt=0;xt<F.locationSize;xt++)x(F.location+xt,et/F.locationSize,q,J,rt*tt,(lt+et/F.locationSize*xt)*tt,ht)}else{if(Z.isInstancedBufferAttribute){for(let it=0;it<F.locationSize;it++)p(F.location+it,Z.meshPerAttribute);b.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let it=0;it<F.locationSize;it++)f(F.location+it);s.bindBuffer(s.ARRAY_BUFFER,Lt);for(let it=0;it<F.locationSize;it++)x(F.location+it,et/F.locationSize,q,J,et*tt,et/F.locationSize*it*tt,ht)}}else if(B!==void 0){const J=B[G];if(J!==void 0)switch(J.length){case 2:s.vertexAttrib2fv(F.location,J);break;case 3:s.vertexAttrib3fv(F.location,J);break;case 4:s.vertexAttrib4fv(F.location,J);break;default:s.vertexAttrib1fv(F.location,J)}}}}y()}function S(){P();for(const b in i){const C=i[b];for(const L in C){const D=C[L];for(const U in D)h(D[U].object),delete D[U];delete C[L]}delete i[b]}}function E(b){if(i[b.id]===void 0)return;const C=i[b.id];for(const L in C){const D=C[L];for(const U in D)h(D[U].object),delete D[U];delete C[L]}delete i[b.id]}function w(b){for(const C in i){const L=i[C];if(L[b.id]===void 0)continue;const D=L[b.id];for(const U in D)h(D[U].object),delete D[U];delete L[b.id]}}function P(){M(),o=!0,r!==n&&(r=n,c(r.object))}function M(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:a,reset:P,resetDefaultState:M,dispose:S,releaseStatesOfGeometry:E,releaseStatesOfProgram:w,initAttributes:g,enableAttribute:f,disableUnusedAttributes:y}}function gv(s,t,e){let i;function n(c){i=c}function r(c,h){s.drawArrays(i,c,h),e.update(h,i,1)}function o(c,h,u){u!==0&&(s.drawArraysInstanced(i,c,h,u),e.update(h,i,u))}function a(c,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,u);let m=0;for(let v=0;v<u;v++)m+=h[v];e.update(m,i,1)}function l(c,h,u,d){if(u===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let v=0;v<c.length;v++)o(c[v],h[v],d[v]);else{m.multiDrawArraysInstancedWEBGL(i,c,0,h,0,d,0,u);let v=0;for(let g=0;g<u;g++)v+=h[g]*d[g];e.update(v,i,1)}}this.setMode=n,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function vv(s,t,e,i){let n;function r(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){const w=t.get("EXT_texture_filter_anisotropic");n=s.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function o(w){return!(w!==Ui&&i.convert(w)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(w){const P=w===en&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(w!==bn&&i.convert(w)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&w!==_n&&!P)}function l(w){if(w==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const u=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),m=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_TEXTURE_SIZE),f=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),x=s.getParameter(s.MAX_VARYING_VECTORS),_=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),S=v>0,E=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reverseDepthBuffer:d,maxTextures:m,maxVertexTextures:v,maxTextureSize:g,maxCubemapSize:f,maxAttributes:p,maxVertexUniforms:y,maxVaryings:x,maxFragmentUniforms:_,vertexTextures:S,maxSamples:E}}function _v(s){const t=this;let e=null,i=0,n=!1,r=!1;const o=new Dn,a=new Gt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const m=u.length!==0||d||i!==0||n;return n=d,i=u.length,m},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,m){const v=u.clippingPlanes,g=u.clipIntersection,f=u.clipShadows,p=s.get(u);if(!n||v===null||v.length===0||r&&!f)r?h(null):c();else{const y=r?0:i,x=y*4;let _=p.clippingState||null;l.value=_,_=h(v,d,x,m);for(let S=0;S!==x;++S)_[S]=e[S];p.clippingState=_,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,d,m,v){const g=u!==null?u.length:0;let f=null;if(g!==0){if(f=l.value,v!==!0||f===null){const p=m+g*4,y=d.matrixWorldInverse;a.getNormalMatrix(y),(f===null||f.length<p)&&(f=new Float32Array(p));for(let x=0,_=m;x!==g;++x,_+=4)o.copy(u[x]).applyMatrix4(y,a),o.normal.toArray(f,_),f[_+3]=o.constant}l.value=f,l.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,f}}function xv(s){let t=new WeakMap;function e(o,a){return a===_l?o.mapping=ir:a===xl&&(o.mapping=nr),o}function i(o){if(o&&o.isTexture){const a=o.mapping;if(a===_l||a===xl)if(t.has(o)){const l=t.get(o).texture;return e(l,o.mapping)}else{const l=o.image;if(l&&l.height>0){const c=new xm(l.height);return c.fromEquirectangularTexture(s,o),t.set(o,c),o.addEventListener("dispose",n),e(c.texture,o.mapping)}else return null}}return o}function n(o){const a=o.target;a.removeEventListener("dispose",n);const l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}const Vs=4,Gh=[.125,.215,.35,.446,.526,.582],ls=20,Vo=new Pc,Hh=new ft;let Wo=null,Xo=0,qo=0,Yo=!1;const ss=(1+Math.sqrt(5))/2,Us=1/ss,Vh=[new I(-ss,Us,0),new I(ss,Us,0),new I(-Us,0,ss),new I(Us,0,ss),new I(0,ss,-Us),new I(0,ss,Us),new I(-1,1,-1),new I(1,1,-1),new I(-1,1,1),new I(1,1,1)],yv=new I;class $l{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,n=100,r={}){const{size:o=256,position:a=yv}=r;Wo=this._renderer.getRenderTarget(),Xo=this._renderer.getActiveCubeFace(),qo=this._renderer.getActiveMipmapLevel(),Yo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,i,n,l,a),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=qh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Xh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Wo,Xo,qo),this._renderer.xr.enabled=Yo,t.scissorTest=!1,Sa(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ir||t.mapping===nr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Wo=this._renderer.getRenderTarget(),Xo=this._renderer.getActiveCubeFace(),qo=this._renderer.getActiveMipmapLevel(),Yo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:bi,minFilter:bi,generateMipmaps:!1,type:en,format:Ui,colorSpace:ar,depthBuffer:!1},n=Wh(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Wh(t,e,i);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Mv(r)),this._blurMaterial=bv(r,t,e)}return n}_compileMaterial(t){const e=new bt(this._lodPlanes[0],t);this._renderer.compile(e,Vo)}_sceneToCubeUV(t,e,i,n,r){const l=new yi(90,1,e,i),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,m=u.toneMapping;u.getClearColor(Hh),u.toneMapping=Bn,u.autoClear=!1;const v=new Yi({name:"PMREM.Background",side:Ke,depthWrite:!1,depthTest:!1}),g=new bt(new Xn,v);let f=!1;const p=t.background;p?p.isColor&&(v.color.copy(p),t.background=null,f=!0):(v.color.copy(Hh),f=!0);for(let y=0;y<6;y++){const x=y%3;x===0?(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[y],r.y,r.z)):x===1?(l.up.set(0,0,c[y]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[y],r.z)):(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[y]));const _=this._cubeSize;Sa(n,x*_,y>2?_:0,_,_),u.setRenderTarget(n),f&&u.render(g,l),u.render(t,l)}g.geometry.dispose(),g.material.dispose(),u.toneMapping=m,u.autoClear=d,t.background=p}_textureToCubeUV(t,e){const i=this._renderer,n=t.mapping===ir||t.mapping===nr;n?(this._cubemapMaterial===null&&(this._cubemapMaterial=qh()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Xh());const r=n?this._cubemapMaterial:this._equirectMaterial,o=new bt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const l=this._cubeSize;Sa(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(o,Vo)}_applyPMREM(t){const e=this._renderer,i=e.autoClear;e.autoClear=!1;const n=this._lodPlanes.length;for(let r=1;r<n;r++){const o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Vh[(n-r-1)%Vh.length];this._blur(t,r-1,r,o,a)}e.autoClear=i}_blur(t,e,i,n,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,i,n,"latitudinal",r),this._halfBlur(o,t,i,i,n,"longitudinal",r)}_halfBlur(t,e,i,n,r,o,a){const l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new bt(this._lodPlanes[n],c),d=c.uniforms,m=this._sizeLods[i]-1,v=isFinite(r)?Math.PI/(2*m):2*Math.PI/(2*ls-1),g=r/v,f=isFinite(r)?1+Math.floor(h*g):ls;f>ls&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${f} samples when the maximum is set to ${ls}`);const p=[];let y=0;for(let w=0;w<ls;++w){const P=w/g,M=Math.exp(-P*P/2);p.push(M),w===0?y+=M:w<f&&(y+=2*M)}for(let w=0;w<p.length;w++)p[w]=p[w]/y;d.envMap.value=t.texture,d.samples.value=f,d.weights.value=p,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);const{_lodMax:x}=this;d.dTheta.value=v,d.mipInt.value=x-i;const _=this._sizeLods[n],S=3*_*(n>x-Vs?n-x+Vs:0),E=4*(this._cubeSize-_);Sa(e,S,E,3*_,2*_),l.setRenderTarget(e),l.render(u,Vo)}}function Mv(s){const t=[],e=[],i=[];let n=s;const r=s-Vs+1+Gh.length;for(let o=0;o<r;o++){const a=Math.pow(2,n);e.push(a);let l=1/a;o>s-Vs?l=Gh[o-s+Vs-1]:o===0&&(l=0),i.push(l);const c=1/(a-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],m=6,v=6,g=3,f=2,p=1,y=new Float32Array(g*v*m),x=new Float32Array(f*v*m),_=new Float32Array(p*v*m);for(let E=0;E<m;E++){const w=E%3*2/3-1,P=E>2?0:-1,M=[w,P,0,w+2/3,P,0,w+2/3,P+1,0,w,P,0,w+2/3,P+1,0,w,P+1,0];y.set(M,g*v*E),x.set(d,f*v*E);const b=[E,E,E,E,E,E];_.set(b,p*v*E)}const S=new ne;S.setAttribute("position",new Ct(y,g)),S.setAttribute("uv",new Ct(x,f)),S.setAttribute("faceIndex",new Ct(_,p)),t.push(S),n>Vs&&n--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function Wh(s,t,e){const i=new Bi(s,t,e);return i.texture.mapping=oo,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Sa(s,t,e,i,n){s.viewport.set(t,e,i,n),s.scissor.set(t,e,i,n)}function bv(s,t,e){const i=new Float32Array(ls),n=new I(0,1,0);return new Dt({name:"SphericalGaussianBlur",defines:{n:ls,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:n}},vertexShader:Rc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:yn,depthTest:!1,depthWrite:!1})}function Xh(){return new Dt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Rc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:yn,depthTest:!1,depthWrite:!1})}function qh(){return new Dt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Rc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:yn,depthTest:!1,depthWrite:!1})}function Rc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Sv(s){let t=new WeakMap,e=null;function i(a){if(a&&a.isTexture){const l=a.mapping,c=l===_l||l===xl,h=l===ir||l===nr;if(c||h){let u=t.get(a);const d=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return e===null&&(e=new $l(s)),u=c?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{const m=a.image;return c&&m&&m.height>0||h&&m&&n(m)?(e===null&&(e=new $l(s)),u=c?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function n(a){let l=0;const c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){const l=a.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:o}}function wv(s){const t={};function e(i){if(t[i]!==void 0)return t[i];let n;switch(i){case"WEBGL_depth_texture":n=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":n=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":n=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":n=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:n=s.getExtension(i)}return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const n=e(i);return n===null&&ns("THREE.WebGLRenderer: "+i+" extension not supported."),n}}}function Tv(s,t,e,i){const n={},r=new WeakMap;function o(u){const d=u.target;d.index!==null&&t.remove(d.index);for(const v in d.attributes)t.remove(d.attributes[v]);d.removeEventListener("dispose",o),delete n[d.id];const m=r.get(d);m&&(t.remove(m),r.delete(d)),i.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function a(u,d){return n[d.id]===!0||(d.addEventListener("dispose",o),n[d.id]=!0,e.memory.geometries++),d}function l(u){const d=u.attributes;for(const m in d)t.update(d[m],s.ARRAY_BUFFER)}function c(u){const d=[],m=u.index,v=u.attributes.position;let g=0;if(m!==null){const y=m.array;g=m.version;for(let x=0,_=y.length;x<_;x+=3){const S=y[x+0],E=y[x+1],w=y[x+2];d.push(S,E,E,w,w,S)}}else if(v!==void 0){const y=v.array;g=v.version;for(let x=0,_=y.length/3-1;x<_;x+=3){const S=x+0,E=x+1,w=x+2;d.push(S,E,E,w,w,S)}}else return;const f=new(id(d)?ad:rd)(d,1);f.version=g;const p=r.get(u);p&&t.remove(p),r.set(u,f)}function h(u){const d=r.get(u);if(d){const m=u.index;m!==null&&d.version<m.version&&c(u)}else c(u);return r.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function Ev(s,t,e){let i;function n(d){i=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,m){s.drawElements(i,m,r,d*o),e.update(m,i,1)}function c(d,m,v){v!==0&&(s.drawElementsInstanced(i,m,r,d*o,v),e.update(m,i,v))}function h(d,m,v){if(v===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,m,0,r,d,0,v);let f=0;for(let p=0;p<v;p++)f+=m[p];e.update(f,i,1)}function u(d,m,v,g){if(v===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let p=0;p<d.length;p++)c(d[p]/o,m[p],g[p]);else{f.multiDrawElementsInstancedWEBGL(i,m,0,r,d,0,g,0,v);let p=0;for(let y=0;y<v;y++)p+=m[y]*g[y];e.update(p,i,1)}}this.setMode=n,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Av(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case s.TRIANGLES:e.triangles+=a*(r/3);break;case s.LINES:e.lines+=a*(r/2);break;case s.LINE_STRIP:e.lines+=a*(r-1);break;case s.LINE_LOOP:e.lines+=a*r;break;case s.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function Cv(s,t,e){const i=new WeakMap,n=new te;function r(o,a,l){const c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0;let d=i.get(a);if(d===void 0||d.count!==u){let b=function(){P.dispose(),i.delete(a),a.removeEventListener("dispose",b)};var m=b;d!==void 0&&d.texture.dispose();const v=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,f=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],y=a.morphAttributes.normal||[],x=a.morphAttributes.color||[];let _=0;v===!0&&(_=1),g===!0&&(_=2),f===!0&&(_=3);let S=a.attributes.position.count*_,E=1;S>t.maxTextureSize&&(E=Math.ceil(S/t.maxTextureSize),S=t.maxTextureSize);const w=new Float32Array(S*E*4*u),P=new nd(w,S,E,u);P.type=_n,P.needsUpdate=!0;const M=_*4;for(let C=0;C<u;C++){const L=p[C],D=y[C],U=x[C],N=S*E*4*C;for(let B=0;B<L.count;B++){const G=B*M;v===!0&&(n.fromBufferAttribute(L,B),w[N+G+0]=n.x,w[N+G+1]=n.y,w[N+G+2]=n.z,w[N+G+3]=0),g===!0&&(n.fromBufferAttribute(D,B),w[N+G+4]=n.x,w[N+G+5]=n.y,w[N+G+6]=n.z,w[N+G+7]=0),f===!0&&(n.fromBufferAttribute(U,B),w[N+G+8]=n.x,w[N+G+9]=n.y,w[N+G+10]=n.z,w[N+G+11]=U.itemSize===4?n.w:1)}}d={count:u,texture:P,size:new mt(S,E)},i.set(a,d),a.addEventListener("dispose",b)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",o.morphTexture,e);else{let v=0;for(let f=0;f<c.length;f++)v+=c[f];const g=a.morphTargetsRelative?1:1-v;l.getUniforms().setValue(s,"morphTargetBaseInfluence",g),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function Pv(s,t,e,i){let n=new WeakMap;function r(l){const c=i.render.frame,h=l.geometry,u=t.get(l,h);if(n.get(u)!==c&&(t.update(u),n.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),n.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),n.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;n.get(d)!==c&&(d.update(),n.set(d,c))}return u}function o(){n=new WeakMap}function a(l){const c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}const vd=new ni,Yh=new ud(1,1),_d=new nd,xd=new nm,yd=new cd,jh=[],$h=[],Kh=new Float32Array(16),Zh=new Float32Array(9),Jh=new Float32Array(4);function vr(s,t,e){const i=s[0];if(i<=0||i>0)return s;const n=t*e;let r=jh[n];if(r===void 0&&(r=new Float32Array(n),jh[n]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,s[o].toArray(r,a)}return r}function Oe(s,t){if(s.length!==t.length)return!1;for(let e=0,i=s.length;e<i;e++)if(s[e]!==t[e])return!1;return!0}function Ue(s,t){for(let e=0,i=t.length;e<i;e++)s[e]=t[e]}function uo(s,t){let e=$h[t];e===void 0&&(e=new Int32Array(t),$h[t]=e);for(let i=0;i!==t;++i)e[i]=s.allocateTextureUnit();return e}function Rv(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Dv(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;s.uniform2fv(this.addr,t),Ue(e,t)}}function Lv(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Oe(e,t))return;s.uniform3fv(this.addr,t),Ue(e,t)}}function Iv(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;s.uniform4fv(this.addr,t),Ue(e,t)}}function Ov(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(Oe(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Ue(e,t)}else{if(Oe(e,i))return;Jh.set(i),s.uniformMatrix2fv(this.addr,!1,Jh),Ue(e,i)}}function Uv(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(Oe(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Ue(e,t)}else{if(Oe(e,i))return;Zh.set(i),s.uniformMatrix3fv(this.addr,!1,Zh),Ue(e,i)}}function Fv(s,t){const e=this.cache,i=t.elements;if(i===void 0){if(Oe(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Ue(e,t)}else{if(Oe(e,i))return;Kh.set(i),s.uniformMatrix4fv(this.addr,!1,Kh),Ue(e,i)}}function Nv(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function Bv(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;s.uniform2iv(this.addr,t),Ue(e,t)}}function zv(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Oe(e,t))return;s.uniform3iv(this.addr,t),Ue(e,t)}}function kv(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;s.uniform4iv(this.addr,t),Ue(e,t)}}function Gv(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function Hv(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;s.uniform2uiv(this.addr,t),Ue(e,t)}}function Vv(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Oe(e,t))return;s.uniform3uiv(this.addr,t),Ue(e,t)}}function Wv(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;s.uniform4uiv(this.addr,t),Ue(e,t)}}function Xv(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_2D_SHADOW?(Yh.compareFunction=ed,r=Yh):r=vd,e.setTexture2D(t||r,n)}function qv(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||xd,n)}function Yv(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTextureCube(t||yd,n)}function jv(s,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||_d,n)}function $v(s){switch(s){case 5126:return Rv;case 35664:return Dv;case 35665:return Lv;case 35666:return Iv;case 35674:return Ov;case 35675:return Uv;case 35676:return Fv;case 5124:case 35670:return Nv;case 35667:case 35671:return Bv;case 35668:case 35672:return zv;case 35669:case 35673:return kv;case 5125:return Gv;case 36294:return Hv;case 36295:return Vv;case 36296:return Wv;case 35678:case 36198:case 36298:case 36306:case 35682:return Xv;case 35679:case 36299:case 36307:return qv;case 35680:case 36300:case 36308:case 36293:return Yv;case 36289:case 36303:case 36311:case 36292:return jv}}function Kv(s,t){s.uniform1fv(this.addr,t)}function Zv(s,t){const e=vr(t,this.size,2);s.uniform2fv(this.addr,e)}function Jv(s,t){const e=vr(t,this.size,3);s.uniform3fv(this.addr,e)}function Qv(s,t){const e=vr(t,this.size,4);s.uniform4fv(this.addr,e)}function t_(s,t){const e=vr(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function e_(s,t){const e=vr(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function i_(s,t){const e=vr(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function n_(s,t){s.uniform1iv(this.addr,t)}function s_(s,t){s.uniform2iv(this.addr,t)}function r_(s,t){s.uniform3iv(this.addr,t)}function a_(s,t){s.uniform4iv(this.addr,t)}function o_(s,t){s.uniform1uiv(this.addr,t)}function l_(s,t){s.uniform2uiv(this.addr,t)}function c_(s,t){s.uniform3uiv(this.addr,t)}function h_(s,t){s.uniform4uiv(this.addr,t)}function u_(s,t,e){const i=this.cache,n=t.length,r=uo(e,n);Oe(i,r)||(s.uniform1iv(this.addr,r),Ue(i,r));for(let o=0;o!==n;++o)e.setTexture2D(t[o]||vd,r[o])}function d_(s,t,e){const i=this.cache,n=t.length,r=uo(e,n);Oe(i,r)||(s.uniform1iv(this.addr,r),Ue(i,r));for(let o=0;o!==n;++o)e.setTexture3D(t[o]||xd,r[o])}function f_(s,t,e){const i=this.cache,n=t.length,r=uo(e,n);Oe(i,r)||(s.uniform1iv(this.addr,r),Ue(i,r));for(let o=0;o!==n;++o)e.setTextureCube(t[o]||yd,r[o])}function p_(s,t,e){const i=this.cache,n=t.length,r=uo(e,n);Oe(i,r)||(s.uniform1iv(this.addr,r),Ue(i,r));for(let o=0;o!==n;++o)e.setTexture2DArray(t[o]||_d,r[o])}function m_(s){switch(s){case 5126:return Kv;case 35664:return Zv;case 35665:return Jv;case 35666:return Qv;case 35674:return t_;case 35675:return e_;case 35676:return i_;case 5124:case 35670:return n_;case 35667:case 35671:return s_;case 35668:case 35672:return r_;case 35669:case 35673:return a_;case 5125:return o_;case 36294:return l_;case 36295:return c_;case 36296:return h_;case 35678:case 36198:case 36298:case 36306:case 35682:return u_;case 35679:case 36299:case 36307:return d_;case 35680:case 36300:case 36308:case 36293:return f_;case 36289:case 36303:case 36311:case 36292:return p_}}class g_{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=$v(e.type)}}class v_{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=m_(e.type)}}class __{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const n=this.seq;for(let r=0,o=n.length;r!==o;++r){const a=n[r];a.setValue(t,e[a.id],i)}}}const jo=/(\w+)(\])?(\[|\.)?/g;function Qh(s,t){s.seq.push(t),s.map[t.id]=t}function x_(s,t,e){const i=s.name,n=i.length;for(jo.lastIndex=0;;){const r=jo.exec(i),o=jo.lastIndex;let a=r[1];const l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===n){Qh(e,c===void 0?new g_(a,s,t):new v_(a,s,t));break}else{let u=e.map[a];u===void 0&&(u=new __(a),Qh(e,u)),e=u}}}class za{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let n=0;n<i;++n){const r=t.getActiveUniform(e,n),o=t.getUniformLocation(e,r.name);x_(r,o,this)}}setValue(t,e,i,n){const r=this.map[e];r!==void 0&&r.setValue(t,i,n)}setOptional(t,e,i){const n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let r=0,o=e.length;r!==o;++r){const a=e[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,n)}}static seqWithValue(t,e){const i=[];for(let n=0,r=t.length;n!==r;++n){const o=t[n];o.id in e&&i.push(o)}return i}}function tu(s,t,e){const i=s.createShader(t);return s.shaderSource(i,e),s.compileShader(i),i}const y_=37297;let M_=0;function b_(s,t){const e=s.split(`
`),i=[],n=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=n;o<r;o++){const a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}const eu=new Gt;function S_(s){ie._getMatrix(eu,ie.workingColorSpace,s);const t=`mat3( ${eu.elements.map(e=>e.toFixed(4))} )`;switch(ie.getTransfer(s)){case Ya:return[t,"LinearTransferOETF"];case ce:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function iu(s,t,e){const i=s.getShaderParameter(t,s.COMPILE_STATUS),n=s.getShaderInfoLog(t).trim();if(i&&n==="")return"";const r=/ERROR: 0:(\d+)/.exec(n);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+n+`

`+b_(s.getShaderSource(t),o)}else return n}function w_(s,t){const e=S_(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function T_(s,t){let e;switch(t){case mp:e="Linear";break;case gp:e="Reinhard";break;case vp:e="Cineon";break;case Vu:e="ACESFilmic";break;case xp:e="AgX";break;case yp:e="Neutral";break;case _p:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const wa=new I;function E_(){ie.getLuminanceCoefficients(wa);const s=wa.x.toFixed(4),t=wa.y.toFixed(4),e=wa.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function A_(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Cr).join(`
`)}function C_(s){const t=[];for(const e in s){const i=s[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function P_(s,t){const e={},i=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){const r=s.getActiveAttrib(t,n),o=r.name;let a=1;r.type===s.FLOAT_MAT2&&(a=2),r.type===s.FLOAT_MAT3&&(a=3),r.type===s.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:s.getAttribLocation(t,o),locationSize:a}}return e}function Cr(s){return s!==""}function nu(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function su(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const R_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Kl(s){return s.replace(R_,L_)}const D_=new Map;function L_(s,t){let e=Xt[t];if(e===void 0){const i=D_.get(t);if(i!==void 0)e=Xt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return Kl(e)}const I_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ru(s){return s.replace(I_,O_)}function O_(s,t,e,i){let n="";for(let r=parseInt(t);r<parseInt(e);r++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return n}function au(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function U_(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===Gu?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===jf?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===mn&&(t="SHADOWMAP_TYPE_VSM"),t}function F_(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case ir:case nr:t="ENVMAP_TYPE_CUBE";break;case oo:t="ENVMAP_TYPE_CUBE_UV";break}return t}function N_(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case nr:t="ENVMAP_MODE_REFRACTION";break}return t}function B_(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case Hu:t="ENVMAP_BLENDING_MULTIPLY";break;case fp:t="ENVMAP_BLENDING_MIX";break;case pp:t="ENVMAP_BLENDING_ADD";break}return t}function z_(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function k_(s,t,e,i){const n=s.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const l=U_(e),c=F_(e),h=N_(e),u=B_(e),d=z_(e),m=A_(e),v=C_(r),g=n.createProgram();let f,p,y=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,v].filter(Cr).join(`
`),f.length>0&&(f+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,v].filter(Cr).join(`
`),p.length>0&&(p+=`
`)):(f=[au(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,v,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Cr).join(`
`),p=[au(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,v,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Bn?"#define TONE_MAPPING":"",e.toneMapping!==Bn?Xt.tonemapping_pars_fragment:"",e.toneMapping!==Bn?T_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Xt.colorspace_pars_fragment,w_("linearToOutputTexel",e.outputColorSpace),E_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Cr).join(`
`)),o=Kl(o),o=nu(o,e),o=su(o,e),a=Kl(a),a=nu(a,e),a=su(a,e),o=ru(o),a=ru(a),e.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,f=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+f,p=["#define varying in",e.glslVersion===uh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===uh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const x=y+f+o,_=y+p+a,S=tu(n,n.VERTEX_SHADER,x),E=tu(n,n.FRAGMENT_SHADER,_);n.attachShader(g,S),n.attachShader(g,E),e.index0AttributeName!==void 0?n.bindAttribLocation(g,0,e.index0AttributeName):e.morphTargets===!0&&n.bindAttribLocation(g,0,"position"),n.linkProgram(g);function w(C){if(s.debug.checkShaderErrors){const L=n.getProgramInfoLog(g).trim(),D=n.getShaderInfoLog(S).trim(),U=n.getShaderInfoLog(E).trim();let N=!0,B=!0;if(n.getProgramParameter(g,n.LINK_STATUS)===!1)if(N=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,g,S,E);else{const G=iu(n,S,"vertex"),F=iu(n,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(g,n.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+L+`
`+G+`
`+F)}else L!==""?console.warn("THREE.WebGLProgram: Program Info Log:",L):(D===""||U==="")&&(B=!1);B&&(C.diagnostics={runnable:N,programLog:L,vertexShader:{log:D,prefix:f},fragmentShader:{log:U,prefix:p}})}n.deleteShader(S),n.deleteShader(E),P=new za(n,g),M=P_(n,g)}let P;this.getUniforms=function(){return P===void 0&&w(this),P};let M;this.getAttributes=function(){return M===void 0&&w(this),M};let b=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=n.getProgramParameter(g,y_)),b},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(g),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=M_++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=E,this}let G_=0;class H_{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,i=t.fragmentShader,n=this._getShaderStage(e),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(t);return o.has(n)===!1&&(o.add(n),n.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new V_(t),e.set(t,i)),i}}class V_{constructor(t){this.id=G_++,this.code=t,this.usedTimes=0}}function W_(s,t,e,i,n,r,o){const a=new Sc,l=new H_,c=new Set,h=[],u=n.logarithmicDepthBuffer,d=n.vertexTextures;let m=n.precision;const v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(M){return c.add(M),M===0?"uv":`uv${M}`}function f(M,b,C,L,D){const U=L.fog,N=D.geometry,B=M.isMeshStandardMaterial?L.environment:null,G=(M.isMeshStandardMaterial?e:t).get(M.envMap||B),F=G&&G.mapping===oo?G.image.height:null,Z=v[M.type];M.precision!==null&&(m=n.getMaxPrecision(M.precision),m!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",m,"instead."));const J=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,et=J!==void 0?J.length:0;let vt=0;N.morphAttributes.position!==void 0&&(vt=1),N.morphAttributes.normal!==void 0&&(vt=2),N.morphAttributes.color!==void 0&&(vt=3);let Lt,q,tt,ht;if(Z){const oe=Zi[Z];Lt=oe.vertexShader,q=oe.fragmentShader}else Lt=M.vertexShader,q=M.fragmentShader,l.update(M),tt=l.getVertexShaderID(M),ht=l.getFragmentShaderID(M);const it=s.getRenderTarget(),rt=s.state.buffers.depth.getReversed(),lt=D.isInstancedMesh===!0,xt=D.isBatchedMesh===!0,Vt=!!M.map,Yt=!!M.matcap,It=!!G,O=!!M.aoMap,ve=!!M.lightMap,zt=!!M.bumpMap,jt=!!M.normalMap,At=!!M.displacementMap,$t=!!M.emissiveMap,at=!!M.metalnessMap,R=!!M.roughnessMap,T=M.anisotropy>0,V=M.clearcoat>0,$=M.dispersion>0,Q=M.iridescence>0,j=M.sheen>0,Et=M.transmission>0,ct=T&&!!M.anisotropyMap,yt=V&&!!M.clearcoatMap,Kt=V&&!!M.clearcoatNormalMap,nt=V&&!!M.clearcoatRoughnessMap,St=Q&&!!M.iridescenceMap,Ot=Q&&!!M.iridescenceThicknessMap,Ft=j&&!!M.sheenColorMap,wt=j&&!!M.sheenRoughnessMap,Jt=!!M.specularMap,Wt=!!M.specularColorMap,fe=!!M.specularIntensityMap,z=Et&&!!M.transmissionMap,ut=Et&&!!M.thicknessMap,Y=!!M.gradientMap,K=!!M.alphaMap,_t=M.alphaTest>0,gt=!!M.alphaHash,Ht=!!M.extensions;let we=Bn;M.toneMapped&&(it===null||it.isXRRenderTarget===!0)&&(we=s.toneMapping);const Ve={shaderID:Z,shaderType:M.type,shaderName:M.name,vertexShader:Lt,fragmentShader:q,defines:M.defines,customVertexShaderID:tt,customFragmentShaderID:ht,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:m,batching:xt,batchingColor:xt&&D._colorsTexture!==null,instancing:lt,instancingColor:lt&&D.instanceColor!==null,instancingMorph:lt&&D.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:it===null?s.outputColorSpace:it.isXRRenderTarget===!0?it.texture.colorSpace:ar,alphaToCoverage:!!M.alphaToCoverage,map:Vt,matcap:Yt,envMap:It,envMapMode:It&&G.mapping,envMapCubeUVHeight:F,aoMap:O,lightMap:ve,bumpMap:zt,normalMap:jt,displacementMap:d&&At,emissiveMap:$t,normalMapObjectSpace:jt&&M.normalMapType===wp,normalMapTangentSpace:jt&&M.normalMapType===td,metalnessMap:at,roughnessMap:R,anisotropy:T,anisotropyMap:ct,clearcoat:V,clearcoatMap:yt,clearcoatNormalMap:Kt,clearcoatRoughnessMap:nt,dispersion:$,iridescence:Q,iridescenceMap:St,iridescenceThicknessMap:Ot,sheen:j,sheenColorMap:Ft,sheenRoughnessMap:wt,specularMap:Jt,specularColorMap:Wt,specularIntensityMap:fe,transmission:Et,transmissionMap:z,thicknessMap:ut,gradientMap:Y,opaque:M.transparent===!1&&M.blending===Ys&&M.alphaToCoverage===!1,alphaMap:K,alphaTest:_t,alphaHash:gt,combine:M.combine,mapUv:Vt&&g(M.map.channel),aoMapUv:O&&g(M.aoMap.channel),lightMapUv:ve&&g(M.lightMap.channel),bumpMapUv:zt&&g(M.bumpMap.channel),normalMapUv:jt&&g(M.normalMap.channel),displacementMapUv:At&&g(M.displacementMap.channel),emissiveMapUv:$t&&g(M.emissiveMap.channel),metalnessMapUv:at&&g(M.metalnessMap.channel),roughnessMapUv:R&&g(M.roughnessMap.channel),anisotropyMapUv:ct&&g(M.anisotropyMap.channel),clearcoatMapUv:yt&&g(M.clearcoatMap.channel),clearcoatNormalMapUv:Kt&&g(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:nt&&g(M.clearcoatRoughnessMap.channel),iridescenceMapUv:St&&g(M.iridescenceMap.channel),iridescenceThicknessMapUv:Ot&&g(M.iridescenceThicknessMap.channel),sheenColorMapUv:Ft&&g(M.sheenColorMap.channel),sheenRoughnessMapUv:wt&&g(M.sheenRoughnessMap.channel),specularMapUv:Jt&&g(M.specularMap.channel),specularColorMapUv:Wt&&g(M.specularColorMap.channel),specularIntensityMapUv:fe&&g(M.specularIntensityMap.channel),transmissionMapUv:z&&g(M.transmissionMap.channel),thicknessMapUv:ut&&g(M.thicknessMap.channel),alphaMapUv:K&&g(M.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(jt||T),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!N.attributes.uv&&(Vt||K),fog:!!U,useFog:M.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:M.flatShading===!0,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:rt,skinning:D.isSkinnedMesh===!0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:et,morphTextureStride:vt,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:M.dithering,shadowMapEnabled:s.shadowMap.enabled&&C.length>0,shadowMapType:s.shadowMap.type,toneMapping:we,decodeVideoTexture:Vt&&M.map.isVideoTexture===!0&&ie.getTransfer(M.map.colorSpace)===ce,decodeVideoTextureEmissive:$t&&M.emissiveMap.isVideoTexture===!0&&ie.getTransfer(M.emissiveMap.colorSpace)===ce,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===Ne,flipSided:M.side===Ke,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Ht&&M.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ht&&M.extensions.multiDraw===!0||xt)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return Ve.vertexUv1s=c.has(1),Ve.vertexUv2s=c.has(2),Ve.vertexUv3s=c.has(3),c.clear(),Ve}function p(M){const b=[];if(M.shaderID?b.push(M.shaderID):(b.push(M.customVertexShaderID),b.push(M.customFragmentShaderID)),M.defines!==void 0)for(const C in M.defines)b.push(C),b.push(M.defines[C]);return M.isRawShaderMaterial===!1&&(y(b,M),x(b,M),b.push(s.outputColorSpace)),b.push(M.customProgramCacheKey),b.join()}function y(M,b){M.push(b.precision),M.push(b.outputColorSpace),M.push(b.envMapMode),M.push(b.envMapCubeUVHeight),M.push(b.mapUv),M.push(b.alphaMapUv),M.push(b.lightMapUv),M.push(b.aoMapUv),M.push(b.bumpMapUv),M.push(b.normalMapUv),M.push(b.displacementMapUv),M.push(b.emissiveMapUv),M.push(b.metalnessMapUv),M.push(b.roughnessMapUv),M.push(b.anisotropyMapUv),M.push(b.clearcoatMapUv),M.push(b.clearcoatNormalMapUv),M.push(b.clearcoatRoughnessMapUv),M.push(b.iridescenceMapUv),M.push(b.iridescenceThicknessMapUv),M.push(b.sheenColorMapUv),M.push(b.sheenRoughnessMapUv),M.push(b.specularMapUv),M.push(b.specularColorMapUv),M.push(b.specularIntensityMapUv),M.push(b.transmissionMapUv),M.push(b.thicknessMapUv),M.push(b.combine),M.push(b.fogExp2),M.push(b.sizeAttenuation),M.push(b.morphTargetsCount),M.push(b.morphAttributeCount),M.push(b.numDirLights),M.push(b.numPointLights),M.push(b.numSpotLights),M.push(b.numSpotLightMaps),M.push(b.numHemiLights),M.push(b.numRectAreaLights),M.push(b.numDirLightShadows),M.push(b.numPointLightShadows),M.push(b.numSpotLightShadows),M.push(b.numSpotLightShadowsWithMaps),M.push(b.numLightProbes),M.push(b.shadowMapType),M.push(b.toneMapping),M.push(b.numClippingPlanes),M.push(b.numClipIntersection),M.push(b.depthPacking)}function x(M,b){a.disableAll(),b.supportsVertexTextures&&a.enable(0),b.instancing&&a.enable(1),b.instancingColor&&a.enable(2),b.instancingMorph&&a.enable(3),b.matcap&&a.enable(4),b.envMap&&a.enable(5),b.normalMapObjectSpace&&a.enable(6),b.normalMapTangentSpace&&a.enable(7),b.clearcoat&&a.enable(8),b.iridescence&&a.enable(9),b.alphaTest&&a.enable(10),b.vertexColors&&a.enable(11),b.vertexAlphas&&a.enable(12),b.vertexUv1s&&a.enable(13),b.vertexUv2s&&a.enable(14),b.vertexUv3s&&a.enable(15),b.vertexTangents&&a.enable(16),b.anisotropy&&a.enable(17),b.alphaHash&&a.enable(18),b.batching&&a.enable(19),b.dispersion&&a.enable(20),b.batchingColor&&a.enable(21),M.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.reverseDepthBuffer&&a.enable(4),b.skinning&&a.enable(5),b.morphTargets&&a.enable(6),b.morphNormals&&a.enable(7),b.morphColors&&a.enable(8),b.premultipliedAlpha&&a.enable(9),b.shadowMapEnabled&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),b.decodeVideoTextureEmissive&&a.enable(20),b.alphaToCoverage&&a.enable(21),M.push(a.mask)}function _(M){const b=v[M.type];let C;if(b){const L=Zi[b];C=Ka.clone(L.uniforms)}else C=M.uniforms;return C}function S(M,b){let C;for(let L=0,D=h.length;L<D;L++){const U=h[L];if(U.cacheKey===b){C=U,++C.usedTimes;break}}return C===void 0&&(C=new k_(s,b,M,r),h.push(C)),C}function E(M){if(--M.usedTimes===0){const b=h.indexOf(M);h[b]=h[h.length-1],h.pop(),M.destroy()}}function w(M){l.remove(M)}function P(){l.dispose()}return{getParameters:f,getProgramCacheKey:p,getUniforms:_,acquireProgram:S,releaseProgram:E,releaseShaderCache:w,programs:h,dispose:P}}function X_(){let s=new WeakMap;function t(o){return s.has(o)}function e(o){let a=s.get(o);return a===void 0&&(a={},s.set(o,a)),a}function i(o){s.delete(o)}function n(o,a,l){s.get(o)[a]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:r}}function q_(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function ou(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function lu(){const s=[];let t=0;const e=[],i=[],n=[];function r(){t=0,e.length=0,i.length=0,n.length=0}function o(u,d,m,v,g,f){let p=s[t];return p===void 0?(p={id:u.id,object:u,geometry:d,material:m,groupOrder:v,renderOrder:u.renderOrder,z:g,group:f},s[t]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=m,p.groupOrder=v,p.renderOrder=u.renderOrder,p.z=g,p.group=f),t++,p}function a(u,d,m,v,g,f){const p=o(u,d,m,v,g,f);m.transmission>0?i.push(p):m.transparent===!0?n.push(p):e.push(p)}function l(u,d,m,v,g,f){const p=o(u,d,m,v,g,f);m.transmission>0?i.unshift(p):m.transparent===!0?n.unshift(p):e.unshift(p)}function c(u,d){e.length>1&&e.sort(u||q_),i.length>1&&i.sort(d||ou),n.length>1&&n.sort(d||ou)}function h(){for(let u=t,d=s.length;u<d;u++){const m=s[u];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:i,transparent:n,init:r,push:a,unshift:l,finish:h,sort:c}}function Y_(){let s=new WeakMap;function t(i,n){const r=s.get(i);let o;return r===void 0?(o=new lu,s.set(i,[o])):n>=r.length?(o=new lu,r.push(o)):o=r[n],o}function e(){s=new WeakMap}return{get:t,dispose:e}}function j_(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new I,color:new ft};break;case"SpotLight":e={position:new I,direction:new I,color:new ft,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new I,color:new ft,distance:0,decay:0};break;case"HemisphereLight":e={direction:new I,skyColor:new ft,groundColor:new ft};break;case"RectAreaLight":e={color:new ft,position:new I,halfWidth:new I,halfHeight:new I};break}return s[t.id]=e,e}}}function $_(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let K_=0;function Z_(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function J_(s){const t=new j_,e=$_(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new I);const n=new I,r=new le,o=new le;function a(c){let h=0,u=0,d=0;for(let M=0;M<9;M++)i.probe[M].set(0,0,0);let m=0,v=0,g=0,f=0,p=0,y=0,x=0,_=0,S=0,E=0,w=0;c.sort(Z_);for(let M=0,b=c.length;M<b;M++){const C=c[M],L=C.color,D=C.intensity,U=C.distance,N=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=L.r*D,u+=L.g*D,d+=L.b*D;else if(C.isLightProbe){for(let B=0;B<9;B++)i.probe[B].addScaledVector(C.sh.coefficients[B],D);w++}else if(C.isDirectionalLight){const B=t.get(C);if(B.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const G=C.shadow,F=e.get(C);F.shadowIntensity=G.intensity,F.shadowBias=G.bias,F.shadowNormalBias=G.normalBias,F.shadowRadius=G.radius,F.shadowMapSize=G.mapSize,i.directionalShadow[m]=F,i.directionalShadowMap[m]=N,i.directionalShadowMatrix[m]=C.shadow.matrix,y++}i.directional[m]=B,m++}else if(C.isSpotLight){const B=t.get(C);B.position.setFromMatrixPosition(C.matrixWorld),B.color.copy(L).multiplyScalar(D),B.distance=U,B.coneCos=Math.cos(C.angle),B.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),B.decay=C.decay,i.spot[g]=B;const G=C.shadow;if(C.map&&(i.spotLightMap[S]=C.map,S++,G.updateMatrices(C),C.castShadow&&E++),i.spotLightMatrix[g]=G.matrix,C.castShadow){const F=e.get(C);F.shadowIntensity=G.intensity,F.shadowBias=G.bias,F.shadowNormalBias=G.normalBias,F.shadowRadius=G.radius,F.shadowMapSize=G.mapSize,i.spotShadow[g]=F,i.spotShadowMap[g]=N,_++}g++}else if(C.isRectAreaLight){const B=t.get(C);B.color.copy(L).multiplyScalar(D),B.halfWidth.set(C.width*.5,0,0),B.halfHeight.set(0,C.height*.5,0),i.rectArea[f]=B,f++}else if(C.isPointLight){const B=t.get(C);if(B.color.copy(C.color).multiplyScalar(C.intensity),B.distance=C.distance,B.decay=C.decay,C.castShadow){const G=C.shadow,F=e.get(C);F.shadowIntensity=G.intensity,F.shadowBias=G.bias,F.shadowNormalBias=G.normalBias,F.shadowRadius=G.radius,F.shadowMapSize=G.mapSize,F.shadowCameraNear=G.camera.near,F.shadowCameraFar=G.camera.far,i.pointShadow[v]=F,i.pointShadowMap[v]=N,i.pointShadowMatrix[v]=C.shadow.matrix,x++}i.point[v]=B,v++}else if(C.isHemisphereLight){const B=t.get(C);B.skyColor.copy(C.color).multiplyScalar(D),B.groundColor.copy(C.groundColor).multiplyScalar(D),i.hemi[p]=B,p++}}f>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ot.LTC_FLOAT_1,i.rectAreaLTC2=ot.LTC_FLOAT_2):(i.rectAreaLTC1=ot.LTC_HALF_1,i.rectAreaLTC2=ot.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;const P=i.hash;(P.directionalLength!==m||P.pointLength!==v||P.spotLength!==g||P.rectAreaLength!==f||P.hemiLength!==p||P.numDirectionalShadows!==y||P.numPointShadows!==x||P.numSpotShadows!==_||P.numSpotMaps!==S||P.numLightProbes!==w)&&(i.directional.length=m,i.spot.length=g,i.rectArea.length=f,i.point.length=v,i.hemi.length=p,i.directionalShadow.length=y,i.directionalShadowMap.length=y,i.pointShadow.length=x,i.pointShadowMap.length=x,i.spotShadow.length=_,i.spotShadowMap.length=_,i.directionalShadowMatrix.length=y,i.pointShadowMatrix.length=x,i.spotLightMatrix.length=_+S-E,i.spotLightMap.length=S,i.numSpotLightShadowsWithMaps=E,i.numLightProbes=w,P.directionalLength=m,P.pointLength=v,P.spotLength=g,P.rectAreaLength=f,P.hemiLength=p,P.numDirectionalShadows=y,P.numPointShadows=x,P.numSpotShadows=_,P.numSpotMaps=S,P.numLightProbes=w,i.version=K_++)}function l(c,h){let u=0,d=0,m=0,v=0,g=0;const f=h.matrixWorldInverse;for(let p=0,y=c.length;p<y;p++){const x=c[p];if(x.isDirectionalLight){const _=i.directional[u];_.direction.setFromMatrixPosition(x.matrixWorld),n.setFromMatrixPosition(x.target.matrixWorld),_.direction.sub(n),_.direction.transformDirection(f),u++}else if(x.isSpotLight){const _=i.spot[m];_.position.setFromMatrixPosition(x.matrixWorld),_.position.applyMatrix4(f),_.direction.setFromMatrixPosition(x.matrixWorld),n.setFromMatrixPosition(x.target.matrixWorld),_.direction.sub(n),_.direction.transformDirection(f),m++}else if(x.isRectAreaLight){const _=i.rectArea[v];_.position.setFromMatrixPosition(x.matrixWorld),_.position.applyMatrix4(f),o.identity(),r.copy(x.matrixWorld),r.premultiply(f),o.extractRotation(r),_.halfWidth.set(x.width*.5,0,0),_.halfHeight.set(0,x.height*.5,0),_.halfWidth.applyMatrix4(o),_.halfHeight.applyMatrix4(o),v++}else if(x.isPointLight){const _=i.point[d];_.position.setFromMatrixPosition(x.matrixWorld),_.position.applyMatrix4(f),d++}else if(x.isHemisphereLight){const _=i.hemi[g];_.direction.setFromMatrixPosition(x.matrixWorld),_.direction.transformDirection(f),g++}}}return{setup:a,setupView:l,state:i}}function cu(s){const t=new J_(s),e=[],i=[];function n(h){c.camera=h,e.length=0,i.length=0}function r(h){e.push(h)}function o(h){i.push(h)}function a(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:n,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function Q_(s){let t=new WeakMap;function e(n,r=0){const o=t.get(n);let a;return o===void 0?(a=new cu(s),t.set(n,[a])):r>=o.length?(a=new cu(s),o.push(a)):a=o[r],a}function i(){t=new WeakMap}return{get:e,dispose:i}}const t1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,e1=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function i1(s,t,e){let i=new Tc;const n=new mt,r=new mt,o=new te,a=new wm({depthPacking:Sp}),l=new Tm,c={},h=e.maxTextureSize,u={[nn]:Ke,[Ke]:nn,[Ne]:Ne},d=new Dt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new mt},radius:{value:4}},vertexShader:t1,fragmentShader:e1}),m=d.clone();m.defines.HORIZONTAL_PASS=1;const v=new ne;v.setAttribute("position",new Ct(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const g=new bt(v,d),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Gu;let p=this.type;this.render=function(E,w,P){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||E.length===0)return;const M=s.getRenderTarget(),b=s.getActiveCubeFace(),C=s.getActiveMipmapLevel(),L=s.state;L.setBlending(yn),L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);const D=p!==mn&&this.type===mn,U=p===mn&&this.type!==mn;for(let N=0,B=E.length;N<B;N++){const G=E[N],F=G.shadow;if(F===void 0){console.warn("THREE.WebGLShadowMap:",G,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;n.copy(F.mapSize);const Z=F.getFrameExtents();if(n.multiply(Z),r.copy(F.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(r.x=Math.floor(h/Z.x),n.x=r.x*Z.x,F.mapSize.x=r.x),n.y>h&&(r.y=Math.floor(h/Z.y),n.y=r.y*Z.y,F.mapSize.y=r.y)),F.map===null||D===!0||U===!0){const et=this.type!==mn?{minFilter:Ze,magFilter:Ze}:{};F.map!==null&&F.map.dispose(),F.map=new Bi(n.x,n.y,et),F.map.texture.name=G.name+".shadowMap",F.camera.updateProjectionMatrix()}s.setRenderTarget(F.map),s.clear();const J=F.getViewportCount();for(let et=0;et<J;et++){const vt=F.getViewport(et);o.set(r.x*vt.x,r.y*vt.y,r.x*vt.z,r.y*vt.w),L.viewport(o),F.updateMatrices(G,et),i=F.getFrustum(),_(w,P,F.camera,G,this.type)}F.isPointLightShadow!==!0&&this.type===mn&&y(F,P),F.needsUpdate=!1}p=this.type,f.needsUpdate=!1,s.setRenderTarget(M,b,C)};function y(E,w){const P=t.update(g);d.defines.VSM_SAMPLES!==E.blurSamples&&(d.defines.VSM_SAMPLES=E.blurSamples,m.defines.VSM_SAMPLES=E.blurSamples,d.needsUpdate=!0,m.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new Bi(n.x,n.y)),d.uniforms.shadow_pass.value=E.map.texture,d.uniforms.resolution.value=E.mapSize,d.uniforms.radius.value=E.radius,s.setRenderTarget(E.mapPass),s.clear(),s.renderBufferDirect(w,null,P,d,g,null),m.uniforms.shadow_pass.value=E.mapPass.texture,m.uniforms.resolution.value=E.mapSize,m.uniforms.radius.value=E.radius,s.setRenderTarget(E.map),s.clear(),s.renderBufferDirect(w,null,P,m,g,null)}function x(E,w,P,M){let b=null;const C=P.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(C!==void 0)b=C;else if(b=P.isPointLight===!0?l:a,s.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0){const L=b.uuid,D=w.uuid;let U=c[L];U===void 0&&(U={},c[L]=U);let N=U[D];N===void 0&&(N=b.clone(),U[D]=N,w.addEventListener("dispose",S)),b=N}if(b.visible=w.visible,b.wireframe=w.wireframe,M===mn?b.side=w.shadowSide!==null?w.shadowSide:w.side:b.side=w.shadowSide!==null?w.shadowSide:u[w.side],b.alphaMap=w.alphaMap,b.alphaTest=w.alphaTest,b.map=w.map,b.clipShadows=w.clipShadows,b.clippingPlanes=w.clippingPlanes,b.clipIntersection=w.clipIntersection,b.displacementMap=w.displacementMap,b.displacementScale=w.displacementScale,b.displacementBias=w.displacementBias,b.wireframeLinewidth=w.wireframeLinewidth,b.linewidth=w.linewidth,P.isPointLight===!0&&b.isMeshDistanceMaterial===!0){const L=s.properties.get(b);L.light=P}return b}function _(E,w,P,M,b){if(E.visible===!1)return;if(E.layers.test(w.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&b===mn)&&(!E.frustumCulled||i.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,E.matrixWorld);const D=t.update(E),U=E.material;if(Array.isArray(U)){const N=D.groups;for(let B=0,G=N.length;B<G;B++){const F=N[B],Z=U[F.materialIndex];if(Z&&Z.visible){const J=x(E,Z,M,b);E.onBeforeShadow(s,E,w,P,D,J,F),s.renderBufferDirect(P,null,D,J,E,F),E.onAfterShadow(s,E,w,P,D,J,F)}}}else if(U.visible){const N=x(E,U,M,b);E.onBeforeShadow(s,E,w,P,D,N,null),s.renderBufferDirect(P,null,D,N,E,null),E.onAfterShadow(s,E,w,P,D,N,null)}}const L=E.children;for(let D=0,U=L.length;D<U;D++)_(L[D],w,P,M,b)}function S(E){E.target.removeEventListener("dispose",S);for(const P in c){const M=c[P],b=E.target.uuid;b in M&&(M[b].dispose(),delete M[b])}}}const n1={[ul]:dl,[fl]:gl,[pl]:vl,[er]:ml,[dl]:ul,[gl]:fl,[vl]:pl,[ml]:er};function s1(s,t){function e(){let z=!1;const ut=new te;let Y=null;const K=new te(0,0,0,0);return{setMask:function(_t){Y!==_t&&!z&&(s.colorMask(_t,_t,_t,_t),Y=_t)},setLocked:function(_t){z=_t},setClear:function(_t,gt,Ht,we,Ve){Ve===!0&&(_t*=we,gt*=we,Ht*=we),ut.set(_t,gt,Ht,we),K.equals(ut)===!1&&(s.clearColor(_t,gt,Ht,we),K.copy(ut))},reset:function(){z=!1,Y=null,K.set(-1,0,0,0)}}}function i(){let z=!1,ut=!1,Y=null,K=null,_t=null;return{setReversed:function(gt){if(ut!==gt){const Ht=t.get("EXT_clip_control");ut?Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.ZERO_TO_ONE_EXT):Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.NEGATIVE_ONE_TO_ONE_EXT);const we=_t;_t=null,this.setClear(we)}ut=gt},getReversed:function(){return ut},setTest:function(gt){gt?it(s.DEPTH_TEST):rt(s.DEPTH_TEST)},setMask:function(gt){Y!==gt&&!z&&(s.depthMask(gt),Y=gt)},setFunc:function(gt){if(ut&&(gt=n1[gt]),K!==gt){switch(gt){case ul:s.depthFunc(s.NEVER);break;case dl:s.depthFunc(s.ALWAYS);break;case fl:s.depthFunc(s.LESS);break;case er:s.depthFunc(s.LEQUAL);break;case pl:s.depthFunc(s.EQUAL);break;case ml:s.depthFunc(s.GEQUAL);break;case gl:s.depthFunc(s.GREATER);break;case vl:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}K=gt}},setLocked:function(gt){z=gt},setClear:function(gt){_t!==gt&&(ut&&(gt=1-gt),s.clearDepth(gt),_t=gt)},reset:function(){z=!1,Y=null,K=null,_t=null,ut=!1}}}function n(){let z=!1,ut=null,Y=null,K=null,_t=null,gt=null,Ht=null,we=null,Ve=null;return{setTest:function(oe){z||(oe?it(s.STENCIL_TEST):rt(s.STENCIL_TEST))},setMask:function(oe){ut!==oe&&!z&&(s.stencilMask(oe),ut=oe)},setFunc:function(oe,zi,rn){(Y!==oe||K!==zi||_t!==rn)&&(s.stencilFunc(oe,zi,rn),Y=oe,K=zi,_t=rn)},setOp:function(oe,zi,rn){(gt!==oe||Ht!==zi||we!==rn)&&(s.stencilOp(oe,zi,rn),gt=oe,Ht=zi,we=rn)},setLocked:function(oe){z=oe},setClear:function(oe){Ve!==oe&&(s.clearStencil(oe),Ve=oe)},reset:function(){z=!1,ut=null,Y=null,K=null,_t=null,gt=null,Ht=null,we=null,Ve=null}}}const r=new e,o=new i,a=new n,l=new WeakMap,c=new WeakMap;let h={},u={},d=new WeakMap,m=[],v=null,g=!1,f=null,p=null,y=null,x=null,_=null,S=null,E=null,w=new ft(0,0,0),P=0,M=!1,b=null,C=null,L=null,D=null,U=null;const N=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let B=!1,G=0;const F=s.getParameter(s.VERSION);F.indexOf("WebGL")!==-1?(G=parseFloat(/^WebGL (\d)/.exec(F)[1]),B=G>=1):F.indexOf("OpenGL ES")!==-1&&(G=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),B=G>=2);let Z=null,J={};const et=s.getParameter(s.SCISSOR_BOX),vt=s.getParameter(s.VIEWPORT),Lt=new te().fromArray(et),q=new te().fromArray(vt);function tt(z,ut,Y,K){const _t=new Uint8Array(4),gt=s.createTexture();s.bindTexture(z,gt),s.texParameteri(z,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(z,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Ht=0;Ht<Y;Ht++)z===s.TEXTURE_3D||z===s.TEXTURE_2D_ARRAY?s.texImage3D(ut,0,s.RGBA,1,1,K,0,s.RGBA,s.UNSIGNED_BYTE,_t):s.texImage2D(ut+Ht,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,_t);return gt}const ht={};ht[s.TEXTURE_2D]=tt(s.TEXTURE_2D,s.TEXTURE_2D,1),ht[s.TEXTURE_CUBE_MAP]=tt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),ht[s.TEXTURE_2D_ARRAY]=tt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),ht[s.TEXTURE_3D]=tt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),it(s.DEPTH_TEST),o.setFunc(er),zt(!1),jt(ah),it(s.CULL_FACE),O(yn);function it(z){h[z]!==!0&&(s.enable(z),h[z]=!0)}function rt(z){h[z]!==!1&&(s.disable(z),h[z]=!1)}function lt(z,ut){return u[z]!==ut?(s.bindFramebuffer(z,ut),u[z]=ut,z===s.DRAW_FRAMEBUFFER&&(u[s.FRAMEBUFFER]=ut),z===s.FRAMEBUFFER&&(u[s.DRAW_FRAMEBUFFER]=ut),!0):!1}function xt(z,ut){let Y=m,K=!1;if(z){Y=d.get(ut),Y===void 0&&(Y=[],d.set(ut,Y));const _t=z.textures;if(Y.length!==_t.length||Y[0]!==s.COLOR_ATTACHMENT0){for(let gt=0,Ht=_t.length;gt<Ht;gt++)Y[gt]=s.COLOR_ATTACHMENT0+gt;Y.length=_t.length,K=!0}}else Y[0]!==s.BACK&&(Y[0]=s.BACK,K=!0);K&&s.drawBuffers(Y)}function Vt(z){return v!==z?(s.useProgram(z),v=z,!0):!1}const Yt={[os]:s.FUNC_ADD,[Kf]:s.FUNC_SUBTRACT,[Zf]:s.FUNC_REVERSE_SUBTRACT};Yt[Jf]=s.MIN,Yt[Qf]=s.MAX;const It={[tp]:s.ZERO,[ep]:s.ONE,[ip]:s.SRC_COLOR,[cl]:s.SRC_ALPHA,[lp]:s.SRC_ALPHA_SATURATE,[ap]:s.DST_COLOR,[sp]:s.DST_ALPHA,[np]:s.ONE_MINUS_SRC_COLOR,[hl]:s.ONE_MINUS_SRC_ALPHA,[op]:s.ONE_MINUS_DST_COLOR,[rp]:s.ONE_MINUS_DST_ALPHA,[cp]:s.CONSTANT_COLOR,[hp]:s.ONE_MINUS_CONSTANT_COLOR,[up]:s.CONSTANT_ALPHA,[dp]:s.ONE_MINUS_CONSTANT_ALPHA};function O(z,ut,Y,K,_t,gt,Ht,we,Ve,oe){if(z===yn){g===!0&&(rt(s.BLEND),g=!1);return}if(g===!1&&(it(s.BLEND),g=!0),z!==$f){if(z!==f||oe!==M){if((p!==os||_!==os)&&(s.blendEquation(s.FUNC_ADD),p=os,_=os),oe)switch(z){case Ys:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case pe:s.blendFunc(s.ONE,s.ONE);break;case oh:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case lh:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",z);break}else switch(z){case Ys:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case pe:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case oh:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case lh:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",z);break}y=null,x=null,S=null,E=null,w.set(0,0,0),P=0,f=z,M=oe}return}_t=_t||ut,gt=gt||Y,Ht=Ht||K,(ut!==p||_t!==_)&&(s.blendEquationSeparate(Yt[ut],Yt[_t]),p=ut,_=_t),(Y!==y||K!==x||gt!==S||Ht!==E)&&(s.blendFuncSeparate(It[Y],It[K],It[gt],It[Ht]),y=Y,x=K,S=gt,E=Ht),(we.equals(w)===!1||Ve!==P)&&(s.blendColor(we.r,we.g,we.b,Ve),w.copy(we),P=Ve),f=z,M=!1}function ve(z,ut){z.side===Ne?rt(s.CULL_FACE):it(s.CULL_FACE);let Y=z.side===Ke;ut&&(Y=!Y),zt(Y),z.blending===Ys&&z.transparent===!1?O(yn):O(z.blending,z.blendEquation,z.blendSrc,z.blendDst,z.blendEquationAlpha,z.blendSrcAlpha,z.blendDstAlpha,z.blendColor,z.blendAlpha,z.premultipliedAlpha),o.setFunc(z.depthFunc),o.setTest(z.depthTest),o.setMask(z.depthWrite),r.setMask(z.colorWrite);const K=z.stencilWrite;a.setTest(K),K&&(a.setMask(z.stencilWriteMask),a.setFunc(z.stencilFunc,z.stencilRef,z.stencilFuncMask),a.setOp(z.stencilFail,z.stencilZFail,z.stencilZPass)),$t(z.polygonOffset,z.polygonOffsetFactor,z.polygonOffsetUnits),z.alphaToCoverage===!0?it(s.SAMPLE_ALPHA_TO_COVERAGE):rt(s.SAMPLE_ALPHA_TO_COVERAGE)}function zt(z){b!==z&&(z?s.frontFace(s.CW):s.frontFace(s.CCW),b=z)}function jt(z){z!==Xf?(it(s.CULL_FACE),z!==C&&(z===ah?s.cullFace(s.BACK):z===qf?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):rt(s.CULL_FACE),C=z}function At(z){z!==L&&(B&&s.lineWidth(z),L=z)}function $t(z,ut,Y){z?(it(s.POLYGON_OFFSET_FILL),(D!==ut||U!==Y)&&(s.polygonOffset(ut,Y),D=ut,U=Y)):rt(s.POLYGON_OFFSET_FILL)}function at(z){z?it(s.SCISSOR_TEST):rt(s.SCISSOR_TEST)}function R(z){z===void 0&&(z=s.TEXTURE0+N-1),Z!==z&&(s.activeTexture(z),Z=z)}function T(z,ut,Y){Y===void 0&&(Z===null?Y=s.TEXTURE0+N-1:Y=Z);let K=J[Y];K===void 0&&(K={type:void 0,texture:void 0},J[Y]=K),(K.type!==z||K.texture!==ut)&&(Z!==Y&&(s.activeTexture(Y),Z=Y),s.bindTexture(z,ut||ht[z]),K.type=z,K.texture=ut)}function V(){const z=J[Z];z!==void 0&&z.type!==void 0&&(s.bindTexture(z.type,null),z.type=void 0,z.texture=void 0)}function $(){try{s.compressedTexImage2D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Q(){try{s.compressedTexImage3D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function j(){try{s.texSubImage2D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Et(){try{s.texSubImage3D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function ct(){try{s.compressedTexSubImage2D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function yt(){try{s.compressedTexSubImage3D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Kt(){try{s.texStorage2D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function nt(){try{s.texStorage3D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function St(){try{s.texImage2D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Ot(){try{s.texImage3D(...arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Ft(z){Lt.equals(z)===!1&&(s.scissor(z.x,z.y,z.z,z.w),Lt.copy(z))}function wt(z){q.equals(z)===!1&&(s.viewport(z.x,z.y,z.z,z.w),q.copy(z))}function Jt(z,ut){let Y=c.get(ut);Y===void 0&&(Y=new WeakMap,c.set(ut,Y));let K=Y.get(z);K===void 0&&(K=s.getUniformBlockIndex(ut,z.name),Y.set(z,K))}function Wt(z,ut){const K=c.get(ut).get(z);l.get(ut)!==K&&(s.uniformBlockBinding(ut,K,z.__bindingPointIndex),l.set(ut,K))}function fe(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),o.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},Z=null,J={},u={},d=new WeakMap,m=[],v=null,g=!1,f=null,p=null,y=null,x=null,_=null,S=null,E=null,w=new ft(0,0,0),P=0,M=!1,b=null,C=null,L=null,D=null,U=null,Lt.set(0,0,s.canvas.width,s.canvas.height),q.set(0,0,s.canvas.width,s.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:it,disable:rt,bindFramebuffer:lt,drawBuffers:xt,useProgram:Vt,setBlending:O,setMaterial:ve,setFlipSided:zt,setCullFace:jt,setLineWidth:At,setPolygonOffset:$t,setScissorTest:at,activeTexture:R,bindTexture:T,unbindTexture:V,compressedTexImage2D:$,compressedTexImage3D:Q,texImage2D:St,texImage3D:Ot,updateUBOMapping:Jt,uniformBlockBinding:Wt,texStorage2D:Kt,texStorage3D:nt,texSubImage2D:j,texSubImage3D:Et,compressedTexSubImage2D:ct,compressedTexSubImage3D:yt,scissor:Ft,viewport:wt,reset:fe}}function r1(s,t,e,i,n,r,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new mt,h=new WeakMap;let u;const d=new WeakMap;let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function v(R,T){return m?new OffscreenCanvas(R,T):$a("canvas")}function g(R,T,V){let $=1;const Q=at(R);if((Q.width>V||Q.height>V)&&($=V/Math.max(Q.width,Q.height)),$<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){const j=Math.floor($*Q.width),Et=Math.floor($*Q.height);u===void 0&&(u=v(j,Et));const ct=T?v(j,Et):u;return ct.width=j,ct.height=Et,ct.getContext("2d").drawImage(R,0,0,j,Et),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+j+"x"+Et+")."),ct}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),R;return R}function f(R){return R.generateMipmaps}function p(R){s.generateMipmap(R)}function y(R){return R.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?s.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function x(R,T,V,$,Q=!1){if(R!==null){if(s[R]!==void 0)return s[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let j=T;if(T===s.RED&&(V===s.FLOAT&&(j=s.R32F),V===s.HALF_FLOAT&&(j=s.R16F),V===s.UNSIGNED_BYTE&&(j=s.R8)),T===s.RED_INTEGER&&(V===s.UNSIGNED_BYTE&&(j=s.R8UI),V===s.UNSIGNED_SHORT&&(j=s.R16UI),V===s.UNSIGNED_INT&&(j=s.R32UI),V===s.BYTE&&(j=s.R8I),V===s.SHORT&&(j=s.R16I),V===s.INT&&(j=s.R32I)),T===s.RG&&(V===s.FLOAT&&(j=s.RG32F),V===s.HALF_FLOAT&&(j=s.RG16F),V===s.UNSIGNED_BYTE&&(j=s.RG8)),T===s.RG_INTEGER&&(V===s.UNSIGNED_BYTE&&(j=s.RG8UI),V===s.UNSIGNED_SHORT&&(j=s.RG16UI),V===s.UNSIGNED_INT&&(j=s.RG32UI),V===s.BYTE&&(j=s.RG8I),V===s.SHORT&&(j=s.RG16I),V===s.INT&&(j=s.RG32I)),T===s.RGB_INTEGER&&(V===s.UNSIGNED_BYTE&&(j=s.RGB8UI),V===s.UNSIGNED_SHORT&&(j=s.RGB16UI),V===s.UNSIGNED_INT&&(j=s.RGB32UI),V===s.BYTE&&(j=s.RGB8I),V===s.SHORT&&(j=s.RGB16I),V===s.INT&&(j=s.RGB32I)),T===s.RGBA_INTEGER&&(V===s.UNSIGNED_BYTE&&(j=s.RGBA8UI),V===s.UNSIGNED_SHORT&&(j=s.RGBA16UI),V===s.UNSIGNED_INT&&(j=s.RGBA32UI),V===s.BYTE&&(j=s.RGBA8I),V===s.SHORT&&(j=s.RGBA16I),V===s.INT&&(j=s.RGBA32I)),T===s.RGB&&V===s.UNSIGNED_INT_5_9_9_9_REV&&(j=s.RGB9_E5),T===s.RGBA){const Et=Q?Ya:ie.getTransfer($);V===s.FLOAT&&(j=s.RGBA32F),V===s.HALF_FLOAT&&(j=s.RGBA16F),V===s.UNSIGNED_BYTE&&(j=Et===ce?s.SRGB8_ALPHA8:s.RGBA8),V===s.UNSIGNED_SHORT_4_4_4_4&&(j=s.RGBA4),V===s.UNSIGNED_SHORT_5_5_5_1&&(j=s.RGB5_A1)}return(j===s.R16F||j===s.R32F||j===s.RG16F||j===s.RG32F||j===s.RGBA16F||j===s.RGBA32F)&&t.get("EXT_color_buffer_float"),j}function _(R,T){let V;return R?T===null||T===vs||T===sr?V=s.DEPTH24_STENCIL8:T===_n?V=s.DEPTH32F_STENCIL8:T===zr&&(V=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===vs||T===sr?V=s.DEPTH_COMPONENT24:T===_n?V=s.DEPTH_COMPONENT32F:T===zr&&(V=s.DEPTH_COMPONENT16),V}function S(R,T){return f(R)===!0||R.isFramebufferTexture&&R.minFilter!==Ze&&R.minFilter!==bi?Math.log2(Math.max(T.width,T.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?T.mipmaps.length:1}function E(R){const T=R.target;T.removeEventListener("dispose",E),P(T),T.isVideoTexture&&h.delete(T)}function w(R){const T=R.target;T.removeEventListener("dispose",w),b(T)}function P(R){const T=i.get(R);if(T.__webglInit===void 0)return;const V=R.source,$=d.get(V);if($){const Q=$[T.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&M(R),Object.keys($).length===0&&d.delete(V)}i.remove(R)}function M(R){const T=i.get(R);s.deleteTexture(T.__webglTexture);const V=R.source,$=d.get(V);delete $[T.__cacheKey],o.memory.textures--}function b(R){const T=i.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),i.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(T.__webglFramebuffer[$]))for(let Q=0;Q<T.__webglFramebuffer[$].length;Q++)s.deleteFramebuffer(T.__webglFramebuffer[$][Q]);else s.deleteFramebuffer(T.__webglFramebuffer[$]);T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer[$])}else{if(Array.isArray(T.__webglFramebuffer))for(let $=0;$<T.__webglFramebuffer.length;$++)s.deleteFramebuffer(T.__webglFramebuffer[$]);else s.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&s.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let $=0;$<T.__webglColorRenderbuffer.length;$++)T.__webglColorRenderbuffer[$]&&s.deleteRenderbuffer(T.__webglColorRenderbuffer[$]);T.__webglDepthRenderbuffer&&s.deleteRenderbuffer(T.__webglDepthRenderbuffer)}const V=R.textures;for(let $=0,Q=V.length;$<Q;$++){const j=i.get(V[$]);j.__webglTexture&&(s.deleteTexture(j.__webglTexture),o.memory.textures--),i.remove(V[$])}i.remove(R)}let C=0;function L(){C=0}function D(){const R=C;return R>=n.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+n.maxTextures),C+=1,R}function U(R){const T=[];return T.push(R.wrapS),T.push(R.wrapT),T.push(R.wrapR||0),T.push(R.magFilter),T.push(R.minFilter),T.push(R.anisotropy),T.push(R.internalFormat),T.push(R.format),T.push(R.type),T.push(R.generateMipmaps),T.push(R.premultiplyAlpha),T.push(R.flipY),T.push(R.unpackAlignment),T.push(R.colorSpace),T.join()}function N(R,T){const V=i.get(R);if(R.isVideoTexture&&At(R),R.isRenderTargetTexture===!1&&R.version>0&&V.__version!==R.version){const $=R.image;if($===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if($.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{q(V,R,T);return}}e.bindTexture(s.TEXTURE_2D,V.__webglTexture,s.TEXTURE0+T)}function B(R,T){const V=i.get(R);if(R.version>0&&V.__version!==R.version){q(V,R,T);return}e.bindTexture(s.TEXTURE_2D_ARRAY,V.__webglTexture,s.TEXTURE0+T)}function G(R,T){const V=i.get(R);if(R.version>0&&V.__version!==R.version){q(V,R,T);return}e.bindTexture(s.TEXTURE_3D,V.__webglTexture,s.TEXTURE0+T)}function F(R,T){const V=i.get(R);if(R.version>0&&V.__version!==R.version){tt(V,R,T);return}e.bindTexture(s.TEXTURE_CUBE_MAP,V.__webglTexture,s.TEXTURE0+T)}const Z={[qa]:s.REPEAT,[cs]:s.CLAMP_TO_EDGE,[yl]:s.MIRRORED_REPEAT},J={[Ze]:s.NEAREST,[Mp]:s.NEAREST_MIPMAP_NEAREST,[ia]:s.NEAREST_MIPMAP_LINEAR,[bi]:s.LINEAR,[xo]:s.LINEAR_MIPMAP_NEAREST,[hs]:s.LINEAR_MIPMAP_LINEAR},et={[Tp]:s.NEVER,[Dp]:s.ALWAYS,[Ep]:s.LESS,[ed]:s.LEQUAL,[Ap]:s.EQUAL,[Rp]:s.GEQUAL,[Cp]:s.GREATER,[Pp]:s.NOTEQUAL};function vt(R,T){if(T.type===_n&&t.has("OES_texture_float_linear")===!1&&(T.magFilter===bi||T.magFilter===xo||T.magFilter===ia||T.magFilter===hs||T.minFilter===bi||T.minFilter===xo||T.minFilter===ia||T.minFilter===hs)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(R,s.TEXTURE_WRAP_S,Z[T.wrapS]),s.texParameteri(R,s.TEXTURE_WRAP_T,Z[T.wrapT]),(R===s.TEXTURE_3D||R===s.TEXTURE_2D_ARRAY)&&s.texParameteri(R,s.TEXTURE_WRAP_R,Z[T.wrapR]),s.texParameteri(R,s.TEXTURE_MAG_FILTER,J[T.magFilter]),s.texParameteri(R,s.TEXTURE_MIN_FILTER,J[T.minFilter]),T.compareFunction&&(s.texParameteri(R,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(R,s.TEXTURE_COMPARE_FUNC,et[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===Ze||T.minFilter!==ia&&T.minFilter!==hs||T.type===_n&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||i.get(T).__currentAnisotropy){const V=t.get("EXT_texture_filter_anisotropic");s.texParameterf(R,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,n.getMaxAnisotropy())),i.get(T).__currentAnisotropy=T.anisotropy}}}function Lt(R,T){let V=!1;R.__webglInit===void 0&&(R.__webglInit=!0,T.addEventListener("dispose",E));const $=T.source;let Q=d.get($);Q===void 0&&(Q={},d.set($,Q));const j=U(T);if(j!==R.__cacheKey){Q[j]===void 0&&(Q[j]={texture:s.createTexture(),usedTimes:0},o.memory.textures++,V=!0),Q[j].usedTimes++;const Et=Q[R.__cacheKey];Et!==void 0&&(Q[R.__cacheKey].usedTimes--,Et.usedTimes===0&&M(T)),R.__cacheKey=j,R.__webglTexture=Q[j].texture}return V}function q(R,T,V){let $=s.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&($=s.TEXTURE_2D_ARRAY),T.isData3DTexture&&($=s.TEXTURE_3D);const Q=Lt(R,T),j=T.source;e.bindTexture($,R.__webglTexture,s.TEXTURE0+V);const Et=i.get(j);if(j.version!==Et.__version||Q===!0){e.activeTexture(s.TEXTURE0+V);const ct=ie.getPrimaries(ie.workingColorSpace),yt=T.colorSpace===Ln?null:ie.getPrimaries(T.colorSpace),Kt=T.colorSpace===Ln||ct===yt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Kt);let nt=g(T.image,!1,n.maxTextureSize);nt=$t(T,nt);const St=r.convert(T.format,T.colorSpace),Ot=r.convert(T.type);let Ft=x(T.internalFormat,St,Ot,T.colorSpace,T.isVideoTexture);vt($,T);let wt;const Jt=T.mipmaps,Wt=T.isVideoTexture!==!0,fe=Et.__version===void 0||Q===!0,z=j.dataReady,ut=S(T,nt);if(T.isDepthTexture)Ft=_(T.format===rr,T.type),fe&&(Wt?e.texStorage2D(s.TEXTURE_2D,1,Ft,nt.width,nt.height):e.texImage2D(s.TEXTURE_2D,0,Ft,nt.width,nt.height,0,St,Ot,null));else if(T.isDataTexture)if(Jt.length>0){Wt&&fe&&e.texStorage2D(s.TEXTURE_2D,ut,Ft,Jt[0].width,Jt[0].height);for(let Y=0,K=Jt.length;Y<K;Y++)wt=Jt[Y],Wt?z&&e.texSubImage2D(s.TEXTURE_2D,Y,0,0,wt.width,wt.height,St,Ot,wt.data):e.texImage2D(s.TEXTURE_2D,Y,Ft,wt.width,wt.height,0,St,Ot,wt.data);T.generateMipmaps=!1}else Wt?(fe&&e.texStorage2D(s.TEXTURE_2D,ut,Ft,nt.width,nt.height),z&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,nt.width,nt.height,St,Ot,nt.data)):e.texImage2D(s.TEXTURE_2D,0,Ft,nt.width,nt.height,0,St,Ot,nt.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){Wt&&fe&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ut,Ft,Jt[0].width,Jt[0].height,nt.depth);for(let Y=0,K=Jt.length;Y<K;Y++)if(wt=Jt[Y],T.format!==Ui)if(St!==null)if(Wt){if(z)if(T.layerUpdates.size>0){const _t=kh(wt.width,wt.height,T.format,T.type);for(const gt of T.layerUpdates){const Ht=wt.data.subarray(gt*_t/wt.data.BYTES_PER_ELEMENT,(gt+1)*_t/wt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,Y,0,0,gt,wt.width,wt.height,1,St,Ht)}T.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,Y,0,0,0,wt.width,wt.height,nt.depth,St,wt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,Y,Ft,wt.width,wt.height,nt.depth,0,wt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Wt?z&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,Y,0,0,0,wt.width,wt.height,nt.depth,St,Ot,wt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,Y,Ft,wt.width,wt.height,nt.depth,0,St,Ot,wt.data)}else{Wt&&fe&&e.texStorage2D(s.TEXTURE_2D,ut,Ft,Jt[0].width,Jt[0].height);for(let Y=0,K=Jt.length;Y<K;Y++)wt=Jt[Y],T.format!==Ui?St!==null?Wt?z&&e.compressedTexSubImage2D(s.TEXTURE_2D,Y,0,0,wt.width,wt.height,St,wt.data):e.compressedTexImage2D(s.TEXTURE_2D,Y,Ft,wt.width,wt.height,0,wt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Wt?z&&e.texSubImage2D(s.TEXTURE_2D,Y,0,0,wt.width,wt.height,St,Ot,wt.data):e.texImage2D(s.TEXTURE_2D,Y,Ft,wt.width,wt.height,0,St,Ot,wt.data)}else if(T.isDataArrayTexture)if(Wt){if(fe&&e.texStorage3D(s.TEXTURE_2D_ARRAY,ut,Ft,nt.width,nt.height,nt.depth),z)if(T.layerUpdates.size>0){const Y=kh(nt.width,nt.height,T.format,T.type);for(const K of T.layerUpdates){const _t=nt.data.subarray(K*Y/nt.data.BYTES_PER_ELEMENT,(K+1)*Y/nt.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,K,nt.width,nt.height,1,St,Ot,_t)}T.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,nt.width,nt.height,nt.depth,St,Ot,nt.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,Ft,nt.width,nt.height,nt.depth,0,St,Ot,nt.data);else if(T.isData3DTexture)Wt?(fe&&e.texStorage3D(s.TEXTURE_3D,ut,Ft,nt.width,nt.height,nt.depth),z&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,nt.width,nt.height,nt.depth,St,Ot,nt.data)):e.texImage3D(s.TEXTURE_3D,0,Ft,nt.width,nt.height,nt.depth,0,St,Ot,nt.data);else if(T.isFramebufferTexture){if(fe)if(Wt)e.texStorage2D(s.TEXTURE_2D,ut,Ft,nt.width,nt.height);else{let Y=nt.width,K=nt.height;for(let _t=0;_t<ut;_t++)e.texImage2D(s.TEXTURE_2D,_t,Ft,Y,K,0,St,Ot,null),Y>>=1,K>>=1}}else if(Jt.length>0){if(Wt&&fe){const Y=at(Jt[0]);e.texStorage2D(s.TEXTURE_2D,ut,Ft,Y.width,Y.height)}for(let Y=0,K=Jt.length;Y<K;Y++)wt=Jt[Y],Wt?z&&e.texSubImage2D(s.TEXTURE_2D,Y,0,0,St,Ot,wt):e.texImage2D(s.TEXTURE_2D,Y,Ft,St,Ot,wt);T.generateMipmaps=!1}else if(Wt){if(fe){const Y=at(nt);e.texStorage2D(s.TEXTURE_2D,ut,Ft,Y.width,Y.height)}z&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,St,Ot,nt)}else e.texImage2D(s.TEXTURE_2D,0,Ft,St,Ot,nt);f(T)&&p($),Et.__version=j.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function tt(R,T,V){if(T.image.length!==6)return;const $=Lt(R,T),Q=T.source;e.bindTexture(s.TEXTURE_CUBE_MAP,R.__webglTexture,s.TEXTURE0+V);const j=i.get(Q);if(Q.version!==j.__version||$===!0){e.activeTexture(s.TEXTURE0+V);const Et=ie.getPrimaries(ie.workingColorSpace),ct=T.colorSpace===Ln?null:ie.getPrimaries(T.colorSpace),yt=T.colorSpace===Ln||Et===ct?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,yt);const Kt=T.isCompressedTexture||T.image[0].isCompressedTexture,nt=T.image[0]&&T.image[0].isDataTexture,St=[];for(let K=0;K<6;K++)!Kt&&!nt?St[K]=g(T.image[K],!0,n.maxCubemapSize):St[K]=nt?T.image[K].image:T.image[K],St[K]=$t(T,St[K]);const Ot=St[0],Ft=r.convert(T.format,T.colorSpace),wt=r.convert(T.type),Jt=x(T.internalFormat,Ft,wt,T.colorSpace),Wt=T.isVideoTexture!==!0,fe=j.__version===void 0||$===!0,z=Q.dataReady;let ut=S(T,Ot);vt(s.TEXTURE_CUBE_MAP,T);let Y;if(Kt){Wt&&fe&&e.texStorage2D(s.TEXTURE_CUBE_MAP,ut,Jt,Ot.width,Ot.height);for(let K=0;K<6;K++){Y=St[K].mipmaps;for(let _t=0;_t<Y.length;_t++){const gt=Y[_t];T.format!==Ui?Ft!==null?Wt?z&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,_t,0,0,gt.width,gt.height,Ft,gt.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,_t,Jt,gt.width,gt.height,0,gt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Wt?z&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,_t,0,0,gt.width,gt.height,Ft,wt,gt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,_t,Jt,gt.width,gt.height,0,Ft,wt,gt.data)}}}else{if(Y=T.mipmaps,Wt&&fe){Y.length>0&&ut++;const K=at(St[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,ut,Jt,K.width,K.height)}for(let K=0;K<6;K++)if(nt){Wt?z&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,St[K].width,St[K].height,Ft,wt,St[K].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,Jt,St[K].width,St[K].height,0,Ft,wt,St[K].data);for(let _t=0;_t<Y.length;_t++){const Ht=Y[_t].image[K].image;Wt?z&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,_t+1,0,0,Ht.width,Ht.height,Ft,wt,Ht.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,_t+1,Jt,Ht.width,Ht.height,0,Ft,wt,Ht.data)}}else{Wt?z&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,Ft,wt,St[K]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,Jt,Ft,wt,St[K]);for(let _t=0;_t<Y.length;_t++){const gt=Y[_t];Wt?z&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,_t+1,0,0,Ft,wt,gt.image[K]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+K,_t+1,Jt,Ft,wt,gt.image[K])}}}f(T)&&p(s.TEXTURE_CUBE_MAP),j.__version=Q.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function ht(R,T,V,$,Q,j){const Et=r.convert(V.format,V.colorSpace),ct=r.convert(V.type),yt=x(V.internalFormat,Et,ct,V.colorSpace),Kt=i.get(T),nt=i.get(V);if(nt.__renderTarget=T,!Kt.__hasExternalTextures){const St=Math.max(1,T.width>>j),Ot=Math.max(1,T.height>>j);Q===s.TEXTURE_3D||Q===s.TEXTURE_2D_ARRAY?e.texImage3D(Q,j,yt,St,Ot,T.depth,0,Et,ct,null):e.texImage2D(Q,j,yt,St,Ot,0,Et,ct,null)}e.bindFramebuffer(s.FRAMEBUFFER,R),jt(T)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,$,Q,nt.__webglTexture,0,zt(T)):(Q===s.TEXTURE_2D||Q>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,$,Q,nt.__webglTexture,j),e.bindFramebuffer(s.FRAMEBUFFER,null)}function it(R,T,V){if(s.bindRenderbuffer(s.RENDERBUFFER,R),T.depthBuffer){const $=T.depthTexture,Q=$&&$.isDepthTexture?$.type:null,j=_(T.stencilBuffer,Q),Et=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ct=zt(T);jt(T)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ct,j,T.width,T.height):V?s.renderbufferStorageMultisample(s.RENDERBUFFER,ct,j,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,j,T.width,T.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,Et,s.RENDERBUFFER,R)}else{const $=T.textures;for(let Q=0;Q<$.length;Q++){const j=$[Q],Et=r.convert(j.format,j.colorSpace),ct=r.convert(j.type),yt=x(j.internalFormat,Et,ct,j.colorSpace),Kt=zt(T);V&&jt(T)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,Kt,yt,T.width,T.height):jt(T)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Kt,yt,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,yt,T.width,T.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function rt(R,T){if(T&&T.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,R),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const $=i.get(T.depthTexture);$.__renderTarget=T,(!$.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),N(T.depthTexture,0);const Q=$.__webglTexture,j=zt(T);if(T.depthTexture.format===js)jt(T)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,Q,0,j):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,Q,0);else if(T.depthTexture.format===rr)jt(T)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,Q,0,j):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,Q,0);else throw new Error("Unknown depthTexture format")}function lt(R){const T=i.get(R),V=R.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==R.depthTexture){const $=R.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),$){const Q=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,$.removeEventListener("dispose",Q)};$.addEventListener("dispose",Q),T.__depthDisposeCallback=Q}T.__boundDepthTexture=$}if(R.depthTexture&&!T.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");rt(T.__webglFramebuffer,R)}else if(V){T.__webglDepthbuffer=[];for(let $=0;$<6;$++)if(e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[$]),T.__webglDepthbuffer[$]===void 0)T.__webglDepthbuffer[$]=s.createRenderbuffer(),it(T.__webglDepthbuffer[$],R,!1);else{const Q=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,j=T.__webglDepthbuffer[$];s.bindRenderbuffer(s.RENDERBUFFER,j),s.framebufferRenderbuffer(s.FRAMEBUFFER,Q,s.RENDERBUFFER,j)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=s.createRenderbuffer(),it(T.__webglDepthbuffer,R,!1);else{const $=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Q=T.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,Q),s.framebufferRenderbuffer(s.FRAMEBUFFER,$,s.RENDERBUFFER,Q)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function xt(R,T,V){const $=i.get(R);T!==void 0&&ht($.__webglFramebuffer,R,R.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),V!==void 0&&lt(R)}function Vt(R){const T=R.texture,V=i.get(R),$=i.get(T);R.addEventListener("dispose",w);const Q=R.textures,j=R.isWebGLCubeRenderTarget===!0,Et=Q.length>1;if(Et||($.__webglTexture===void 0&&($.__webglTexture=s.createTexture()),$.__version=T.version,o.memory.textures++),j){V.__webglFramebuffer=[];for(let ct=0;ct<6;ct++)if(T.mipmaps&&T.mipmaps.length>0){V.__webglFramebuffer[ct]=[];for(let yt=0;yt<T.mipmaps.length;yt++)V.__webglFramebuffer[ct][yt]=s.createFramebuffer()}else V.__webglFramebuffer[ct]=s.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){V.__webglFramebuffer=[];for(let ct=0;ct<T.mipmaps.length;ct++)V.__webglFramebuffer[ct]=s.createFramebuffer()}else V.__webglFramebuffer=s.createFramebuffer();if(Et)for(let ct=0,yt=Q.length;ct<yt;ct++){const Kt=i.get(Q[ct]);Kt.__webglTexture===void 0&&(Kt.__webglTexture=s.createTexture(),o.memory.textures++)}if(R.samples>0&&jt(R)===!1){V.__webglMultisampledFramebuffer=s.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let ct=0;ct<Q.length;ct++){const yt=Q[ct];V.__webglColorRenderbuffer[ct]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,V.__webglColorRenderbuffer[ct]);const Kt=r.convert(yt.format,yt.colorSpace),nt=r.convert(yt.type),St=x(yt.internalFormat,Kt,nt,yt.colorSpace,R.isXRRenderTarget===!0),Ot=zt(R);s.renderbufferStorageMultisample(s.RENDERBUFFER,Ot,St,R.width,R.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ct,s.RENDERBUFFER,V.__webglColorRenderbuffer[ct])}s.bindRenderbuffer(s.RENDERBUFFER,null),R.depthBuffer&&(V.__webglDepthRenderbuffer=s.createRenderbuffer(),it(V.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(j){e.bindTexture(s.TEXTURE_CUBE_MAP,$.__webglTexture),vt(s.TEXTURE_CUBE_MAP,T);for(let ct=0;ct<6;ct++)if(T.mipmaps&&T.mipmaps.length>0)for(let yt=0;yt<T.mipmaps.length;yt++)ht(V.__webglFramebuffer[ct][yt],R,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ct,yt);else ht(V.__webglFramebuffer[ct],R,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ct,0);f(T)&&p(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Et){for(let ct=0,yt=Q.length;ct<yt;ct++){const Kt=Q[ct],nt=i.get(Kt);e.bindTexture(s.TEXTURE_2D,nt.__webglTexture),vt(s.TEXTURE_2D,Kt),ht(V.__webglFramebuffer,R,Kt,s.COLOR_ATTACHMENT0+ct,s.TEXTURE_2D,0),f(Kt)&&p(s.TEXTURE_2D)}e.unbindTexture()}else{let ct=s.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(ct=R.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(ct,$.__webglTexture),vt(ct,T),T.mipmaps&&T.mipmaps.length>0)for(let yt=0;yt<T.mipmaps.length;yt++)ht(V.__webglFramebuffer[yt],R,T,s.COLOR_ATTACHMENT0,ct,yt);else ht(V.__webglFramebuffer,R,T,s.COLOR_ATTACHMENT0,ct,0);f(T)&&p(ct),e.unbindTexture()}R.depthBuffer&&lt(R)}function Yt(R){const T=R.textures;for(let V=0,$=T.length;V<$;V++){const Q=T[V];if(f(Q)){const j=y(R),Et=i.get(Q).__webglTexture;e.bindTexture(j,Et),p(j),e.unbindTexture()}}}const It=[],O=[];function ve(R){if(R.samples>0){if(jt(R)===!1){const T=R.textures,V=R.width,$=R.height;let Q=s.COLOR_BUFFER_BIT;const j=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Et=i.get(R),ct=T.length>1;if(ct)for(let yt=0;yt<T.length;yt++)e.bindFramebuffer(s.FRAMEBUFFER,Et.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+yt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,Et.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+yt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,Et.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Et.__webglFramebuffer);for(let yt=0;yt<T.length;yt++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(Q|=s.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(Q|=s.STENCIL_BUFFER_BIT)),ct){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,Et.__webglColorRenderbuffer[yt]);const Kt=i.get(T[yt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Kt,0)}s.blitFramebuffer(0,0,V,$,0,0,V,$,Q,s.NEAREST),l===!0&&(It.length=0,O.length=0,It.push(s.COLOR_ATTACHMENT0+yt),R.depthBuffer&&R.resolveDepthBuffer===!1&&(It.push(j),O.push(j),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,O)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,It))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),ct)for(let yt=0;yt<T.length;yt++){e.bindFramebuffer(s.FRAMEBUFFER,Et.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+yt,s.RENDERBUFFER,Et.__webglColorRenderbuffer[yt]);const Kt=i.get(T[yt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,Et.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+yt,s.TEXTURE_2D,Kt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Et.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&l){const T=R.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[T])}}}function zt(R){return Math.min(n.maxSamples,R.samples)}function jt(R){const T=i.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function At(R){const T=o.render.frame;h.get(R)!==T&&(h.set(R,T),R.update())}function $t(R,T){const V=R.colorSpace,$=R.format,Q=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||V!==ar&&V!==Ln&&(ie.getTransfer(V)===ce?($!==Ui||Q!==bn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),T}function at(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=D,this.resetTextureUnits=L,this.setTexture2D=N,this.setTexture2DArray=B,this.setTexture3D=G,this.setTextureCube=F,this.rebindTextures=xt,this.setupRenderTarget=Vt,this.updateRenderTargetMipmap=Yt,this.updateMultisampleRenderTarget=ve,this.setupDepthRenderbuffer=lt,this.setupFrameBufferTexture=ht,this.useMultisampledRTT=jt}function a1(s,t){function e(i,n=Ln){let r;const o=ie.getTransfer(n);if(i===bn)return s.UNSIGNED_BYTE;if(i===mc)return s.UNSIGNED_SHORT_4_4_4_4;if(i===gc)return s.UNSIGNED_SHORT_5_5_5_1;if(i===Yu)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===Xu)return s.BYTE;if(i===qu)return s.SHORT;if(i===zr)return s.UNSIGNED_SHORT;if(i===pc)return s.INT;if(i===vs)return s.UNSIGNED_INT;if(i===_n)return s.FLOAT;if(i===en)return s.HALF_FLOAT;if(i===ju)return s.ALPHA;if(i===$u)return s.RGB;if(i===Ui)return s.RGBA;if(i===Ku)return s.LUMINANCE;if(i===Zu)return s.LUMINANCE_ALPHA;if(i===js)return s.DEPTH_COMPONENT;if(i===rr)return s.DEPTH_STENCIL;if(i===vc)return s.RED;if(i===_c)return s.RED_INTEGER;if(i===Ju)return s.RG;if(i===xc)return s.RG_INTEGER;if(i===yc)return s.RGBA_INTEGER;if(i===Oa||i===Ua||i===Fa||i===Na)if(o===ce)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Oa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Ua)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Fa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Na)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Oa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Ua)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Fa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Na)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Ml||i===bl||i===Sl||i===wl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Ml)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===bl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Sl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===wl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Tl||i===El||i===Al)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Tl||i===El)return o===ce?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Al)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Cl||i===Pl||i===Rl||i===Dl||i===Ll||i===Il||i===Ol||i===Ul||i===Fl||i===Nl||i===Bl||i===zl||i===kl||i===Gl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Cl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Pl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Rl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Dl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ll)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Il)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ol)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Ul)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Fl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Nl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Bl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===zl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===kl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Gl)return o===ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Ba||i===Hl||i===Vl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===Ba)return o===ce?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Hl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Vl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Qu||i===Wl||i===Xl||i===ql)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===Ba)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Wl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Xl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===ql)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===sr?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:e}}const o1=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,l1=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class c1{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,i){if(this.texture===null){const n=new ni,r=t.properties.get(n);r.__webglTexture=e.texture,(e.depthNear!==i.depthNear||e.depthFar!==i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new Dt({vertexShader:o1,fragmentShader:l1,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new bt(new je(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class h1 extends xs{constructor(t,e){super();const i=this;let n=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,d=null,m=null,v=null;const g=new c1,f=e.getContextAttributes();let p=null,y=null;const x=[],_=[],S=new mt;let E=null;const w=new yi;w.viewport=new te;const P=new yi;P.viewport=new te;const M=[w,P],b=new Pm;let C=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let tt=x[q];return tt===void 0&&(tt=new zo,x[q]=tt),tt.getTargetRaySpace()},this.getControllerGrip=function(q){let tt=x[q];return tt===void 0&&(tt=new zo,x[q]=tt),tt.getGripSpace()},this.getHand=function(q){let tt=x[q];return tt===void 0&&(tt=new zo,x[q]=tt),tt.getHandSpace()};function D(q){const tt=_.indexOf(q.inputSource);if(tt===-1)return;const ht=x[tt];ht!==void 0&&(ht.update(q.inputSource,q.frame,c||o),ht.dispatchEvent({type:q.type,data:q.inputSource}))}function U(){n.removeEventListener("select",D),n.removeEventListener("selectstart",D),n.removeEventListener("selectend",D),n.removeEventListener("squeeze",D),n.removeEventListener("squeezestart",D),n.removeEventListener("squeezeend",D),n.removeEventListener("end",U),n.removeEventListener("inputsourceschange",N);for(let q=0;q<x.length;q++){const tt=_[q];tt!==null&&(_[q]=null,x[q].disconnect(tt))}C=null,L=null,g.reset(),t.setRenderTarget(p),m=null,d=null,u=null,n=null,y=null,Lt.stop(),i.isPresenting=!1,t.setPixelRatio(E),t.setSize(S.width,S.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){a=q,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return d!==null?d:m},this.getBinding=function(){return u},this.getFrame=function(){return v},this.getSession=function(){return n},this.setSession=async function(q){if(n=q,n!==null){if(p=t.getRenderTarget(),n.addEventListener("select",D),n.addEventListener("selectstart",D),n.addEventListener("selectend",D),n.addEventListener("squeeze",D),n.addEventListener("squeezestart",D),n.addEventListener("squeezeend",D),n.addEventListener("end",U),n.addEventListener("inputsourceschange",N),f.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(S),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let ht=null,it=null,rt=null;f.depth&&(rt=f.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,ht=f.stencil?rr:js,it=f.stencil?sr:vs);const lt={colorFormat:e.RGBA8,depthFormat:rt,scaleFactor:r};u=new XRWebGLBinding(n,e),d=u.createProjectionLayer(lt),n.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),y=new Bi(d.textureWidth,d.textureHeight,{format:Ui,type:bn,depthTexture:new ud(d.textureWidth,d.textureHeight,it,void 0,void 0,void 0,void 0,void 0,void 0,ht),stencilBuffer:f.stencil,colorSpace:t.outputColorSpace,samples:f.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const ht={antialias:f.antialias,alpha:!0,depth:f.depth,stencil:f.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(n,e,ht),n.updateRenderState({baseLayer:m}),t.setPixelRatio(1),t.setSize(m.framebufferWidth,m.framebufferHeight,!1),y=new Bi(m.framebufferWidth,m.framebufferHeight,{format:Ui,type:bn,colorSpace:t.outputColorSpace,stencilBuffer:f.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await n.requestReferenceSpace(a),Lt.setContext(n),Lt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function N(q){for(let tt=0;tt<q.removed.length;tt++){const ht=q.removed[tt],it=_.indexOf(ht);it>=0&&(_[it]=null,x[it].disconnect(ht))}for(let tt=0;tt<q.added.length;tt++){const ht=q.added[tt];let it=_.indexOf(ht);if(it===-1){for(let lt=0;lt<x.length;lt++)if(lt>=_.length){_.push(ht),it=lt;break}else if(_[lt]===null){_[lt]=ht,it=lt;break}if(it===-1)break}const rt=x[it];rt&&rt.connect(ht)}}const B=new I,G=new I;function F(q,tt,ht){B.setFromMatrixPosition(tt.matrixWorld),G.setFromMatrixPosition(ht.matrixWorld);const it=B.distanceTo(G),rt=tt.projectionMatrix.elements,lt=ht.projectionMatrix.elements,xt=rt[14]/(rt[10]-1),Vt=rt[14]/(rt[10]+1),Yt=(rt[9]+1)/rt[5],It=(rt[9]-1)/rt[5],O=(rt[8]-1)/rt[0],ve=(lt[8]+1)/lt[0],zt=xt*O,jt=xt*ve,At=it/(-O+ve),$t=At*-O;if(tt.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX($t),q.translateZ(At),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),rt[10]===-1)q.projectionMatrix.copy(tt.projectionMatrix),q.projectionMatrixInverse.copy(tt.projectionMatrixInverse);else{const at=xt+At,R=Vt+At,T=zt-$t,V=jt+(it-$t),$=Yt*Vt/R*at,Q=It*Vt/R*at;q.projectionMatrix.makePerspective(T,V,$,Q,at,R),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function Z(q,tt){tt===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(tt.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(n===null)return;let tt=q.near,ht=q.far;g.texture!==null&&(g.depthNear>0&&(tt=g.depthNear),g.depthFar>0&&(ht=g.depthFar)),b.near=P.near=w.near=tt,b.far=P.far=w.far=ht,(C!==b.near||L!==b.far)&&(n.updateRenderState({depthNear:b.near,depthFar:b.far}),C=b.near,L=b.far),w.layers.mask=q.layers.mask|2,P.layers.mask=q.layers.mask|4,b.layers.mask=w.layers.mask|P.layers.mask;const it=q.parent,rt=b.cameras;Z(b,it);for(let lt=0;lt<rt.length;lt++)Z(rt[lt],it);rt.length===2?F(b,w,P):b.projectionMatrix.copy(w.projectionMatrix),J(q,b,it)};function J(q,tt,ht){ht===null?q.matrix.copy(tt.matrixWorld):(q.matrix.copy(ht.matrixWorld),q.matrix.invert(),q.matrix.multiply(tt.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(tt.projectionMatrix),q.projectionMatrixInverse.copy(tt.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=kr*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return b},this.getFoveation=function(){if(!(d===null&&m===null))return l},this.setFoveation=function(q){l=q,d!==null&&(d.fixedFoveation=q),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=q)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(b)};let et=null;function vt(q,tt){if(h=tt.getViewerPose(c||o),v=tt,h!==null){const ht=h.views;m!==null&&(t.setRenderTargetFramebuffer(y,m.framebuffer),t.setRenderTarget(y));let it=!1;ht.length!==b.cameras.length&&(b.cameras.length=0,it=!0);for(let xt=0;xt<ht.length;xt++){const Vt=ht[xt];let Yt=null;if(m!==null)Yt=m.getViewport(Vt);else{const O=u.getViewSubImage(d,Vt);Yt=O.viewport,xt===0&&(t.setRenderTargetTextures(y,O.colorTexture,d.ignoreDepthValues?void 0:O.depthStencilTexture),t.setRenderTarget(y))}let It=M[xt];It===void 0&&(It=new yi,It.layers.enable(xt),It.viewport=new te,M[xt]=It),It.matrix.fromArray(Vt.transform.matrix),It.matrix.decompose(It.position,It.quaternion,It.scale),It.projectionMatrix.fromArray(Vt.projectionMatrix),It.projectionMatrixInverse.copy(It.projectionMatrix).invert(),It.viewport.set(Yt.x,Yt.y,Yt.width,Yt.height),xt===0&&(b.matrix.copy(It.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale)),it===!0&&b.cameras.push(It)}const rt=n.enabledFeatures;if(rt&&rt.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&u){const xt=u.getDepthInformation(ht[0]);xt&&xt.isValid&&xt.texture&&g.init(t,xt,n.renderState)}}for(let ht=0;ht<x.length;ht++){const it=_[ht],rt=x[ht];it!==null&&rt!==void 0&&rt.update(it,tt,c||o)}et&&et(q,tt),tt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:tt}),v=null}const Lt=new gd;Lt.setAnimationLoop(vt),this.setAnimationLoop=function(q){et=q},this.dispose=function(){}}}const ts=new Ti,u1=new le;function d1(s,t){function e(f,p){f.matrixAutoUpdate===!0&&f.updateMatrix(),p.value.copy(f.matrix)}function i(f,p){p.color.getRGB(f.fogColor.value,od(s)),p.isFog?(f.fogNear.value=p.near,f.fogFar.value=p.far):p.isFogExp2&&(f.fogDensity.value=p.density)}function n(f,p,y,x,_){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(f,p):p.isMeshToonMaterial?(r(f,p),u(f,p)):p.isMeshPhongMaterial?(r(f,p),h(f,p)):p.isMeshStandardMaterial?(r(f,p),d(f,p),p.isMeshPhysicalMaterial&&m(f,p,_)):p.isMeshMatcapMaterial?(r(f,p),v(f,p)):p.isMeshDepthMaterial?r(f,p):p.isMeshDistanceMaterial?(r(f,p),g(f,p)):p.isMeshNormalMaterial?r(f,p):p.isLineBasicMaterial?(o(f,p),p.isLineDashedMaterial&&a(f,p)):p.isPointsMaterial?l(f,p,y,x):p.isSpriteMaterial?c(f,p):p.isShadowMaterial?(f.color.value.copy(p.color),f.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(f,p){f.opacity.value=p.opacity,p.color&&f.diffuse.value.copy(p.color),p.emissive&&f.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(f.map.value=p.map,e(p.map,f.mapTransform)),p.alphaMap&&(f.alphaMap.value=p.alphaMap,e(p.alphaMap,f.alphaMapTransform)),p.bumpMap&&(f.bumpMap.value=p.bumpMap,e(p.bumpMap,f.bumpMapTransform),f.bumpScale.value=p.bumpScale,p.side===Ke&&(f.bumpScale.value*=-1)),p.normalMap&&(f.normalMap.value=p.normalMap,e(p.normalMap,f.normalMapTransform),f.normalScale.value.copy(p.normalScale),p.side===Ke&&f.normalScale.value.negate()),p.displacementMap&&(f.displacementMap.value=p.displacementMap,e(p.displacementMap,f.displacementMapTransform),f.displacementScale.value=p.displacementScale,f.displacementBias.value=p.displacementBias),p.emissiveMap&&(f.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,f.emissiveMapTransform)),p.specularMap&&(f.specularMap.value=p.specularMap,e(p.specularMap,f.specularMapTransform)),p.alphaTest>0&&(f.alphaTest.value=p.alphaTest);const y=t.get(p),x=y.envMap,_=y.envMapRotation;x&&(f.envMap.value=x,ts.copy(_),ts.x*=-1,ts.y*=-1,ts.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(ts.y*=-1,ts.z*=-1),f.envMapRotation.value.setFromMatrix4(u1.makeRotationFromEuler(ts)),f.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,f.reflectivity.value=p.reflectivity,f.ior.value=p.ior,f.refractionRatio.value=p.refractionRatio),p.lightMap&&(f.lightMap.value=p.lightMap,f.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,f.lightMapTransform)),p.aoMap&&(f.aoMap.value=p.aoMap,f.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,f.aoMapTransform))}function o(f,p){f.diffuse.value.copy(p.color),f.opacity.value=p.opacity,p.map&&(f.map.value=p.map,e(p.map,f.mapTransform))}function a(f,p){f.dashSize.value=p.dashSize,f.totalSize.value=p.dashSize+p.gapSize,f.scale.value=p.scale}function l(f,p,y,x){f.diffuse.value.copy(p.color),f.opacity.value=p.opacity,f.size.value=p.size*y,f.scale.value=x*.5,p.map&&(f.map.value=p.map,e(p.map,f.uvTransform)),p.alphaMap&&(f.alphaMap.value=p.alphaMap,e(p.alphaMap,f.alphaMapTransform)),p.alphaTest>0&&(f.alphaTest.value=p.alphaTest)}function c(f,p){f.diffuse.value.copy(p.color),f.opacity.value=p.opacity,f.rotation.value=p.rotation,p.map&&(f.map.value=p.map,e(p.map,f.mapTransform)),p.alphaMap&&(f.alphaMap.value=p.alphaMap,e(p.alphaMap,f.alphaMapTransform)),p.alphaTest>0&&(f.alphaTest.value=p.alphaTest)}function h(f,p){f.specular.value.copy(p.specular),f.shininess.value=Math.max(p.shininess,1e-4)}function u(f,p){p.gradientMap&&(f.gradientMap.value=p.gradientMap)}function d(f,p){f.metalness.value=p.metalness,p.metalnessMap&&(f.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,f.metalnessMapTransform)),f.roughness.value=p.roughness,p.roughnessMap&&(f.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,f.roughnessMapTransform)),p.envMap&&(f.envMapIntensity.value=p.envMapIntensity)}function m(f,p,y){f.ior.value=p.ior,p.sheen>0&&(f.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),f.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(f.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,f.sheenColorMapTransform)),p.sheenRoughnessMap&&(f.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,f.sheenRoughnessMapTransform))),p.clearcoat>0&&(f.clearcoat.value=p.clearcoat,f.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(f.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,f.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(f.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,f.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(f.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,f.clearcoatNormalMapTransform),f.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Ke&&f.clearcoatNormalScale.value.negate())),p.dispersion>0&&(f.dispersion.value=p.dispersion),p.iridescence>0&&(f.iridescence.value=p.iridescence,f.iridescenceIOR.value=p.iridescenceIOR,f.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],f.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(f.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,f.iridescenceMapTransform)),p.iridescenceThicknessMap&&(f.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,f.iridescenceThicknessMapTransform))),p.transmission>0&&(f.transmission.value=p.transmission,f.transmissionSamplerMap.value=y.texture,f.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(f.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,f.transmissionMapTransform)),f.thickness.value=p.thickness,p.thicknessMap&&(f.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,f.thicknessMapTransform)),f.attenuationDistance.value=p.attenuationDistance,f.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(f.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(f.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,f.anisotropyMapTransform))),f.specularIntensity.value=p.specularIntensity,f.specularColor.value.copy(p.specularColor),p.specularColorMap&&(f.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,f.specularColorMapTransform)),p.specularIntensityMap&&(f.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,f.specularIntensityMapTransform))}function v(f,p){p.matcap&&(f.matcap.value=p.matcap)}function g(f,p){const y=t.get(p).light;f.referencePosition.value.setFromMatrixPosition(y.matrixWorld),f.nearDistance.value=y.shadow.camera.near,f.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function f1(s,t,e,i){let n={},r={},o=[];const a=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,x){const _=x.program;i.uniformBlockBinding(y,_)}function c(y,x){let _=n[y.id];_===void 0&&(v(y),_=h(y),n[y.id]=_,y.addEventListener("dispose",f));const S=x.program;i.updateUBOMapping(y,S);const E=t.render.frame;r[y.id]!==E&&(d(y),r[y.id]=E)}function h(y){const x=u();y.__bindingPointIndex=x;const _=s.createBuffer(),S=y.__size,E=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,_),s.bufferData(s.UNIFORM_BUFFER,S,E),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,x,_),_}function u(){for(let y=0;y<a;y++)if(o.indexOf(y)===-1)return o.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(y){const x=n[y.id],_=y.uniforms,S=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,x);for(let E=0,w=_.length;E<w;E++){const P=Array.isArray(_[E])?_[E]:[_[E]];for(let M=0,b=P.length;M<b;M++){const C=P[M];if(m(C,E,M,S)===!0){const L=C.__offset,D=Array.isArray(C.value)?C.value:[C.value];let U=0;for(let N=0;N<D.length;N++){const B=D[N],G=g(B);typeof B=="number"||typeof B=="boolean"?(C.__data[0]=B,s.bufferSubData(s.UNIFORM_BUFFER,L+U,C.__data)):B.isMatrix3?(C.__data[0]=B.elements[0],C.__data[1]=B.elements[1],C.__data[2]=B.elements[2],C.__data[3]=0,C.__data[4]=B.elements[3],C.__data[5]=B.elements[4],C.__data[6]=B.elements[5],C.__data[7]=0,C.__data[8]=B.elements[6],C.__data[9]=B.elements[7],C.__data[10]=B.elements[8],C.__data[11]=0):(B.toArray(C.__data,U),U+=G.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,L,C.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function m(y,x,_,S){const E=y.value,w=x+"_"+_;if(S[w]===void 0)return typeof E=="number"||typeof E=="boolean"?S[w]=E:S[w]=E.clone(),!0;{const P=S[w];if(typeof E=="number"||typeof E=="boolean"){if(P!==E)return S[w]=E,!0}else if(P.equals(E)===!1)return P.copy(E),!0}return!1}function v(y){const x=y.uniforms;let _=0;const S=16;for(let w=0,P=x.length;w<P;w++){const M=Array.isArray(x[w])?x[w]:[x[w]];for(let b=0,C=M.length;b<C;b++){const L=M[b],D=Array.isArray(L.value)?L.value:[L.value];for(let U=0,N=D.length;U<N;U++){const B=D[U],G=g(B),F=_%S,Z=F%G.boundary,J=F+Z;_+=Z,J!==0&&S-J<G.storage&&(_+=S-J),L.__data=new Float32Array(G.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=_,_+=G.storage}}}const E=_%S;return E>0&&(_+=S-E),y.__size=_,y.__cache={},this}function g(y){const x={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(x.boundary=4,x.storage=4):y.isVector2?(x.boundary=8,x.storage=8):y.isVector3||y.isColor?(x.boundary=16,x.storage=12):y.isVector4?(x.boundary=16,x.storage=16):y.isMatrix3?(x.boundary=48,x.storage=48):y.isMatrix4?(x.boundary=64,x.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),x}function f(y){const x=y.target;x.removeEventListener("dispose",f);const _=o.indexOf(x.__bindingPointIndex);o.splice(_,1),s.deleteBuffer(n[x.id]),delete n[x.id],delete r[x.id]}function p(){for(const y in n)s.deleteBuffer(n[y]);o=[],n={},r={}}return{bind:l,update:c,dispose:p}}class p1{constructor(t={}){const{canvas:e=jp(),context:i=null,depth:n=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let m;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=i.getContextAttributes().alpha}else m=o;const v=new Uint32Array(4),g=new Int32Array(4);let f=null,p=null;const y=[],x=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Oi,this.toneMapping=Bn,this.toneMappingExposure=1;const _=this;let S=!1,E=0,w=0,P=null,M=-1,b=null;const C=new te,L=new te;let D=null;const U=new ft(0);let N=0,B=e.width,G=e.height,F=1,Z=null,J=null;const et=new te(0,0,B,G),vt=new te(0,0,B,G);let Lt=!1;const q=new Tc;let tt=!1,ht=!1;this.transmissionResolutionScale=1;const it=new le,rt=new le,lt=new I,xt=new te,Vt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Yt=!1;function It(){return P===null?F:1}let O=i;function ve(A,k){return e.getContext(A,k)}try{const A={alpha:!0,depth:n,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${fc}`),e.addEventListener("webglcontextlost",K,!1),e.addEventListener("webglcontextrestored",_t,!1),e.addEventListener("webglcontextcreationerror",gt,!1),O===null){const k="webgl2";if(O=ve(k,A),O===null)throw ve(k)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(A){throw console.error("THREE.WebGLRenderer: "+A.message),A}let zt,jt,At,$t,at,R,T,V,$,Q,j,Et,ct,yt,Kt,nt,St,Ot,Ft,wt,Jt,Wt,fe,z;function ut(){zt=new wv(O),zt.init(),Wt=new a1(O,zt),jt=new vv(O,zt,t,Wt),At=new s1(O,zt),jt.reverseDepthBuffer&&d&&At.buffers.depth.setReversed(!0),$t=new Av(O),at=new X_,R=new r1(O,zt,At,at,jt,Wt,$t),T=new xv(_),V=new Sv(_),$=new Im(O),fe=new mv(O,$),Q=new Tv(O,$,$t,fe),j=new Pv(O,Q,$,$t),Ft=new Cv(O,jt,R),nt=new _v(at),Et=new W_(_,T,V,zt,jt,fe,nt),ct=new d1(_,at),yt=new Y_,Kt=new Q_(zt),Ot=new pv(_,T,V,At,j,m,l),St=new i1(_,j,jt),z=new f1(O,$t,jt,At),wt=new gv(O,zt,$t),Jt=new Ev(O,zt,$t),$t.programs=Et.programs,_.capabilities=jt,_.extensions=zt,_.properties=at,_.renderLists=yt,_.shadowMap=St,_.state=At,_.info=$t}ut();const Y=new h1(_,O);this.xr=Y,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){const A=zt.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){const A=zt.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return F},this.setPixelRatio=function(A){A!==void 0&&(F=A,this.setSize(B,G,!1))},this.getSize=function(A){return A.set(B,G)},this.setSize=function(A,k,W=!0){if(Y.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}B=A,G=k,e.width=Math.floor(A*F),e.height=Math.floor(k*F),W===!0&&(e.style.width=A+"px",e.style.height=k+"px"),this.setViewport(0,0,A,k)},this.getDrawingBufferSize=function(A){return A.set(B*F,G*F).floor()},this.setDrawingBufferSize=function(A,k,W){B=A,G=k,F=W,e.width=Math.floor(A*W),e.height=Math.floor(k*W),this.setViewport(0,0,A,k)},this.getCurrentViewport=function(A){return A.copy(C)},this.getViewport=function(A){return A.copy(et)},this.setViewport=function(A,k,W,X){A.isVector4?et.set(A.x,A.y,A.z,A.w):et.set(A,k,W,X),At.viewport(C.copy(et).multiplyScalar(F).round())},this.getScissor=function(A){return A.copy(vt)},this.setScissor=function(A,k,W,X){A.isVector4?vt.set(A.x,A.y,A.z,A.w):vt.set(A,k,W,X),At.scissor(L.copy(vt).multiplyScalar(F).round())},this.getScissorTest=function(){return Lt},this.setScissorTest=function(A){At.setScissorTest(Lt=A)},this.setOpaqueSort=function(A){Z=A},this.setTransparentSort=function(A){J=A},this.getClearColor=function(A){return A.copy(Ot.getClearColor())},this.setClearColor=function(){Ot.setClearColor(...arguments)},this.getClearAlpha=function(){return Ot.getClearAlpha()},this.setClearAlpha=function(){Ot.setClearAlpha(...arguments)},this.clear=function(A=!0,k=!0,W=!0){let X=0;if(A){let H=!1;if(P!==null){const st=P.texture.format;H=st===yc||st===xc||st===_c}if(H){const st=P.texture.type,dt=st===bn||st===vs||st===zr||st===sr||st===mc||st===gc,Mt=Ot.getClearColor(),Tt=Ot.getClearAlpha(),Nt=Mt.r,Bt=Mt.g,Pt=Mt.b;dt?(v[0]=Nt,v[1]=Bt,v[2]=Pt,v[3]=Tt,O.clearBufferuiv(O.COLOR,0,v)):(g[0]=Nt,g[1]=Bt,g[2]=Pt,g[3]=Tt,O.clearBufferiv(O.COLOR,0,g))}else X|=O.COLOR_BUFFER_BIT}k&&(X|=O.DEPTH_BUFFER_BIT),W&&(X|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),O.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",K,!1),e.removeEventListener("webglcontextrestored",_t,!1),e.removeEventListener("webglcontextcreationerror",gt,!1),Ot.dispose(),yt.dispose(),Kt.dispose(),at.dispose(),T.dispose(),V.dispose(),j.dispose(),fe.dispose(),z.dispose(),Et.dispose(),Y.dispose(),Y.removeEventListener("sessionstart",Qc),Y.removeEventListener("sessionend",th),Yn.stop()};function K(A){A.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),S=!0}function _t(){console.log("THREE.WebGLRenderer: Context Restored."),S=!1;const A=$t.autoReset,k=St.enabled,W=St.autoUpdate,X=St.needsUpdate,H=St.type;ut(),$t.autoReset=A,St.enabled=k,St.autoUpdate=W,St.needsUpdate=X,St.type=H}function gt(A){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function Ht(A){const k=A.target;k.removeEventListener("dispose",Ht),we(k)}function we(A){Ve(A),at.remove(A)}function Ve(A){const k=at.get(A).programs;k!==void 0&&(k.forEach(function(W){Et.releaseProgram(W)}),A.isShaderMaterial&&Et.releaseShaderCache(A))}this.renderBufferDirect=function(A,k,W,X,H,st){k===null&&(k=Vt);const dt=H.isMesh&&H.matrixWorld.determinant()<0,Mt=Bf(A,k,W,X,H);At.setMaterial(X,dt);let Tt=W.index,Nt=1;if(X.wireframe===!0){if(Tt=Q.getWireframeAttribute(W),Tt===void 0)return;Nt=2}const Bt=W.drawRange,Pt=W.attributes.position;let Qt=Bt.start*Nt,se=(Bt.start+Bt.count)*Nt;st!==null&&(Qt=Math.max(Qt,st.start*Nt),se=Math.min(se,(st.start+st.count)*Nt)),Tt!==null?(Qt=Math.max(Qt,0),se=Math.min(se,Tt.count)):Pt!=null&&(Qt=Math.max(Qt,0),se=Math.min(se,Pt.count));const Ce=se-Qt;if(Ce<0||Ce===1/0)return;fe.setup(H,X,Mt,W,Tt);let Te,ee=wt;if(Tt!==null&&(Te=$.get(Tt),ee=Jt,ee.setIndex(Te)),H.isMesh)X.wireframe===!0?(At.setLineWidth(X.wireframeLinewidth*It()),ee.setMode(O.LINES)):ee.setMode(O.TRIANGLES);else if(H.isLine){let Rt=X.linewidth;Rt===void 0&&(Rt=1),At.setLineWidth(Rt*It()),H.isLineSegments?ee.setMode(O.LINES):H.isLineLoop?ee.setMode(O.LINE_LOOP):ee.setMode(O.LINE_STRIP)}else H.isPoints?ee.setMode(O.POINTS):H.isSprite&&ee.setMode(O.TRIANGLES);if(H.isBatchedMesh)if(H._multiDrawInstances!==null)ns("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ee.renderMultiDrawInstances(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount,H._multiDrawInstances);else if(zt.get("WEBGL_multi_draw"))ee.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{const Rt=H._multiDrawStarts,Ge=H._multiDrawCounts,re=H._multiDrawCount,ki=Tt?$.get(Tt).bytesPerElement:1,Ms=at.get(X).currentProgram.getUniforms();for(let gi=0;gi<re;gi++)Ms.setValue(O,"_gl_DrawID",gi),ee.render(Rt[gi]/ki,Ge[gi])}else if(H.isInstancedMesh)ee.renderInstances(Qt,Ce,H.count);else if(W.isInstancedBufferGeometry){const Rt=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Ge=Math.min(W.instanceCount,Rt);ee.renderInstances(Qt,Ce,Ge)}else ee.render(Qt,Ce)};function oe(A,k,W){A.transparent===!0&&A.side===Ne&&A.forceSinglePass===!1?(A.side=Ke,A.needsUpdate=!0,ea(A,k,W),A.side=nn,A.needsUpdate=!0,ea(A,k,W),A.side=Ne):ea(A,k,W)}this.compile=function(A,k,W=null){W===null&&(W=A),p=Kt.get(W),p.init(k),x.push(p),W.traverseVisible(function(H){H.isLight&&H.layers.test(k.layers)&&(p.pushLight(H),H.castShadow&&p.pushShadow(H))}),A!==W&&A.traverseVisible(function(H){H.isLight&&H.layers.test(k.layers)&&(p.pushLight(H),H.castShadow&&p.pushShadow(H))}),p.setupLights();const X=new Set;return A.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;const st=H.material;if(st)if(Array.isArray(st))for(let dt=0;dt<st.length;dt++){const Mt=st[dt];oe(Mt,W,H),X.add(Mt)}else oe(st,W,H),X.add(st)}),p=x.pop(),X},this.compileAsync=function(A,k,W=null){const X=this.compile(A,k,W);return new Promise(H=>{function st(){if(X.forEach(function(dt){at.get(dt).currentProgram.isReady()&&X.delete(dt)}),X.size===0){H(A);return}setTimeout(st,10)}zt.get("KHR_parallel_shader_compile")!==null?st():setTimeout(st,10)})};let zi=null;function rn(A){zi&&zi(A)}function Qc(){Yn.stop()}function th(){Yn.start()}const Yn=new gd;Yn.setAnimationLoop(rn),typeof self<"u"&&Yn.setContext(self),this.setAnimationLoop=function(A){zi=A,Y.setAnimationLoop(A),A===null?Yn.stop():Yn.start()},Y.addEventListener("sessionstart",Qc),Y.addEventListener("sessionend",th),this.render=function(A,k){if(k!==void 0&&k.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(S===!0)return;if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),k.parent===null&&k.matrixWorldAutoUpdate===!0&&k.updateMatrixWorld(),Y.enabled===!0&&Y.isPresenting===!0&&(Y.cameraAutoUpdate===!0&&Y.updateCamera(k),k=Y.getCamera()),A.isScene===!0&&A.onBeforeRender(_,A,k,P),p=Kt.get(A,x.length),p.init(k),x.push(p),rt.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse),q.setFromProjectionMatrix(rt),ht=this.localClippingEnabled,tt=nt.init(this.clippingPlanes,ht),f=yt.get(A,y.length),f.init(),y.push(f),Y.enabled===!0&&Y.isPresenting===!0){const st=_.xr.getDepthSensingMesh();st!==null&&vo(st,k,-1/0,_.sortObjects)}vo(A,k,0,_.sortObjects),f.finish(),_.sortObjects===!0&&f.sort(Z,J),Yt=Y.enabled===!1||Y.isPresenting===!1||Y.hasDepthSensing()===!1,Yt&&Ot.addToRenderList(f,A),this.info.render.frame++,tt===!0&&nt.beginShadows();const W=p.state.shadowsArray;St.render(W,A,k),tt===!0&&nt.endShadows(),this.info.autoReset===!0&&this.info.reset();const X=f.opaque,H=f.transmissive;if(p.setupLights(),k.isArrayCamera){const st=k.cameras;if(H.length>0)for(let dt=0,Mt=st.length;dt<Mt;dt++){const Tt=st[dt];ih(X,H,A,Tt)}Yt&&Ot.render(A);for(let dt=0,Mt=st.length;dt<Mt;dt++){const Tt=st[dt];eh(f,A,Tt,Tt.viewport)}}else H.length>0&&ih(X,H,A,k),Yt&&Ot.render(A),eh(f,A,k);P!==null&&w===0&&(R.updateMultisampleRenderTarget(P),R.updateRenderTargetMipmap(P)),A.isScene===!0&&A.onAfterRender(_,A,k),fe.resetDefaultState(),M=-1,b=null,x.pop(),x.length>0?(p=x[x.length-1],tt===!0&&nt.setGlobalState(_.clippingPlanes,p.state.camera)):p=null,y.pop(),y.length>0?f=y[y.length-1]:f=null};function vo(A,k,W,X){if(A.visible===!1)return;if(A.layers.test(k.layers)){if(A.isGroup)W=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(k);else if(A.isLight)p.pushLight(A),A.castShadow&&p.pushShadow(A);else if(A.isSprite){if(!A.frustumCulled||q.intersectsSprite(A)){X&&xt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(rt);const dt=j.update(A),Mt=A.material;Mt.visible&&f.push(A,dt,Mt,W,xt.z,null)}}else if((A.isMesh||A.isLine||A.isPoints)&&(!A.frustumCulled||q.intersectsObject(A))){const dt=j.update(A),Mt=A.material;if(X&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),xt.copy(A.boundingSphere.center)):(dt.boundingSphere===null&&dt.computeBoundingSphere(),xt.copy(dt.boundingSphere.center)),xt.applyMatrix4(A.matrixWorld).applyMatrix4(rt)),Array.isArray(Mt)){const Tt=dt.groups;for(let Nt=0,Bt=Tt.length;Nt<Bt;Nt++){const Pt=Tt[Nt],Qt=Mt[Pt.materialIndex];Qt&&Qt.visible&&f.push(A,dt,Qt,W,xt.z,Pt)}}else Mt.visible&&f.push(A,dt,Mt,W,xt.z,null)}}const st=A.children;for(let dt=0,Mt=st.length;dt<Mt;dt++)vo(st[dt],k,W,X)}function eh(A,k,W,X){const H=A.opaque,st=A.transmissive,dt=A.transparent;p.setupLightsView(W),tt===!0&&nt.setGlobalState(_.clippingPlanes,W),X&&At.viewport(C.copy(X)),H.length>0&&ta(H,k,W),st.length>0&&ta(st,k,W),dt.length>0&&ta(dt,k,W),At.buffers.depth.setTest(!0),At.buffers.depth.setMask(!0),At.buffers.color.setMask(!0),At.setPolygonOffset(!1)}function ih(A,k,W,X){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[X.id]===void 0&&(p.state.transmissionRenderTarget[X.id]=new Bi(1,1,{generateMipmaps:!0,type:zt.has("EXT_color_buffer_half_float")||zt.has("EXT_color_buffer_float")?en:bn,minFilter:hs,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:ie.workingColorSpace}));const st=p.state.transmissionRenderTarget[X.id],dt=X.viewport||C;st.setSize(dt.z*_.transmissionResolutionScale,dt.w*_.transmissionResolutionScale);const Mt=_.getRenderTarget();_.setRenderTarget(st),_.getClearColor(U),N=_.getClearAlpha(),N<1&&_.setClearColor(16777215,.5),_.clear(),Yt&&Ot.render(W);const Tt=_.toneMapping;_.toneMapping=Bn;const Nt=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),p.setupLightsView(X),tt===!0&&nt.setGlobalState(_.clippingPlanes,X),ta(A,W,X),R.updateMultisampleRenderTarget(st),R.updateRenderTargetMipmap(st),zt.has("WEBGL_multisampled_render_to_texture")===!1){let Bt=!1;for(let Pt=0,Qt=k.length;Pt<Qt;Pt++){const se=k[Pt],Ce=se.object,Te=se.geometry,ee=se.material,Rt=se.group;if(ee.side===Ne&&Ce.layers.test(X.layers)){const Ge=ee.side;ee.side=Ke,ee.needsUpdate=!0,nh(Ce,W,X,Te,ee,Rt),ee.side=Ge,ee.needsUpdate=!0,Bt=!0}}Bt===!0&&(R.updateMultisampleRenderTarget(st),R.updateRenderTargetMipmap(st))}_.setRenderTarget(Mt),_.setClearColor(U,N),Nt!==void 0&&(X.viewport=Nt),_.toneMapping=Tt}function ta(A,k,W){const X=k.isScene===!0?k.overrideMaterial:null;for(let H=0,st=A.length;H<st;H++){const dt=A[H],Mt=dt.object,Tt=dt.geometry,Nt=X===null?dt.material:X,Bt=dt.group;Mt.layers.test(W.layers)&&nh(Mt,k,W,Tt,Nt,Bt)}}function nh(A,k,W,X,H,st){A.onBeforeRender(_,k,W,X,H,st),A.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),H.onBeforeRender(_,k,W,X,A,st),H.transparent===!0&&H.side===Ne&&H.forceSinglePass===!1?(H.side=Ke,H.needsUpdate=!0,_.renderBufferDirect(W,k,X,H,A,st),H.side=nn,H.needsUpdate=!0,_.renderBufferDirect(W,k,X,H,A,st),H.side=Ne):_.renderBufferDirect(W,k,X,H,A,st),A.onAfterRender(_,k,W,X,H,st)}function ea(A,k,W){k.isScene!==!0&&(k=Vt);const X=at.get(A),H=p.state.lights,st=p.state.shadowsArray,dt=H.state.version,Mt=Et.getParameters(A,H.state,st,k,W),Tt=Et.getProgramCacheKey(Mt);let Nt=X.programs;X.environment=A.isMeshStandardMaterial?k.environment:null,X.fog=k.fog,X.envMap=(A.isMeshStandardMaterial?V:T).get(A.envMap||X.environment),X.envMapRotation=X.environment!==null&&A.envMap===null?k.environmentRotation:A.envMapRotation,Nt===void 0&&(A.addEventListener("dispose",Ht),Nt=new Map,X.programs=Nt);let Bt=Nt.get(Tt);if(Bt!==void 0){if(X.currentProgram===Bt&&X.lightsStateVersion===dt)return rh(A,Mt),Bt}else Mt.uniforms=Et.getUniforms(A),A.onBeforeCompile(Mt,_),Bt=Et.acquireProgram(Mt,Tt),Nt.set(Tt,Bt),X.uniforms=Mt.uniforms;const Pt=X.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Pt.clippingPlanes=nt.uniform),rh(A,Mt),X.needsLights=kf(A),X.lightsStateVersion=dt,X.needsLights&&(Pt.ambientLightColor.value=H.state.ambient,Pt.lightProbe.value=H.state.probe,Pt.directionalLights.value=H.state.directional,Pt.directionalLightShadows.value=H.state.directionalShadow,Pt.spotLights.value=H.state.spot,Pt.spotLightShadows.value=H.state.spotShadow,Pt.rectAreaLights.value=H.state.rectArea,Pt.ltc_1.value=H.state.rectAreaLTC1,Pt.ltc_2.value=H.state.rectAreaLTC2,Pt.pointLights.value=H.state.point,Pt.pointLightShadows.value=H.state.pointShadow,Pt.hemisphereLights.value=H.state.hemi,Pt.directionalShadowMap.value=H.state.directionalShadowMap,Pt.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Pt.spotShadowMap.value=H.state.spotShadowMap,Pt.spotLightMatrix.value=H.state.spotLightMatrix,Pt.spotLightMap.value=H.state.spotLightMap,Pt.pointShadowMap.value=H.state.pointShadowMap,Pt.pointShadowMatrix.value=H.state.pointShadowMatrix),X.currentProgram=Bt,X.uniformsList=null,Bt}function sh(A){if(A.uniformsList===null){const k=A.currentProgram.getUniforms();A.uniformsList=za.seqWithValue(k.seq,A.uniforms)}return A.uniformsList}function rh(A,k){const W=at.get(A);W.outputColorSpace=k.outputColorSpace,W.batching=k.batching,W.batchingColor=k.batchingColor,W.instancing=k.instancing,W.instancingColor=k.instancingColor,W.instancingMorph=k.instancingMorph,W.skinning=k.skinning,W.morphTargets=k.morphTargets,W.morphNormals=k.morphNormals,W.morphColors=k.morphColors,W.morphTargetsCount=k.morphTargetsCount,W.numClippingPlanes=k.numClippingPlanes,W.numIntersection=k.numClipIntersection,W.vertexAlphas=k.vertexAlphas,W.vertexTangents=k.vertexTangents,W.toneMapping=k.toneMapping}function Bf(A,k,W,X,H){k.isScene!==!0&&(k=Vt),R.resetTextureUnits();const st=k.fog,dt=X.isMeshStandardMaterial?k.environment:null,Mt=P===null?_.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:ar,Tt=(X.isMeshStandardMaterial?V:T).get(X.envMap||dt),Nt=X.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,Bt=!!W.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Pt=!!W.morphAttributes.position,Qt=!!W.morphAttributes.normal,se=!!W.morphAttributes.color;let Ce=Bn;X.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(Ce=_.toneMapping);const Te=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,ee=Te!==void 0?Te.length:0,Rt=at.get(X),Ge=p.state.lights;if(tt===!0&&(ht===!0||A!==b)){const Qe=A===b&&X.id===M;nt.setState(X,A,Qe)}let re=!1;X.version===Rt.__version?(Rt.needsLights&&Rt.lightsStateVersion!==Ge.state.version||Rt.outputColorSpace!==Mt||H.isBatchedMesh&&Rt.batching===!1||!H.isBatchedMesh&&Rt.batching===!0||H.isBatchedMesh&&Rt.batchingColor===!0&&H.colorTexture===null||H.isBatchedMesh&&Rt.batchingColor===!1&&H.colorTexture!==null||H.isInstancedMesh&&Rt.instancing===!1||!H.isInstancedMesh&&Rt.instancing===!0||H.isSkinnedMesh&&Rt.skinning===!1||!H.isSkinnedMesh&&Rt.skinning===!0||H.isInstancedMesh&&Rt.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&Rt.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&Rt.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&Rt.instancingMorph===!1&&H.morphTexture!==null||Rt.envMap!==Tt||X.fog===!0&&Rt.fog!==st||Rt.numClippingPlanes!==void 0&&(Rt.numClippingPlanes!==nt.numPlanes||Rt.numIntersection!==nt.numIntersection)||Rt.vertexAlphas!==Nt||Rt.vertexTangents!==Bt||Rt.morphTargets!==Pt||Rt.morphNormals!==Qt||Rt.morphColors!==se||Rt.toneMapping!==Ce||Rt.morphTargetsCount!==ee)&&(re=!0):(re=!0,Rt.__version=X.version);let ki=Rt.currentProgram;re===!0&&(ki=ea(X,k,H));let Ms=!1,gi=!1,_r=!1;const _e=ki.getUniforms(),Ri=Rt.uniforms;if(At.useProgram(ki.program)&&(Ms=!0,gi=!0,_r=!0),X.id!==M&&(M=X.id,gi=!0),Ms||b!==A){At.buffers.depth.getReversed()?(it.copy(A.projectionMatrix),Kp(it),Zp(it),_e.setValue(O,"projectionMatrix",it)):_e.setValue(O,"projectionMatrix",A.projectionMatrix),_e.setValue(O,"viewMatrix",A.matrixWorldInverse);const si=_e.map.cameraPosition;si!==void 0&&si.setValue(O,lt.setFromMatrixPosition(A.matrixWorld)),jt.logarithmicDepthBuffer&&_e.setValue(O,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&_e.setValue(O,"isOrthographic",A.isOrthographicCamera===!0),b!==A&&(b=A,gi=!0,_r=!0)}if(H.isSkinnedMesh){_e.setOptional(O,H,"bindMatrix"),_e.setOptional(O,H,"bindMatrixInverse");const Qe=H.skeleton;Qe&&(Qe.boneTexture===null&&Qe.computeBoneTexture(),_e.setValue(O,"boneTexture",Qe.boneTexture,R))}H.isBatchedMesh&&(_e.setOptional(O,H,"batchingTexture"),_e.setValue(O,"batchingTexture",H._matricesTexture,R),_e.setOptional(O,H,"batchingIdTexture"),_e.setValue(O,"batchingIdTexture",H._indirectTexture,R),_e.setOptional(O,H,"batchingColorTexture"),H._colorsTexture!==null&&_e.setValue(O,"batchingColorTexture",H._colorsTexture,R));const Di=W.morphAttributes;if((Di.position!==void 0||Di.normal!==void 0||Di.color!==void 0)&&Ft.update(H,W,ki),(gi||Rt.receiveShadow!==H.receiveShadow)&&(Rt.receiveShadow=H.receiveShadow,_e.setValue(O,"receiveShadow",H.receiveShadow)),X.isMeshGouraudMaterial&&X.envMap!==null&&(Ri.envMap.value=Tt,Ri.flipEnvMap.value=Tt.isCubeTexture&&Tt.isRenderTargetTexture===!1?-1:1),X.isMeshStandardMaterial&&X.envMap===null&&k.environment!==null&&(Ri.envMapIntensity.value=k.environmentIntensity),gi&&(_e.setValue(O,"toneMappingExposure",_.toneMappingExposure),Rt.needsLights&&zf(Ri,_r),st&&X.fog===!0&&ct.refreshFogUniforms(Ri,st),ct.refreshMaterialUniforms(Ri,X,F,G,p.state.transmissionRenderTarget[A.id]),za.upload(O,sh(Rt),Ri,R)),X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(za.upload(O,sh(Rt),Ri,R),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&_e.setValue(O,"center",H.center),_e.setValue(O,"modelViewMatrix",H.modelViewMatrix),_e.setValue(O,"normalMatrix",H.normalMatrix),_e.setValue(O,"modelMatrix",H.matrixWorld),X.isShaderMaterial||X.isRawShaderMaterial){const Qe=X.uniformsGroups;for(let si=0,_o=Qe.length;si<_o;si++){const jn=Qe[si];z.update(jn,ki),z.bind(jn,ki)}}return ki}function zf(A,k){A.ambientLightColor.needsUpdate=k,A.lightProbe.needsUpdate=k,A.directionalLights.needsUpdate=k,A.directionalLightShadows.needsUpdate=k,A.pointLights.needsUpdate=k,A.pointLightShadows.needsUpdate=k,A.spotLights.needsUpdate=k,A.spotLightShadows.needsUpdate=k,A.rectAreaLights.needsUpdate=k,A.hemisphereLights.needsUpdate=k}function kf(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return w},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(A,k,W){at.get(A.texture).__webglTexture=k,at.get(A.depthTexture).__webglTexture=W;const X=at.get(A);X.__hasExternalTextures=!0,X.__autoAllocateDepthBuffer=W===void 0,X.__autoAllocateDepthBuffer||zt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),X.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(A,k){const W=at.get(A);W.__webglFramebuffer=k,W.__useDefaultFramebuffer=k===void 0};const Gf=O.createFramebuffer();this.setRenderTarget=function(A,k=0,W=0){P=A,E=k,w=W;let X=!0,H=null,st=!1,dt=!1;if(A){const Tt=at.get(A);if(Tt.__useDefaultFramebuffer!==void 0)At.bindFramebuffer(O.FRAMEBUFFER,null),X=!1;else if(Tt.__webglFramebuffer===void 0)R.setupRenderTarget(A);else if(Tt.__hasExternalTextures)R.rebindTextures(A,at.get(A.texture).__webglTexture,at.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){const Pt=A.depthTexture;if(Tt.__boundDepthTexture!==Pt){if(Pt!==null&&at.has(Pt)&&(A.width!==Pt.image.width||A.height!==Pt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");R.setupDepthRenderbuffer(A)}}const Nt=A.texture;(Nt.isData3DTexture||Nt.isDataArrayTexture||Nt.isCompressedArrayTexture)&&(dt=!0);const Bt=at.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Bt[k])?H=Bt[k][W]:H=Bt[k],st=!0):A.samples>0&&R.useMultisampledRTT(A)===!1?H=at.get(A).__webglMultisampledFramebuffer:Array.isArray(Bt)?H=Bt[W]:H=Bt,C.copy(A.viewport),L.copy(A.scissor),D=A.scissorTest}else C.copy(et).multiplyScalar(F).floor(),L.copy(vt).multiplyScalar(F).floor(),D=Lt;if(W!==0&&(H=Gf),At.bindFramebuffer(O.FRAMEBUFFER,H)&&X&&At.drawBuffers(A,H),At.viewport(C),At.scissor(L),At.setScissorTest(D),st){const Tt=at.get(A.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+k,Tt.__webglTexture,W)}else if(dt){const Tt=at.get(A.texture),Nt=k;O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,Tt.__webglTexture,W,Nt)}else if(A!==null&&W!==0){const Tt=at.get(A.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Tt.__webglTexture,W)}M=-1},this.readRenderTargetPixels=function(A,k,W,X,H,st,dt){if(!(A&&A.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Mt=at.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&dt!==void 0&&(Mt=Mt[dt]),Mt){At.bindFramebuffer(O.FRAMEBUFFER,Mt);try{const Tt=A.texture,Nt=Tt.format,Bt=Tt.type;if(!jt.textureFormatReadable(Nt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!jt.textureTypeReadable(Bt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}k>=0&&k<=A.width-X&&W>=0&&W<=A.height-H&&O.readPixels(k,W,X,H,Wt.convert(Nt),Wt.convert(Bt),st)}finally{const Tt=P!==null?at.get(P).__webglFramebuffer:null;At.bindFramebuffer(O.FRAMEBUFFER,Tt)}}},this.readRenderTargetPixelsAsync=async function(A,k,W,X,H,st,dt){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Mt=at.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&dt!==void 0&&(Mt=Mt[dt]),Mt){const Tt=A.texture,Nt=Tt.format,Bt=Tt.type;if(!jt.textureFormatReadable(Nt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!jt.textureTypeReadable(Bt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(k>=0&&k<=A.width-X&&W>=0&&W<=A.height-H){At.bindFramebuffer(O.FRAMEBUFFER,Mt);const Pt=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,Pt),O.bufferData(O.PIXEL_PACK_BUFFER,st.byteLength,O.STREAM_READ),O.readPixels(k,W,X,H,Wt.convert(Nt),Wt.convert(Bt),0);const Qt=P!==null?at.get(P).__webglFramebuffer:null;At.bindFramebuffer(O.FRAMEBUFFER,Qt);const se=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await $p(O,se,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,Pt),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,st),O.deleteBuffer(Pt),O.deleteSync(se),st}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(A,k=null,W=0){A.isTexture!==!0&&(ns("WebGLRenderer: copyFramebufferToTexture function signature has changed."),k=arguments[0]||null,A=arguments[1]);const X=Math.pow(2,-W),H=Math.floor(A.image.width*X),st=Math.floor(A.image.height*X),dt=k!==null?k.x:0,Mt=k!==null?k.y:0;R.setTexture2D(A,0),O.copyTexSubImage2D(O.TEXTURE_2D,W,0,0,dt,Mt,H,st),At.unbindTexture()};const Hf=O.createFramebuffer(),Vf=O.createFramebuffer();this.copyTextureToTexture=function(A,k,W=null,X=null,H=0,st=null){A.isTexture!==!0&&(ns("WebGLRenderer: copyTextureToTexture function signature has changed."),X=arguments[0]||null,A=arguments[1],k=arguments[2],st=arguments[3]||0,W=null),st===null&&(H!==0?(ns("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),st=H,H=0):st=0);let dt,Mt,Tt,Nt,Bt,Pt,Qt,se,Ce;const Te=A.isCompressedTexture?A.mipmaps[st]:A.image;if(W!==null)dt=W.max.x-W.min.x,Mt=W.max.y-W.min.y,Tt=W.isBox3?W.max.z-W.min.z:1,Nt=W.min.x,Bt=W.min.y,Pt=W.isBox3?W.min.z:0;else{const Di=Math.pow(2,-H);dt=Math.floor(Te.width*Di),Mt=Math.floor(Te.height*Di),A.isDataArrayTexture?Tt=Te.depth:A.isData3DTexture?Tt=Math.floor(Te.depth*Di):Tt=1,Nt=0,Bt=0,Pt=0}X!==null?(Qt=X.x,se=X.y,Ce=X.z):(Qt=0,se=0,Ce=0);const ee=Wt.convert(k.format),Rt=Wt.convert(k.type);let Ge;k.isData3DTexture?(R.setTexture3D(k,0),Ge=O.TEXTURE_3D):k.isDataArrayTexture||k.isCompressedArrayTexture?(R.setTexture2DArray(k,0),Ge=O.TEXTURE_2D_ARRAY):(R.setTexture2D(k,0),Ge=O.TEXTURE_2D),O.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,k.flipY),O.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),O.pixelStorei(O.UNPACK_ALIGNMENT,k.unpackAlignment);const re=O.getParameter(O.UNPACK_ROW_LENGTH),ki=O.getParameter(O.UNPACK_IMAGE_HEIGHT),Ms=O.getParameter(O.UNPACK_SKIP_PIXELS),gi=O.getParameter(O.UNPACK_SKIP_ROWS),_r=O.getParameter(O.UNPACK_SKIP_IMAGES);O.pixelStorei(O.UNPACK_ROW_LENGTH,Te.width),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Te.height),O.pixelStorei(O.UNPACK_SKIP_PIXELS,Nt),O.pixelStorei(O.UNPACK_SKIP_ROWS,Bt),O.pixelStorei(O.UNPACK_SKIP_IMAGES,Pt);const _e=A.isDataArrayTexture||A.isData3DTexture,Ri=k.isDataArrayTexture||k.isData3DTexture;if(A.isDepthTexture){const Di=at.get(A),Qe=at.get(k),si=at.get(Di.__renderTarget),_o=at.get(Qe.__renderTarget);At.bindFramebuffer(O.READ_FRAMEBUFFER,si.__webglFramebuffer),At.bindFramebuffer(O.DRAW_FRAMEBUFFER,_o.__webglFramebuffer);for(let jn=0;jn<Tt;jn++)_e&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,at.get(A).__webglTexture,H,Pt+jn),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,at.get(k).__webglTexture,st,Ce+jn)),O.blitFramebuffer(Nt,Bt,dt,Mt,Qt,se,dt,Mt,O.DEPTH_BUFFER_BIT,O.NEAREST);At.bindFramebuffer(O.READ_FRAMEBUFFER,null),At.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(H!==0||A.isRenderTargetTexture||at.has(A)){const Di=at.get(A),Qe=at.get(k);At.bindFramebuffer(O.READ_FRAMEBUFFER,Hf),At.bindFramebuffer(O.DRAW_FRAMEBUFFER,Vf);for(let si=0;si<Tt;si++)_e?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Di.__webglTexture,H,Pt+si):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Di.__webglTexture,H),Ri?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Qe.__webglTexture,st,Ce+si):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Qe.__webglTexture,st),H!==0?O.blitFramebuffer(Nt,Bt,dt,Mt,Qt,se,dt,Mt,O.COLOR_BUFFER_BIT,O.NEAREST):Ri?O.copyTexSubImage3D(Ge,st,Qt,se,Ce+si,Nt,Bt,dt,Mt):O.copyTexSubImage2D(Ge,st,Qt,se,Nt,Bt,dt,Mt);At.bindFramebuffer(O.READ_FRAMEBUFFER,null),At.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else Ri?A.isDataTexture||A.isData3DTexture?O.texSubImage3D(Ge,st,Qt,se,Ce,dt,Mt,Tt,ee,Rt,Te.data):k.isCompressedArrayTexture?O.compressedTexSubImage3D(Ge,st,Qt,se,Ce,dt,Mt,Tt,ee,Te.data):O.texSubImage3D(Ge,st,Qt,se,Ce,dt,Mt,Tt,ee,Rt,Te):A.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,st,Qt,se,dt,Mt,ee,Rt,Te.data):A.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,st,Qt,se,Te.width,Te.height,ee,Te.data):O.texSubImage2D(O.TEXTURE_2D,st,Qt,se,dt,Mt,ee,Rt,Te);O.pixelStorei(O.UNPACK_ROW_LENGTH,re),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,ki),O.pixelStorei(O.UNPACK_SKIP_PIXELS,Ms),O.pixelStorei(O.UNPACK_SKIP_ROWS,gi),O.pixelStorei(O.UNPACK_SKIP_IMAGES,_r),st===0&&k.generateMipmaps&&O.generateMipmap(Ge),At.unbindTexture()},this.copyTextureToTexture3D=function(A,k,W=null,X=null,H=0){return A.isTexture!==!0&&(ns("WebGLRenderer: copyTextureToTexture3D function signature has changed."),W=arguments[0]||null,X=arguments[1]||null,A=arguments[2],k=arguments[3],H=arguments[4]||0),ns('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(A,k,W,X,H)},this.initRenderTarget=function(A){at.get(A).__webglFramebuffer===void 0&&R.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?R.setTextureCube(A,0):A.isData3DTexture?R.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?R.setTexture2DArray(A,0):R.setTexture2D(A,0),At.unbindTexture()},this.resetState=function(){E=0,w=0,P=null,At.reset(),fe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return xn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=ie._getDrawingBufferColorSpace(t),e.unpackColorSpace=ie._getUnpackColorSpace()}}const hu={type:"change"},Dc={type:"start"},Md={type:"end"},Ta=new co,uu=new Dn,m1=Math.cos(70*pt.DEG2RAD),Le=new I,ri=2*Math.PI,ue={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},$o=1e-6;class g1 extends Dm{constructor(t,e=null){super(t,e),this.state=ue.NONE,this.enabled=!0,this.target=new I,this.cursor=new I,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:qs.ROTATE,MIDDLE:qs.DOLLY,RIGHT:qs.PAN},this.touches={ONE:Hs.ROTATE,TWO:Hs.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new I,this._lastQuaternion=new _s,this._lastTargetPosition=new I,this._quat=new _s().setFromUnitVectors(t.up,new I(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new zh,this._sphericalDelta=new zh,this._scale=1,this._panOffset=new I,this._rotateStart=new mt,this._rotateEnd=new mt,this._rotateDelta=new mt,this._panStart=new mt,this._panEnd=new mt,this._panDelta=new mt,this._dollyStart=new mt,this._dollyEnd=new mt,this._dollyDelta=new mt,this._dollyDirection=new I,this._mouse=new mt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=_1.bind(this),this._onPointerDown=v1.bind(this),this._onPointerUp=x1.bind(this),this._onContextMenu=E1.bind(this),this._onMouseWheel=b1.bind(this),this._onKeyDown=S1.bind(this),this._onTouchStart=w1.bind(this),this._onTouchMove=T1.bind(this),this._onMouseDown=y1.bind(this),this._onMouseMove=M1.bind(this),this._interceptControlDown=A1.bind(this),this._interceptControlUp=C1.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(hu),this.update(),this.state=ue.NONE}update(t=null){const e=this.object.position;Le.copy(e).sub(this.target),Le.applyQuaternion(this._quat),this._spherical.setFromVector3(Le),this.autoRotate&&this.state===ue.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,n=this.maxAzimuthAngle;isFinite(i)&&isFinite(n)&&(i<-Math.PI?i+=ri:i>Math.PI&&(i-=ri),n<-Math.PI?n+=ri:n>Math.PI&&(n-=ri),i<=n?this._spherical.theta=Math.max(i,Math.min(n,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+n)/2?Math.max(i,this._spherical.theta):Math.min(n,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(Le.setFromSpherical(this._spherical),Le.applyQuaternion(this._quatInverse),e.copy(this.target).add(Le),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){const a=Le.length();o=this._clampDistance(a*this._scale);const l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){const a=new I(this._mouse.x,this._mouse.y,0);a.unproject(this.object);const l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;const c=new I(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=Le.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(Ta.origin.copy(this.object.position),Ta.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Ta.direction))<m1?this.object.lookAt(this.target):(uu.setFromNormalAndCoplanarPoint(this.object.up,this.target),Ta.intersectPlane(uu,this.target))))}else if(this.object.isOrthographicCamera){const o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>$o||8*(1-this._lastQuaternion.dot(this.object.quaternion))>$o||this._lastTargetPosition.distanceToSquared(this.target)>$o?(this.dispatchEvent(hu),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?ri/60*this.autoRotateSpeed*t:ri/60/60*this.autoRotateSpeed}_getZoomScale(t){const e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){Le.setFromMatrixColumn(e,0),Le.multiplyScalar(-t),this._panOffset.add(Le)}_panUp(t,e){this.screenSpacePanning===!0?Le.setFromMatrixColumn(e,1):(Le.setFromMatrixColumn(e,0),Le.crossVectors(this.object.up,Le)),Le.multiplyScalar(t),this._panOffset.add(Le)}_pan(t,e){const i=this.domElement;if(this.object.isPerspectiveCamera){const n=this.object.position;Le.copy(n).sub(this.target);let r=Le.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/i.clientHeight,this.object.matrix),this._panUp(2*e*r/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const i=this.domElement.getBoundingClientRect(),n=t-i.left,r=e-i.top,o=i.width,a=i.height;this._mouse.x=n/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(ri*this._rotateDelta.x/e.clientHeight),this._rotateUp(ri*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(ri*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-ri*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(ri*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-ri*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),n=.5*(t.pageY+e.y);this._rotateStart.set(i,n)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),n=.5*(t.pageY+e.y);this._panStart.set(i,n)}}_handleTouchStartDolly(t){const e=this._getSecondPointerPosition(t),i=t.pageX-e.x,n=t.pageY-e.y,r=Math.sqrt(i*i+n*n);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{const i=this._getSecondPointerPosition(t),n=.5*(t.pageX+i.x),r=.5*(t.pageY+i.y);this._rotateEnd.set(n,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(ri*this._rotateDelta.x/e.clientHeight),this._rotateUp(ri*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),n=.5*(t.pageY+e.y);this._panEnd.set(i,n)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){const e=this._getSecondPointerPosition(t),i=t.pageX-e.x,n=t.pageY-e.y,r=Math.sqrt(i*i+n*n);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const o=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new mt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){const e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){const e=t.deltaMode,i={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}}function v1(s){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(s.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(s)&&(this._addPointer(s),s.pointerType==="touch"?this._onTouchStart(s):this._onMouseDown(s)))}function _1(s){this.enabled!==!1&&(s.pointerType==="touch"?this._onTouchMove(s):this._onMouseMove(s))}function x1(s){switch(this._removePointer(s),this._pointers.length){case 0:this.domElement.releasePointerCapture(s.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Md),this.state=ue.NONE;break;case 1:const t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function y1(s){let t;switch(s.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case qs.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(s),this.state=ue.DOLLY;break;case qs.ROTATE:if(s.ctrlKey||s.metaKey||s.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(s),this.state=ue.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(s),this.state=ue.ROTATE}break;case qs.PAN:if(s.ctrlKey||s.metaKey||s.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(s),this.state=ue.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(s),this.state=ue.PAN}break;default:this.state=ue.NONE}this.state!==ue.NONE&&this.dispatchEvent(Dc)}function M1(s){switch(this.state){case ue.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(s);break;case ue.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(s);break;case ue.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(s);break}}function b1(s){this.enabled===!1||this.enableZoom===!1||this.state!==ue.NONE||(s.preventDefault(),this.dispatchEvent(Dc),this._handleMouseWheel(this._customWheelEvent(s)),this.dispatchEvent(Md))}function S1(s){this.enabled!==!1&&this._handleKeyDown(s)}function w1(s){switch(this._trackPointer(s),this._pointers.length){case 1:switch(this.touches.ONE){case Hs.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(s),this.state=ue.TOUCH_ROTATE;break;case Hs.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(s),this.state=ue.TOUCH_PAN;break;default:this.state=ue.NONE}break;case 2:switch(this.touches.TWO){case Hs.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(s),this.state=ue.TOUCH_DOLLY_PAN;break;case Hs.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(s),this.state=ue.TOUCH_DOLLY_ROTATE;break;default:this.state=ue.NONE}break;default:this.state=ue.NONE}this.state!==ue.NONE&&this.dispatchEvent(Dc)}function T1(s){switch(this._trackPointer(s),this.state){case ue.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(s),this.update();break;case ue.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(s),this.update();break;case ue.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(s),this.update();break;case ue.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(s),this.update();break;default:this.state=ue.NONE}}function E1(s){this.enabled!==!1&&s.preventDefault()}function A1(s){s.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function C1(s){s.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}const bd={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class Zr{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const P1=new Pc(-1,1,1,-1,0,1);class R1 extends ne{constructor(){super(),this.setAttribute("position",new kt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new kt([0,2,0,0,2,0],2))}}const D1=new R1;class Sd{constructor(t){this._mesh=new bt(D1,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,P1)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}}class Zl extends Zr{constructor(t,e){super(),this.textureID=e!==void 0?e:"tDiffuse",t instanceof Dt?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Ka.clone(t.uniforms),this.material=new Dt({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new Sd(this.material)}render(t,e,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class du extends Zr{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,i){const n=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let o,a;this.inverse?(o=0,a=1):(o=1,a=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(n.REPLACE,n.REPLACE,n.REPLACE),r.buffers.stencil.setFunc(n.ALWAYS,o,4294967295),r.buffers.stencil.setClear(a),r.buffers.stencil.setLocked(!0),t.setRenderTarget(i),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(n.EQUAL,1,4294967295),r.buffers.stencil.setOp(n.KEEP,n.KEEP,n.KEEP),r.buffers.stencil.setLocked(!0)}}class L1 extends Zr{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}}class I1{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){const i=t.getSize(new mt);this._width=i.width,this._height=i.height,e=new Bi(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:en}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Zl(bd),this.copyPass.material.blending=yn,this.clock=new md}swapBuffers(){const t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){const e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());const e=this.renderer.getRenderTarget();let i=!1;for(let n=0,r=this.passes.length;n<r;n++){const o=this.passes[n];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(n),o.render(this.renderer,this.writeBuffer,this.readBuffer,t,i),o.needsSwap){if(i){const a=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}du!==void 0&&(o instanceof du?i=!0:o instanceof L1&&(i=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){const e=this.renderer.getSize(new mt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;const i=this._width*this._pixelRatio,n=this._height*this._pixelRatio;this.renderTarget1.setSize(i,n),this.renderTarget2.setSize(i,n);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(i,n)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class O1 extends Zr{constructor(t,e,i=null,n=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=i,this.clearColor=n,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new ft}render(t,e,i){const n=t.autoClear;t.autoClear=!1;let r,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),t.autoClear=n}}const U1={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new ft(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class lr extends Zr{constructor(t,e,i,n){super(),this.strength=e!==void 0?e:1,this.radius=i,this.threshold=n,this.resolution=t!==void 0?new mt(t.x,t.y):new mt(256,256),this.clearColor=new ft(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new Bi(r,o,{type:en}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){const d=new Bi(r,o,{type:en});d.texture.name="UnrealBloomPass.h"+u,d.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(d);const m=new Bi(r,o,{type:en});m.texture.name="UnrealBloomPass.v"+u,m.texture.generateMipmaps=!1,this.renderTargetsVertical.push(m),r=Math.round(r/2),o=Math.round(o/2)}const a=U1;this.highPassUniforms=Ka.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=n,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Dt({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];const l=[3,5,7,9,11];r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this.getSeparableBlurMaterial(l[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new mt(1/r,1/o),r=Math.round(r/2),o=Math.round(o/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;const c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new I(1,1,1),new I(1,1,1),new I(1,1,1),new I(1,1,1),new I(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const h=bd;this.copyUniforms=Ka.clone(h.uniforms),this.blendMaterial=new Dt({uniforms:this.copyUniforms,vertexShader:h.vertexShader,fragmentShader:h.fragmentShader,blending:pe,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new ft,this.oldClearAlpha=1,this.basic=new Yi,this.fsQuad=new Sd(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(t,e){let i=Math.round(t/2),n=Math.round(e/2);this.renderTargetBright.setSize(i,n);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(i,n),this.renderTargetsVertical[r].setSize(i,n),this.separableBlurMaterials[r].uniforms.invSize.value=new mt(1/i,1/n),i=Math.round(i/2),n=Math.round(n/2)}render(t,e,i,n,r){t.getClearColor(this._oldClearColor),this.oldClearAlpha=t.getClearAlpha();const o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=i.texture,t.setRenderTarget(null),t.clear(),this.fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this.fsQuad.render(t);let a=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this.fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[l].uniforms.direction.value=lr.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this.fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=lr.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this.fsQuad.render(t),a=this.renderTargetsVertical[l];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this.fsQuad.render(t),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(i),this.fsQuad.render(t)),t.setClearColor(this._oldClearColor,this.oldClearAlpha),t.autoClear=o}getSeparableBlurMaterial(t){const e=[];for(let i=0;i<t;i++)e.push(.39894*Math.exp(-.5*i*i/(t*t))/t);return new Dt({defines:{KERNEL_RADIUS:t},uniforms:{colorTexture:{value:null},invSize:{value:new mt(.5,.5)},direction:{value:new mt(.5,.5)},gaussianCoefficients:{value:e}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(t){return new Dt({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}lr.BlurDirectionX=new mt(1,0);lr.BlurDirectionY=new mt(0,1);function gn(s){if(s===void 0)throw new ReferenceError("this hasn't been initialised - super() hasn't been called");return s}function wd(s,t){s.prototype=Object.create(t.prototype),s.prototype.constructor=s,s.__proto__=t}/*!
 * GSAP 3.15.1
 * https://gsap.com
 *
 * @license Copyright 2008-2026, GreenSock. All rights reserved.
 * Subject to the terms at https://gsap.com/standard-license
 * @author: Jack Doyle, jack@greensock.com
*/var Ei={autoSleep:120,force3D:"auto",nullTargetWarn:1,units:{lineHeight:""}},Gr={duration:.5,overwrite:!1,delay:0},Lc,He,ye,Fi=1e8,he=1/Fi,Jl=Math.PI*2,F1=Jl/4,N1=0,Td=Math.sqrt,B1=Math.cos,z1=Math.sin,ke=function(t){return typeof t=="string"},Ee=function(t){return typeof t=="function"},Sn=function(t){return typeof t=="number"},Ic=function(t){return typeof t>"u"},sn=function(t){return typeof t=="object"},hi=function(t){return t!==!1},Oc=function(){return typeof window<"u"},Ea=function(t){return Ee(t)||ke(t)},Ed=typeof ArrayBuffer=="function"&&ArrayBuffer.isView||function(){},Je=Array.isArray,k1=/random\([^)]+\)/g,G1=/,\s*/g,fu=/(?:-?\.?\d|\.)+/gi,Ad=/[-+=.]*\d+[.e\-+]*\d*[e\-+]*\d*/g,Ws=/[-+=.]*\d+[.e-]*\d*[a-z%]*/g,Ko=/[-+=.]*\d+\.?\d*(?:e-|e\+)?\d*/gi,Cd=/[+-]=-?[.\d]+/,H1=/[^,'"\[\]\s]+/gi,V1=/^[+\-=e\s\d]*\d+[.\d]*([a-z]*|%)\s*$/i,be,Ki,Ql,Uc,Ci={},Za={},Pd,Rd=function(t){return(Za=cr(t,Ci))&&pi},Fc=function(t,e){return console.warn("Invalid property",t,"set to",e,"Missing plugin? gsap.registerPlugin()")},Hr=function(t,e){return!e&&console.warn(t)},Dd=function(t,e){return t&&(Ci[t]=e)&&Za&&(Za[t]=e)||Ci},Vr=function(){return 0},W1={suppressEvents:!0,isStart:!0,kill:!1},ka={suppressEvents:!0,kill:!1},X1={suppressEvents:!0},Nc={},kn=[],tc={},Ld,xi={},Zo={},pu=30,Ga=[],Bc="",zc=function(t){var e=t[0],i,n;if(sn(e)||Ee(e)||(t=[t]),!(i=(e._gsap||{}).harness)){for(n=Ga.length;n--&&!Ga[n].targetTest(e););i=Ga[n]}for(n=t.length;n--;)t[n]&&(t[n]._gsap||(t[n]._gsap=new tf(t[n],i)))||t.splice(n,1);return t},fs=function(t){return t._gsap||zc(Ni(t))[0]._gsap},Id=function(t,e,i){return(i=t[e])&&Ee(i)?t[e]():Ic(i)&&t.getAttribute&&t.getAttribute(e)||i},ui=function(t,e){return(t=t.split(",")).forEach(e)||t},Ae=function(t){return Math.round(t*1e5)/1e5||0},Me=function(t){return Math.round(t*1e7)/1e7||0},Ks=function(t,e){var i=e.charAt(0),n=parseFloat(e.substr(2));return t=parseFloat(t),i==="+"?t+n:i==="-"?t-n:i==="*"?t*n:t/n},q1=function(t,e){for(var i=e.length,n=0;t.indexOf(e[n])<0&&++n<i;);return n<i},Ja=function(){var t=kn.length,e=kn.slice(0),i,n;for(tc={},kn.length=0,i=0;i<t;i++)n=e[i],n&&n._lazy&&(n.render(n._lazy[0],n._lazy[1],!0)._lazy=0)},kc=function(t){return!!(t._initted||t._startAt||t.add)},Od=function(t,e,i,n){kn.length&&!He&&Ja(),t.render(e,i,!!(He&&e<0&&kc(t))),kn.length&&!He&&Ja()},Ud=function(t){var e=parseFloat(t);return(e||e===0)&&(t+"").match(H1).length<2?e:ke(t)?t.trim():t},Fd=function(t){return t},Pi=function(t,e){for(var i in e)i in t||(t[i]=e[i]);return t},Y1=function(t){return function(e,i){for(var n in i)n in e||n==="duration"&&t||n==="ease"||(e[n]=i[n])}},cr=function(t,e){for(var i in e)t[i]=e[i];return t},mu=function s(t,e){for(var i in e)i!=="__proto__"&&i!=="constructor"&&i!=="prototype"&&(t[i]=sn(e[i])?s(t[i]||(t[i]={}),e[i]):e[i]);return t},Qa=function(t,e){var i={},n;for(n in t)n in e||(i[n]=t[n]);return i},Or=function(t){var e=t.parent||be,i=t.keyframes?Y1(Je(t.keyframes)):Pi;if(hi(t.inherit))for(;e;)i(t,e.vars.defaults),e=e.parent||e._dp;return t},j1=function(t,e){for(var i=t.length,n=i===e.length;n&&i--&&t[i]===e[i];);return i<0},Nd=function(t,e,i,n,r){var o=t[n],a;if(r)for(a=e[r];o&&o[r]>a;)o=o._prev;return o?(e._next=o._next,o._next=e):(e._next=t[i],t[i]=e),e._next?e._next._prev=e:t[n]=e,e._prev=o,e.parent=e._dp=t,e},fo=function(t,e,i,n){i===void 0&&(i="_first"),n===void 0&&(n="_last");var r=e._prev,o=e._next;r?r._next=o:t[i]===e&&(t[i]=o),o?o._prev=r:t[n]===e&&(t[n]=r),e._next=e._prev=e.parent=null},Hn=function(t,e){t.parent&&(!e||t.parent.autoRemoveChildren)&&t.parent.remove&&t.parent.remove(t),t._act=0},ps=function(t,e){if(t&&(!e||e._end>t._dur||e._start<0))for(var i=t;i;)i._dirty=1,i=i.parent;return t},$1=function(t){for(var e=t.parent;e&&e.parent;)e._dirty=1,e.totalDuration(),e=e.parent;return t},ec=function(t,e,i,n){return t._startAt&&(He?t._startAt.revert(ka):t.vars.immediateRender&&!t.vars.autoRevert||t._startAt.render(e,!0,n))},K1=function s(t){return!t||t._ts&&s(t.parent)},gu=function(t){return t._repeat?hr(t._tTime,t=t.duration()+t._rDelay)*t:0},hr=function(t,e){var i=Math.floor(t=Me(t/e));return t&&i===t?i-1:i},to=function(t,e){return(t-e._start)*e._ts+(e._ts>=0?0:e._dirty?e.totalDuration():e._tDur)},po=function(t){return t._end=Me(t._start+(t._tDur/Math.abs(t._ts||t._rts||he)||0))},mo=function(t,e){var i=t._dp;return i&&i.smoothChildTiming&&t._ts&&(t._start=Me(i._time-(t._ts>0?e/t._ts:((t._dirty?t.totalDuration():t._tDur)-e)/-t._ts)),po(t),i._dirty||ps(i,t)),t},Bd=function(t,e){var i;if((e._time||!e._dur&&e._initted||e._start<t._time&&(e._dur||!e.add))&&(i=to(t.rawTime(),e),(!e._dur||Jr(0,e.totalDuration(),i)-e._tTime>he)&&e.render(i,!0)),ps(t,e)._dp&&t._initted&&t._time>=t._dur&&t._ts){if(t._dur<t.duration())for(i=t;i._dp;)i.rawTime()>=0&&i.totalTime(i._tTime),i=i._dp;t._zTime=-he}},Qi=function(t,e,i,n){return e.parent&&Hn(e),e._start=Me((Sn(i)?i:!i&&eo(e)&&(!t._last||t._last._start>=t._time)?t._last?t._last._start:t._time:i||t!==be?Ii(t,i,e):t._time)+e._delay),e._end=Me(e._start+(e.totalDuration()/Math.abs(e.timeScale())||0)),Nd(t,e,"_first","_last",t._sort?"_start":0),eo(e)||(t._recent=e),n||Bd(t,e),t._ts<0&&mo(t,t._tTime),t},zd=function(t,e){return(Ci.ScrollTrigger||Fc("scrollTrigger",e))&&Ci.ScrollTrigger.create(e,t)},kd=function(t,e,i,n,r){if(Hc(t,e,r),!t._initted)return 1;if(!i&&t._pt&&!He&&(t._dur&&t.vars.lazy!==!1||!t._dur&&t.vars.lazy)&&Ld!==Mi.frame)return kn.push(t),t._lazy=[r,n],1},Z1=function s(t){var e=t.parent;return e&&e._ts&&e._initted&&!e._lock&&(e.rawTime()<0||s(e))},eo=function(t){var e=t.data;return e==="isFromStart"||e==="isStart"},J1=function(t,e,i,n){var r=t.ratio,o=e<0||!e&&(!t._start&&Z1(t)&&!(!t._initted&&eo(t))||(t._ts<0||t._dp._ts<0)&&!eo(t))?0:1,a=t._rDelay,l=0,c,h,u;if(a&&t._repeat&&(l=Jr(0,t._tDur,e),h=hr(l,a),t._yoyo&&h&1&&(o=1-o),h!==hr(t._tTime,a)&&(r=1-o,t.vars.repeatRefresh&&t._initted&&t.invalidate())),o!==r||He||n||t._zTime===he||!e&&t._zTime){if(!t._initted&&kd(t,e,n,i,l))return;for(u=t._zTime,t._zTime=e||(i?he:0),i||(i=e&&!u),t.ratio=o,t._from&&(o=1-o),t._time=0,t._tTime=l,c=t._pt;c;)c.r(o,c.d),c=c._next;e<0&&ec(t,e,i,!0),t._onUpdate&&!i&&Si(t,"onUpdate"),l&&t._repeat&&!i&&t.parent&&Si(t,"onRepeat"),(e>=t._tDur||e<0)&&t.ratio===o&&(o&&Hn(t,1),!i&&!He&&(Si(t,o?"onComplete":"onReverseComplete",!0),t._prom&&t._prom()))}else t._zTime||(t._zTime=e)},Q1=function(t,e,i){var n;if(i>e)for(n=t._first;n&&n._start<=i;){if(n.data==="isPause"&&n._start>e)return n;n=n._next}else for(n=t._last;n&&n._start>=i;){if(n.data==="isPause"&&n._start<e)return n;n=n._prev}},ur=function(t,e,i,n){var r=t._repeat,o=Me(e)||0,a=t._tTime/t._tDur;return a&&!n&&(t._time*=o/t._dur),t._dur=o,t._tDur=r?r<0?1e10:Me(o*(r+1)+t._rDelay*r):o,a>0&&!n&&mo(t,t._tTime=t._tDur*a),t.parent&&po(t),i||ps(t.parent,t),t},vu=function(t){return t instanceof li?ps(t):ur(t,t._dur)},tx={_start:0,endTime:Vr,totalDuration:Vr},Ii=function s(t,e,i){var n=t.labels,r=t._recent||tx,o=t.duration()>=Fi?r.endTime(!1):t._dur,a,l,c;return ke(e)&&(isNaN(e)||e in n)?(l=e.charAt(0),c=e.substr(-1)==="%",a=e.indexOf("="),l==="<"||l===">"?(a>=0&&(e=e.replace(/=/,"")),(l==="<"?r._start:r.endTime(r._repeat>=0))+(parseFloat(e.substr(1))||0)*(c?(a<0?r:i).totalDuration()/100:1)):a<0?(e in n||(n[e]=o),n[e]):(l=parseFloat(e.charAt(a-1)+e.substr(a+1)),c&&i&&(l=l/100*(Je(i)?i[0]:i).totalDuration()),a>1?s(t,e.substr(0,a-1),i)+l:o+l)):e==null?o:+e},Ur=function(t,e,i){var n=Sn(e[1]),r=(n?2:1)+(t<2?0:1),o=e[r],a,l;if(n&&(o.duration=e[1]),o.parent=i,t){for(a=o,l=i;l&&!("immediateRender"in a);)a=l.vars.defaults||{},l=hi(l.vars.inherit)&&l.parent;o.immediateRender=hi(a.immediateRender),t<2?o.runBackwards=1:o.startAt=e[r-1]}return new De(e[0],o,e[r+1])},qn=function(t,e){return t||t===0?e(t):e},Jr=function(t,e,i){return i<t?t:i>e?e:i},$e=function(t,e){return!ke(t)||!(e=V1.exec(t))?"":e[1]},ex=function(t,e,i){return qn(i,function(n){return Jr(t,e,n)})},ic=[].slice,Gd=function(t,e){return t&&sn(t)&&"length"in t&&(!e&&!t.length||t.length-1 in t&&sn(t[0]))&&!t.nodeType&&t!==Ki},ix=function(t,e,i){return i===void 0&&(i=[]),t.forEach(function(n){var r;return ke(n)&&!e||Gd(n,1)?(r=i).push.apply(r,Ni(n)):i.push(n)})||i},Ni=function(t,e,i){return ye&&!e&&ye.selector?ye.selector(t):ke(t)&&!i&&(Ql||!dr())?ic.call((e||Uc).querySelectorAll(t),0):Je(t)?ix(t,i):Gd(t)?ic.call(t,0):t?[t]:[]},nc=function(t){return t=Ni(t)[0]||Hr("Invalid scope")||{},function(e){var i=t.current||t.nativeElement||t;return Ni(e,i.querySelectorAll?i:i===t?Hr("Invalid scope")||Uc.createElement("div"):t)}},Hd=function(t){return t.sort(function(){return .5-Math.random()})},Vd=function(t){if(Ee(t))return t;var e=sn(t)?t:{each:t},i=ms(e.ease),n=e.from||0,r=parseFloat(e.base)||0,o={},a=n>0&&n<1,l=isNaN(n)||a,c=e.axis,h=n,u=n;return ke(n)?h=u={center:.5,edges:.5,end:1}[n]||0:!a&&l&&(h=n[0],u=n[1]),function(d,m,v){var g=(v||e).length,f=o[g],p,y,x,_,S,E,w,P,M;if(!f){if(M=e.grid==="auto"?0:(e.grid||[1,Fi])[1],!M){for(w=-Fi;w<(w=v[M++].getBoundingClientRect().left)&&M<g;);M<g&&M--}for(f=o[g]=[],p=l?Math.min(M,g)*h-.5:n%M,y=M===Fi?0:l?g*u/M-.5:n/M|0,w=0,P=Fi,E=0;E<g;E++)x=E%M-p,_=y-(E/M|0),f[E]=S=c?Math.abs(c==="y"?_:x):Td(x*x+_*_),S>w&&(w=S),S<P&&(P=S);n==="random"&&Hd(f),f.max=w-P,f.min=P,f.v=g=(parseFloat(e.amount)||parseFloat(e.each)*(M>g?g-1:c?c==="y"?g/M:M:Math.max(M,g/M))||0)*(n==="edges"?-1:1),f.b=g<0?r-g:r,f.u=$e(e.amount||e.each)||0,i=i&&g<0?mx(i):i}return g=(f[d]-f.min)/f.max||0,Me(f.b+(i?i(g):g)*f.v)+f.u}},sc=function(t){var e=Math.pow(10,((t+"").split(".")[1]||"").length);return function(i){var n=Me(Math.round(parseFloat(i)/t)*t*e);return(n-n%1)/e+(Sn(i)?0:$e(i))}},Wd=function(t,e){var i=Je(t),n,r;return!i&&sn(t)&&(n=i=t.radius||Fi,t.values?(t=Ni(t.values),(r=!Sn(t[0]))&&(n*=n)):t=sc(t.increment)),qn(e,i?Ee(t)?function(o){return r=t(o),Math.abs(r-o)<=n?r:o}:function(o){for(var a=parseFloat(r?o.x:o),l=parseFloat(r?o.y:0),c=Fi,h=0,u=t.length,d,m;u--;)r?(d=t[u].x-a,m=t[u].y-l,d=d*d+m*m):d=Math.abs(t[u]-a),d<c&&(c=d,h=u);return h=!n||c<=n?t[h]:o,r||h===o||Sn(o)?h:h+$e(o)}:sc(t))},Xd=function(t,e,i,n){return qn(Je(t)?!e:i===!0?!!(i=0):!n,function(){return Je(t)?t[~~(Math.random()*t.length)]:(i=i||1e-5)&&(n=i<1?Math.pow(10,(i+"").length-2):1)&&Math.floor(Math.round((t-i/2+Math.random()*(e-t+i*.99))/i)*i*n)/n})},nx=function(){for(var t=arguments.length,e=new Array(t),i=0;i<t;i++)e[i]=arguments[i];return function(n){return e.reduce(function(r,o){return o(r)},n)}},sx=function(t,e){return function(i){return t(parseFloat(i))+(e||$e(i))}},rx=function(t,e,i){return Yd(t,e,0,1,i)},qd=function(t,e,i){return qn(i,function(n){return t[~~e(n)]})},ax=function s(t,e,i){var n=e-t;return Je(t)?qd(t,s(0,t.length),e):qn(i,function(r){return(n+(r-t)%n)%n+t})},ox=function s(t,e,i){var n=e-t,r=n*2;return Je(t)?qd(t,s(0,t.length-1),e):qn(i,function(o){return o=(r+(o-t)%r)%r||0,t+(o>n?r-o:o)})},Wr=function(t){return t.replace(k1,function(e){var i=e.indexOf("[")+1,n=e.substring(i||7,i?e.indexOf("]"):e.length-1).split(G1);return Xd(i?n:+n[0],i?0:+n[1],+n[2]||1e-5)})},Yd=function(t,e,i,n,r){var o=e-t,a=n-i;return qn(r,function(l){return i+((l-t)/o*a||0)})},lx=function s(t,e,i,n){var r=isNaN(t+e)?0:function(m){return(1-m)*t+m*e};if(!r){var o=ke(t),a={},l,c,h,u,d;if(i===!0&&(n=1)&&(i=null),o)t={p:t},e={p:e};else if(Je(t)&&!Je(e)){for(h=[],u=t.length,d=u-2,c=1;c<u;c++)h.push(s(t[c-1],t[c]));u--,r=function(v){v*=u;var g=Math.min(d,~~v);return h[g](v-g)},i=e}else n||(t=cr(Je(t)?[]:{},t));if(!h){for(l in e)Gc.call(a,t,l,"get",e[l]);r=function(v){return Xc(v,a)||(o?t.p:t)}}}return qn(i,r)},_u=function(t,e,i){var n=t.labels,r=Fi,o,a,l;for(o in n)a=n[o]-e,a<0==!!i&&a&&r>(a=Math.abs(a))&&(l=o,r=a);return l},Si=function(t,e,i){var n=t.vars,r=n[e],o=ye,a=t._ctx,l,c,h;if(r)return l=n[e+"Params"],c=n.callbackScope||t,i&&kn.length&&Ja(),a&&(ye=a),h=l?r.apply(c,l):r.call(c),ye=o,h},Pr=function(t){return Hn(t),t.scrollTrigger&&t.scrollTrigger.kill(!!He),t.progress()<1&&Si(t,"onInterrupt"),t},Xs,jd=[],$d=function(t){if(t)if(t=!t.name&&t.default||t,Oc()||t.headless){var e=t.name,i=Ee(t),n=e&&!i&&t.init?function(){this._props=[]}:t,r={init:Vr,render:Xc,add:Gc,kill:Tx,modifier:wx,rawVars:0},o={targetTest:0,get:0,getSetter:Wc,aliases:{},register:0};if(dr(),t!==n){if(xi[e])return;Pi(n,Pi(Qa(t,r),o)),cr(n.prototype,cr(r,Qa(t,o))),xi[n.prop=e]=n,t.targetTest&&(Ga.push(n),Nc[e]=1),e=(e==="css"?"CSS":e.charAt(0).toUpperCase()+e.substr(1))+"Plugin"}Dd(e,n),t.register&&t.register(pi,n,di)}else jd.push(t)},de=255,Rr={aqua:[0,de,de],lime:[0,de,0],silver:[192,192,192],black:[0,0,0],maroon:[128,0,0],teal:[0,128,128],blue:[0,0,de],navy:[0,0,128],white:[de,de,de],olive:[128,128,0],yellow:[de,de,0],orange:[de,165,0],gray:[128,128,128],purple:[128,0,128],green:[0,128,0],red:[de,0,0],pink:[de,192,203],cyan:[0,de,de],transparent:[de,de,de,0]},Jo=function(t,e,i){return t+=t<0?1:t>1?-1:0,(t*6<1?e+(i-e)*t*6:t<.5?i:t*3<2?e+(i-e)*(2/3-t)*6:e)*de+.5|0},Kd=function(t,e,i){var n=t?Sn(t)?[t>>16,t>>8&de,t&de]:0:Rr.black,r,o,a,l,c,h,u,d,m,v;if(!n){if(t.substr(-1)===","&&(t=t.substr(0,t.length-1)),Rr[t])n=Rr[t];else if(t.charAt(0)==="#"){if(t.length<6&&(r=t.charAt(1),o=t.charAt(2),a=t.charAt(3),t="#"+r+r+o+o+a+a+(t.length===5?t.charAt(4)+t.charAt(4):"")),t.length===9)return n=parseInt(t.substr(1,6),16),[n>>16,n>>8&de,n&de,parseInt(t.substr(7),16)/255];t=parseInt(t.substr(1),16),n=[t>>16,t>>8&de,t&de]}else if(t.substr(0,3)==="hsl"){if(n=v=t.match(fu),!e)l=+n[0]%360/360,c=+n[1]/100,h=+n[2]/100,o=h<=.5?h*(c+1):h+c-h*c,r=h*2-o,n.length>3&&(n[3]*=1),n[0]=Jo(l+1/3,r,o),n[1]=Jo(l,r,o),n[2]=Jo(l-1/3,r,o);else if(~t.indexOf("="))return n=t.match(Ad),i&&n.length<4&&(n[3]=1),n}else n=t.match(fu)||Rr.transparent;n=n.map(Number)}return e&&!v&&(r=n[0]/de,o=n[1]/de,a=n[2]/de,u=Math.max(r,o,a),d=Math.min(r,o,a),h=(u+d)/2,u===d?l=c=0:(m=u-d,c=h>.5?m/(2-u-d):m/(u+d),l=u===r?(o-a)/m+(o<a?6:0):u===o?(a-r)/m+2:(r-o)/m+4,l*=60),n[0]=~~(l+.5),n[1]=~~(c*100+.5),n[2]=~~(h*100+.5)),i&&n.length<4&&(n[3]=1),n},Zd=function(t){var e=[],i=[],n=-1;return t.split(Gn).forEach(function(r){var o=r.match(Ws)||[];e.push.apply(e,o),i.push(n+=o.length+1)}),e.c=i,e},xu=function(t,e,i){var n="",r=(t+n).match(Gn),o=e?"hsla(":"rgba(",a=0,l,c,h,u;if(!r)return t;if(r=r.map(function(d){return(d=Kd(d,e,1))&&o+(e?d[0]+","+d[1]+"%,"+d[2]+"%,"+d[3]:d.join(","))+")"}),i&&(h=Zd(t),l=i.c,l.join(n)!==h.c.join(n)))for(c=t.replace(Gn,"1").split(Ws),u=c.length-1;a<u;a++)n+=c[a]+(~l.indexOf(a)?r.shift()||o+"0,0,0,0)":(h.length?h:r.length?r:i).shift());if(!c)for(c=t.split(Gn),u=c.length-1;a<u;a++)n+=c[a]+r[a];return n+c[u]},Gn=(function(){var s="(?:\\b(?:(?:rgb|rgba|hsl|hsla)\\(.+?\\))|\\B#(?:[0-9a-f]{3,4}){1,2}\\b",t;for(t in Rr)s+="|"+t+"\\b";return new RegExp(s+")","gi")})(),cx=/hsl[a]?\(/,Jd=function(t){var e=t.join(" "),i;if(Gn.lastIndex=0,Gn.test(e))return i=cx.test(e),t[1]=xu(t[1],i),t[0]=xu(t[0],i,Zd(t[1])),!0},Xr,Mi=(function(){var s=Date.now,t=500,e=33,i=s(),n=i,r=1e3/240,o=r,a=[],l,c,h,u,d,m,v=function g(f){var p=s()-n,y=f===!0,x,_,S,E;if((p>t||p<0)&&(i+=p-e),n+=p,S=n-i,x=S-o,(x>0||y)&&(E=++u.frame,d=S-u.time*1e3,u.time=S=S/1e3,o+=x+(x>=r?0:r-x),_=1),y||(l=c(g)),_)for(m=0;m<a.length;m++)a[m](S,d,E,f)};return u={time:0,frame:0,tick:function(){v(!0)},deltaRatio:function(f){return d/(1e3/(f||60))},wake:function(){Pd&&(!Ql&&Oc()&&(Ki=Ql=window,Uc=Ki.document||{},Ci.gsap=pi,(Ki.gsapVersions||(Ki.gsapVersions=[])).push(pi.version),Rd(Za||Ki.GreenSockGlobals||!Ki.gsap&&Ki||{}),jd.forEach($d)),h=typeof requestAnimationFrame<"u"&&requestAnimationFrame,l&&u.sleep(),c=h||function(f){return setTimeout(f,o-u.time*1e3+1|0)},Xr=1,v(2))},sleep:function(){(h?cancelAnimationFrame:clearTimeout)(l),Xr=0,c=Vr},lagSmoothing:function(f,p){t=f||1/0,e=Math.min(p||33,t)},fps:function(f){r=1e3/(f||240),o=u.time*1e3+r},add:function(f,p,y){var x=p?function(_,S,E,w){f(_,S,E,w),u.remove(x)}:f;return u.remove(f),a[y?"unshift":"push"](x),dr(),x},remove:function(f,p){~(p=a.indexOf(f))&&a.splice(p,1)&&m>=p&&m--},_listeners:a},u})(),dr=function(){return!Xr&&Mi.wake()},Zt={},hx=/^[\d.\-M][\d.\-,\s]/,ux=/["']/g,dx=function(t){for(var e={},i=t.substr(1,t.length-3).split(":"),n=i[0],r=1,o=i.length,a,l,c;r<o;r++)l=i[r],a=r!==o-1?l.lastIndexOf(","):l.length,c=l.substr(0,a),e[n]=isNaN(c)?c.replace(ux,"").trim():+c,n=l.substr(a+1).trim();return e},fx=function(t){var e=t.indexOf("(")+1,i=t.indexOf(")"),n=t.indexOf("(",e);return t.substring(e,~n&&n<i?t.indexOf(")",i+1):i)},px=function(t){var e=(t+"").split("("),i=Zt[e[0]];return i&&e.length>1&&i.config?i.config.apply(null,~t.indexOf("{")?[dx(e[1])]:fx(t).split(",").map(Ud)):Zt._CE&&hx.test(t)?Zt._CE("",t):i},mx=function(t){return function(e){return 1-t(1-e)}},ms=function(t,e){return t&&(Ee(t)?t:Zt[t]||px(t))||e},ys=function(t,e,i,n){i===void 0&&(i=function(l){return 1-e(1-l)}),n===void 0&&(n=function(l){return l<.5?e(l*2)/2:1-e((1-l)*2)/2});var r={easeIn:e,easeOut:i,easeInOut:n},o;return ui(t,function(a){Zt[a]=Ci[a]=r,Zt[o=a.toLowerCase()]=i;for(var l in r)Zt[o+(l==="easeIn"?".in":l==="easeOut"?".out":".inOut")]=Zt[a+"."+l]=r[l]}),r},Qd=function(t){return function(e){return e<.5?(1-t(1-e*2))/2:.5+t((e-.5)*2)/2}},Qo=function s(t,e,i){var n=e>=1?e:1,r=(i||(t?.3:.45))/(e<1?e:1),o=r/Jl*(Math.asin(1/n)||0),a=function(h){return h===1?1:n*Math.pow(2,-10*h)*z1((h-o)*r)+1},l=t==="out"?a:t==="in"?function(c){return 1-a(1-c)}:Qd(a);return r=Jl/r,l.config=function(c,h){return s(t,c,h)},l},tl=function s(t,e){e===void 0&&(e=1.70158);var i=function(o){return o?--o*o*((e+1)*o+e)+1:0},n=t==="out"?i:t==="in"?function(r){return 1-i(1-r)}:Qd(i);return n.config=function(r){return s(t,r)},n};ui("Linear,Quad,Cubic,Quart,Quint,Strong",function(s,t){var e=t<5?t+1:t;ys(s+",Power"+(e-1),t?function(i){return Math.pow(i,e)}:function(i){return i},function(i){return 1-Math.pow(1-i,e)},function(i){return i<.5?Math.pow(i*2,e)/2:1-Math.pow((1-i)*2,e)/2})});Zt.Linear.easeNone=Zt.none=Zt.Linear.easeIn;ys("Elastic",Qo("in"),Qo("out"),Qo());(function(s,t){var e=1/t,i=2*e,n=2.5*e,r=function(a){return a<e?s*a*a:a<i?s*Math.pow(a-1.5/t,2)+.75:a<n?s*(a-=2.25/t)*a+.9375:s*Math.pow(a-2.625/t,2)+.984375};ys("Bounce",function(o){return 1-r(1-o)},r)})(7.5625,2.75);ys("Expo",function(s){return Math.pow(2,10*(s-1))*s+s*s*s*s*s*s*(1-s)});ys("Circ",function(s){return-(Td(1-s*s)-1)});ys("Sine",function(s){return s===1?1:-B1(s*F1)+1});ys("Back",tl("in"),tl("out"),tl());Zt.SteppedEase=Zt.steps=Ci.SteppedEase={config:function(t,e){t===void 0&&(t=1);var i=1/t,n=t+(e?0:1),r=e?1:0,o=1-he;return function(a){return((n*Jr(0,o,a)|0)+r)*i}}};Gr.ease=Zt["quad.out"];ui("onComplete,onUpdate,onStart,onRepeat,onReverseComplete,onInterrupt",function(s){return Bc+=s+","+s+"Params,"});var tf=function(t,e){this.id=N1++,t._gsap=this,this.target=t,this.harness=e,this.get=e?e.get:Id,this.set=e?e.getSetter:Wc},qr=(function(){function s(e){this.vars=e,this._delay=+e.delay||0,(this._repeat=e.repeat===1/0?-2:e.repeat||0)&&(this._rDelay=e.repeatDelay||0,this._yoyo=!!e.yoyo||!!e.yoyoEase),this._ts=1,ur(this,+e.duration,1,1),this.data=e.data,ye&&(this._ctx=ye,ye.data.push(this)),Xr||Mi.wake()}var t=s.prototype;return t.delay=function(i){return i||i===0?(this.parent&&this.parent.smoothChildTiming&&this.startTime(this._start+i-this._delay),this._delay=i,this):this._delay},t.duration=function(i){return arguments.length?this.totalDuration(this._repeat>0?i+(i+this._rDelay)*this._repeat:i):this.totalDuration()&&this._dur},t.totalDuration=function(i){return arguments.length?(this._dirty=0,ur(this,this._repeat<0?i:(i-this._repeat*this._rDelay)/(this._repeat+1))):this._tDur},t.totalTime=function(i,n){if(dr(),!arguments.length)return this._tTime;var r=this._dp;if(r&&r.smoothChildTiming&&this._ts){for(mo(this,i),!r._dp||r.parent||Bd(r,this);r&&r.parent;)r.parent._time!==r._start+(r._ts>=0?r._tTime/r._ts:(r.totalDuration()-r._tTime)/-r._ts)&&r.totalTime(r._tTime,!0),r=r.parent;!this.parent&&this._dp.autoRemoveChildren&&(this._ts>0&&i<this._tDur||this._ts<0&&i>0||!this._tDur&&!i)&&Qi(this._dp,this,this._start-this._delay)}return(this._tTime!==i||!this._dur&&!n||this._initted&&Math.abs(this._zTime)===he||!this._initted&&this._dur&&i||!i&&!this._initted&&(this.add||this._ptLookup))&&(this._ts||(this._pTime=i),Od(this,i,n)),this},t.time=function(i,n){return arguments.length?this.totalTime(Math.min(this.totalDuration(),i+gu(this))%(this._dur+this._rDelay)||(i?this._dur:0),n):this._time},t.totalProgress=function(i,n){return arguments.length?this.totalTime(this.totalDuration()*i,n):this.totalDuration()?Math.min(1,this._tTime/this._tDur):this.rawTime()>=0&&this._initted?1:0},t.progress=function(i,n){return arguments.length?this.totalTime(this.duration()*(this._yoyo&&!(this.iteration()&1)?1-i:i)+gu(this),n):this.duration()?Math.min(1,this._time/this._dur):this.rawTime()>0?1:0},t.iteration=function(i,n){var r=this.duration()+this._rDelay;return arguments.length?this.totalTime(this._time+(i-1)*r,n):this._repeat?hr(this._tTime,r)+1:1},t.timeScale=function(i,n){if(!arguments.length)return this._rts===-he?0:this._rts;if(this._rts===i)return this;var r=this.parent&&this._ts?to(this.parent._time,this):this._tTime,o=this._rts<0;this._rts=+i||0,this._ts=this._ps||i===-he?0:this._rts;var a=this.totalDuration();return(o!==this._rts<0||r>0&&r<a)&&this.totalTime(Jr(-Math.abs(this._delay),a,r),n!==!1),po(this),$1(this)},t.paused=function(i){if(!arguments.length)return this._ps;if(this._ps!==i)if(this._ps=i,i)this._pTime=this._tTime||Math.max(-this._delay,this.rawTime()),this._ts=this._act=0;else{dr(),this._ts=this._rts;var n=this.parent&&!this.parent.smoothChildTiming?this.rawTime():this._tTime||this._pTime,r=this.progress()===1&&Math.abs(this._zTime)!==he,o;if(r)for(this._tTime-=he,o=this._first;o;){if(!o._dur&&o._zTime<0&&o._ts&&o._start<=n+he){r=!1;break}o=o._next}this.totalTime(n,r)}return this},t.startTime=function(i){if(arguments.length){this._start=Me(i);var n=this.parent||this._dp;return n&&(n._sort||!this.parent)&&Qi(n,this,this._start-this._delay),this}return this._start},t.endTime=function(i){return this._start+(hi(i)?this.totalDuration():this.duration())/Math.abs(this._ts||1)},t.rawTime=function(i){var n=this.parent||this._dp;return n?i&&(!this._ts||this._repeat&&this._time&&this.totalProgress()<1)?this._tTime%(this._dur+this._rDelay):this._ts?to(n.rawTime(i),this):this._tTime:this._tTime},t.revert=function(i){i===void 0&&(i=X1);var n=He;return He=i,kc(this)&&(this.timeline&&this.timeline.revert(i),this.totalTime(-.01,i.suppressEvents)),this.data!=="nested"&&i.kill!==!1&&this.kill(),He=n,this},t.globalTime=function(i){for(var n=this,r=arguments.length?i:n.rawTime();n;)r=n._start+r/(Math.abs(n._ts)||1),n=n._dp;return!this.parent&&this._sat?this._sat.globalTime(i):r},t.repeat=function(i){return arguments.length?(this._repeat=i===1/0?-2:i,vu(this)):this._repeat===-2?1/0:this._repeat},t.repeatDelay=function(i){if(arguments.length){var n=this._time;return this._rDelay=i,vu(this),n?this.time(n):this}return this._rDelay},t.yoyo=function(i){return arguments.length?(this._yoyo=i,this):this._yoyo},t.seek=function(i,n){return this.totalTime(Ii(this,i),hi(n))},t.restart=function(i,n){return this.play().totalTime(i?-this._delay:0,hi(n)),this._dur||(this._zTime=-he),this},t.play=function(i,n){return i!=null&&this.seek(i,n),this.reversed(!1).paused(!1)},t.reverse=function(i,n){return i!=null&&this.seek(i||this.totalDuration(),n),this.reversed(!0).paused(!1)},t.pause=function(i,n){return i!=null&&this.seek(i,n),this.paused(!0)},t.resume=function(){return this.paused(!1)},t.reversed=function(i){return arguments.length?(!!i!==this.reversed()&&this.timeScale(-this._rts||(i?-he:0)),this):this._rts<0},t.invalidate=function(){return this._initted=this._act=0,this._zTime=-he,this},t.isActive=function(){var i=this.parent||this._dp,n=this._start,r;return!!(!i||this._ts&&this._initted&&i.isActive()&&(r=i.rawTime(!0))>=n&&r<this.endTime(!0)-he)},t.eventCallback=function(i,n,r){var o=this.vars;return arguments.length>1?(n?(o[i]=n,r&&(o[i+"Params"]=r),i==="onUpdate"&&(this._onUpdate=n)):delete o[i],this):o[i]},t.then=function(i){var n=this,r=n._prom;return new Promise(function(o){var a=Ee(i)?i:Fd,l=function(){var h=n.then;n.then=null,r&&r(),Ee(a)&&(a=a(n))&&(a.then||a===n)&&(n.then=h),o(a),n.then=h};n._initted&&n.totalProgress()===1&&n._ts>=0||!n._tTime&&n._ts<0?l():n._prom=l})},t.kill=function(){Pr(this)},s})();Pi(qr.prototype,{_time:0,_start:0,_end:0,_tTime:0,_tDur:0,_dirty:0,_repeat:0,_yoyo:!1,parent:null,_initted:!1,_rDelay:0,_ts:1,_dp:0,ratio:0,_zTime:-he,_prom:0,_ps:!1,_rts:1});var li=(function(s){wd(t,s);function t(i,n){var r;return i===void 0&&(i={}),r=s.call(this,i)||this,r.labels={},r.smoothChildTiming=!!i.smoothChildTiming,r.autoRemoveChildren=!!i.autoRemoveChildren,r._sort=hi(i.sortChildren),be&&Qi(i.parent||be,gn(r),n),i.reversed&&r.reverse(),i.paused&&r.paused(!0),i.scrollTrigger&&zd(gn(r),i.scrollTrigger),r}var e=t.prototype;return e.to=function(n,r,o){return Ur(0,arguments,this),this},e.from=function(n,r,o){return Ur(1,arguments,this),this},e.fromTo=function(n,r,o,a){return Ur(2,arguments,this),this},e.set=function(n,r,o){return r.duration=0,r.parent=this,Or(r).repeatDelay||(r.repeat=0),r.immediateRender=!!r.immediateRender,new De(n,r,Ii(this,o),1),this},e.call=function(n,r,o){return Qi(this,De.delayedCall(0,n,r),o)},e.staggerTo=function(n,r,o,a,l,c,h){return o.duration=r,o.stagger=o.stagger||a,o.onComplete=c,o.onCompleteParams=h,o.parent=this,new De(n,o,Ii(this,l)),this},e.staggerFrom=function(n,r,o,a,l,c,h){return o.runBackwards=1,Or(o).immediateRender=hi(o.immediateRender),this.staggerTo(n,r,o,a,l,c,h)},e.staggerFromTo=function(n,r,o,a,l,c,h,u){return a.startAt=o,Or(a).immediateRender=hi(a.immediateRender),this.staggerTo(n,r,a,l,c,h,u)},e.render=function(n,r,o){var a=this._time,l=this._dirty?this.totalDuration():this._tDur,c=this._dur,h=n<=0?0:Me(n),u=this._zTime<0!=n<0&&(this._initted||!c),d,m,v,g,f,p,y,x,_,S,E,w;if(this!==be&&h>l&&n>=0&&(h=l),h!==this._tTime||o||u){if(a!==this._time&&c&&(h+=this._time-a,n+=this._time-a),d=h,_=this._start,x=this._ts,p=!x,u&&(c||(a=this._zTime),(n||!r)&&(this._zTime=n)),this._repeat){if(E=this._yoyo,f=c+this._rDelay,this._repeat<-1&&n<0)return this.totalTime(f*100+n,r,o);if(d=Me(h%f),h===l?(g=this._repeat,d=c):(S=Me(h/f),g=~~S,g&&g===S&&(d=c,g--),d>c&&(d=c)),S=hr(this._tTime,f),!a&&this._tTime&&S!==g&&this._tTime-S*f-this._dur<=0&&(S=g),E&&g&1&&(d=c-d,w=1),g!==S&&!this._lock){var P=E&&S&1,M=P===(E&&g&1);if(g<S&&(P=!P),a=P?0:h%c?c:h,this._lock=1,this.render(a||(w?0:Me(g*f)),r,!c)._lock=0,this._tTime=h,!r&&this.parent&&Si(this,"onRepeat"),this.vars.repeatRefresh&&!w&&(this.invalidate()._lock=1,S=g),a&&a!==this._time||p!==!this._ts||this.vars.onRepeat&&!this.parent&&!this._act)return this;if(c=this._dur,l=this._tDur,M&&(this._lock=2,a=P?c:-1e-4,this.render(a,!0),this.vars.repeatRefresh&&!w&&this.invalidate()),this._lock=0,!this._ts&&!p)return this}}if(this._hasPause&&!this._forcing&&this._lock<2&&(y=Q1(this,Me(a),Me(d)),y&&(h-=d-(d=y._start))),this._tTime=h,this._time=d,this._act=!!x,this._initted||(this._onUpdate=this.vars.onUpdate,this._initted=1,this._zTime=n,a=0),!a&&h&&c&&!r&&!S&&(Si(this,"onStart"),this._tTime!==h))return this;if(d>=a&&n>=0)for(m=this._first;m;){if(v=m._next,(m._act||d>=m._start)&&m._ts&&y!==m){if(m.parent!==this)return this.render(n,r,o);if(m.render(m._ts>0?(d-m._start)*m._ts:(m._dirty?m.totalDuration():m._tDur)+(d-m._start)*m._ts,r,o),d!==this._time||!this._ts&&!p){y=0,v&&(h+=this._zTime=-he);break}}m=v}else{m=this._last;for(var b=n<0?n:d;m;){if(v=m._prev,(m._act||b<=m._end)&&m._ts&&y!==m){if(m.parent!==this)return this.render(n,r,o);if(m.render(m._ts>0?(b-m._start)*m._ts:(m._dirty?m.totalDuration():m._tDur)+(b-m._start)*m._ts,r,o||He&&kc(m)),d!==this._time||!this._ts&&!p){y=0,v&&(h+=this._zTime=b?-he:he);break}}m=v}}if(y&&!r&&(this.pause(),y.render(d>=a?0:-he)._zTime=d>=a?1:-1,this._ts))return this._start=_,po(this),this.render(n,r,o);this._onUpdate&&!r&&Si(this,"onUpdate",!0),(h===l&&this._tTime>=this.totalDuration()||!h&&a)&&(_===this._start||Math.abs(x)!==Math.abs(this._ts))&&(this._lock||((n||!c)&&(h===l&&this._ts>0||!h&&this._ts<0)&&Hn(this,1),!r&&!(n<0&&!a)&&(h||a||!l)&&(Si(this,h===l&&n>=0?"onComplete":"onReverseComplete",!0),this._prom&&!(h<l&&this.timeScale()>0)&&this._prom())))}return this},e.add=function(n,r){var o=this;if(Sn(r)||(r=Ii(this,r,n)),!(n instanceof qr)){if(Je(n))return n.forEach(function(a){return o.add(a,r)}),this;if(ke(n))return this.addLabel(n,r);if(Ee(n))n=De.delayedCall(0,n);else return this}return this!==n?Qi(this,n,r):this},e.getChildren=function(n,r,o,a){n===void 0&&(n=!0),r===void 0&&(r=!0),o===void 0&&(o=!0),a===void 0&&(a=-Fi);for(var l=[],c=this._first;c;)c._start>=a&&(c instanceof De?r&&l.push(c):(o&&l.push(c),n&&l.push.apply(l,c.getChildren(!0,r,o)))),c=c._next;return l},e.getById=function(n){for(var r=this.getChildren(1,1,1),o=r.length;o--;)if(r[o].vars.id===n)return r[o]},e.remove=function(n){return ke(n)?this.removeLabel(n):Ee(n)?this.killTweensOf(n):(n.parent===this&&fo(this,n),n===this._recent&&(this._recent=this._last),ps(this))},e.totalTime=function(n,r){return arguments.length?(this._forcing=1,!this._dp&&this._ts&&(this._start=Me(Mi.time-(this._ts>0?n/this._ts:(this.totalDuration()-n)/-this._ts))),s.prototype.totalTime.call(this,n,r),this._forcing=0,this):this._tTime},e.addLabel=function(n,r){return this.labels[n]=Ii(this,r),this},e.removeLabel=function(n){return delete this.labels[n],this},e.addPause=function(n,r,o){var a=De.delayedCall(0,r||Vr,o);return a.data="isPause",this._hasPause=1,Qi(this,a,Ii(this,n))},e.removePause=function(n){var r=this._first;for(n=Ii(this,n);r;)r._start===n&&r.data==="isPause"&&Hn(r),r=r._next},e.killTweensOf=function(n,r,o){for(var a=this.getTweensOf(n,o),l=a.length;l--;)On!==a[l]&&a[l].kill(n,r);return this},e.getTweensOf=function(n,r){for(var o=[],a=Ni(n),l=this._first,c=Sn(r),h;l;)l instanceof De?q1(l._targets,a)&&(c?(!On||l._initted&&l._ts)&&l.globalTime(0)<=r&&l.globalTime(l.totalDuration())>r:!r||l.isActive())&&o.push(l):(h=l.getTweensOf(a,r)).length&&o.push.apply(o,h),l=l._next;return o},e.tweenTo=function(n,r){r=r||{};var o=this,a=Ii(o,n),l=r,c=l.startAt,h=l.onStart,u=l.onStartParams,d=l.immediateRender,m,v=De.to(o,Pi({ease:r.ease||"none",lazy:!1,immediateRender:!1,time:a,overwrite:"auto",duration:r.duration||Math.abs((a-(c&&"time"in c?c.time:o._time))/o.timeScale())||he,onStart:function(){if(o.pause(),!m){var f=r.duration||Math.abs((a-(c&&"time"in c?c.time:o._time))/o.timeScale());v._dur!==f&&ur(v,f,0,1).render(v._time,!0,!0),m=1}h&&h.apply(v,u||[])}},r));return d?v.render(0):v},e.tweenFromTo=function(n,r,o){return this.tweenTo(r,Pi({startAt:{time:Ii(this,n)}},o))},e.recent=function(){return this._recent},e.nextLabel=function(n){return n===void 0&&(n=this._time),_u(this,Ii(this,n))},e.previousLabel=function(n){return n===void 0&&(n=this._time),_u(this,Ii(this,n),1)},e.currentLabel=function(n){return arguments.length?this.seek(n,!0):this.previousLabel(this._time+he)},e.shiftChildren=function(n,r,o){o===void 0&&(o=0);var a=this._first,l=this.labels,c;for(n=Me(n);a;)a._start>=o&&(a._start+=n,a._end+=n),a=a._next;if(r)for(c in l)l[c]>=o&&(l[c]+=n);return ps(this)},e.invalidate=function(n){var r=this._first;for(this._lock=0;r;)r.invalidate(n),r=r._next;return s.prototype.invalidate.call(this,n)},e.clear=function(n){n===void 0&&(n=!0);for(var r=this._first,o;r;)o=r._next,this.remove(r),r=o;return this._dp&&(this._time=this._tTime=this._pTime=0),n&&(this.labels={}),ps(this)},e.totalDuration=function(n){var r=0,o=this,a=o._last,l=Fi,c,h,u;if(arguments.length)return o.timeScale((o._repeat<0?o.duration():o.totalDuration())/(o.reversed()?-n:n));if(o._dirty){for(u=o.parent;a;)c=a._prev,a._dirty&&a.totalDuration(),h=a._start,h>l&&o._sort&&a._ts&&!o._lock?(o._lock=1,Qi(o,a,h-a._delay,1)._lock=0):l=h,h<0&&a._ts&&(r-=h,(!u&&!o._dp||u&&u.smoothChildTiming)&&(o._start+=Me(h/o._ts),o._time-=h,o._tTime-=h),o.shiftChildren(-h,!1,-1/0),l=0),a._end>r&&a._ts&&(r=a._end),a=c;ur(o,o===be&&o._time>r?o._time:r,1,1),o._dirty=0}return o._tDur},t.updateRoot=function(n){if(be._ts&&(Od(be,to(n,be)),Ld=Mi.frame),Mi.frame>=pu){pu+=Ei.autoSleep||120;var r=be._first;if((!r||!r._ts)&&Ei.autoSleep&&Mi._listeners.length<2){for(;r&&!r._ts;)r=r._next;r||Mi.sleep()}}},t})(qr);Pi(li.prototype,{_lock:0,_hasPause:0,_forcing:0});var gx=function(t,e,i,n,r,o,a){var l=new di(this._pt,t,e,0,1,af,null,r),c=0,h=0,u,d,m,v,g,f,p,y;for(l.b=i,l.e=n,i+="",n+="",(p=~n.indexOf("random("))&&(n=Wr(n)),o&&(y=[i,n],o(y,t,e),i=y[0],n=y[1]),d=i.match(Ko)||[];u=Ko.exec(n);)v=u[0],g=n.substring(c,u.index),m?m=(m+1)%5:g.substr(-5)==="rgba("&&(m=1),v!==d[h++]&&(f=parseFloat(d[h-1])||0,l._pt={_next:l._pt,p:g||h===1?g:",",s:f,c:v.charAt(1)==="="?Ks(f,v)-f:parseFloat(v)-f,m:m&&m<4?Math.round:0},c=Ko.lastIndex);return l.c=c<n.length?n.substring(c,n.length):"",l.fp=a,(Cd.test(n)||p)&&(l.e=0),this._pt=l,l},Gc=function(t,e,i,n,r,o,a,l,c,h){Ee(n)&&(n=n(r||0,t,o));var u=t[e],d=i!=="get"?i:Ee(u)?c?t[e.indexOf("set")||!Ee(t["get"+e.substr(3)])?e:"get"+e.substr(3)](c):t[e]():u,m=Ee(u)?c?Mx:sf:Vc,v;if(ke(n)&&(~n.indexOf("random(")&&(n=Wr(n)),n.charAt(1)==="="&&(v=Ks(d,n)+($e(d)||0),(v||v===0)&&(n=v))),!h||d!==n||rc)return!isNaN(d*n)&&n!==""?(v=new di(this._pt,t,e,+d||0,n-(d||0),typeof u=="boolean"?Sx:rf,0,m),c&&(v.fp=c),a&&v.modifier(a,this,t),this._pt=v):(!u&&!(e in t)&&Fc(e,n),gx.call(this,t,e,d,n,m,l||Ei.stringFilter,c))},vx=function(t,e,i,n,r){if(Ee(t)&&(t=Fr(t,r,e,i,n)),!sn(t)||t.style&&t.nodeType||Je(t)||Ed(t))return ke(t)?Fr(t,r,e,i,n):t;var o={},a;for(a in t)o[a]=Fr(t[a],r,e,i,n);return o},ef=function(t,e,i,n,r,o){var a,l,c,h;if(xi[t]&&(a=new xi[t]).init(r,a.rawVars?e[t]:vx(e[t],n,r,o,i),i,n,o)!==!1&&(i._pt=l=new di(i._pt,r,t,0,1,a.render,a,0,a.priority),i!==Xs))for(c=i._ptLookup[i._targets.indexOf(r)],h=a._props.length;h--;)c[a._props[h]]=l;return a},On,rc,Hc=function s(t,e,i){var n=t.vars,r=n.ease,o=n.startAt,a=n.immediateRender,l=n.lazy,c=n.onUpdate,h=n.runBackwards,u=n.yoyoEase,d=n.keyframes,m=n.autoRevert,v=t._dur,g=t._startAt,f=t._targets,p=t.parent,y=p&&p.data==="nested"?p.vars.targets:f,x=t._overwrite==="auto"&&!Lc,_=t.timeline,S=n.easeReverse||u,E,w,P,M,b,C,L,D,U,N,B,G,F;if(_&&(!d||!r)&&(r="none"),t._ease=ms(r,Gr.ease),t._rEase=S&&(ms(S)||t._ease),t._from=!_&&!!n.runBackwards,t._from&&(t.ratio=1),!_||d&&!n.stagger){if(D=f[0]?fs(f[0]).harness:0,G=D&&n[D.prop],E=Qa(n,Nc),g&&(g._zTime<0&&g.progress(1),e<0&&h&&a&&!m?g.render(-1,!0):g.revert(h&&v?ka:W1),g._lazy=0),o){if(Hn(t._startAt=De.set(f,Pi({data:"isStart",overwrite:!1,parent:p,immediateRender:!0,lazy:!g&&hi(l),startAt:null,delay:0,onUpdate:c&&function(){return Si(t,"onUpdate")},stagger:0},o))),t._startAt._dp=0,t._startAt._sat=t,e<0&&(He||!a&&!m)&&t._startAt.revert(ka),a&&v&&e<=0&&i<=0){e&&(t._zTime=e);return}}else if(h&&v&&!g){if(e&&(a=!1),P=Pi({overwrite:!1,data:"isFromStart",lazy:a&&!g&&hi(l),immediateRender:a,stagger:0,parent:p},E),G&&(P[D.prop]=G),Hn(t._startAt=De.set(f,P)),t._startAt._dp=0,t._startAt._sat=t,e<0&&(He?t._startAt.revert(ka):t._startAt.render(-1,!0)),t._zTime=e,!a)s(t._startAt,he,he);else if(!e)return}for(t._pt=t._ptCache=0,l=v&&hi(l)||l&&!v,w=0;w<f.length;w++){if(b=f[w],L=b._gsap||zc(f)[w]._gsap,t._ptLookup[w]=N={},tc[L.id]&&kn.length&&Ja(),B=y===f?w:y.indexOf(b),D&&(U=new D).init(b,G||E,t,B,y)!==!1&&(t._pt=M=new di(t._pt,b,U.name,0,1,U.render,U,0,U.priority),U._props.forEach(function(Z){N[Z]=M}),U.priority&&(C=1)),!D||G)for(P in E)xi[P]&&(U=ef(P,E,t,B,b,y))?U.priority&&(C=1):N[P]=M=Gc.call(t,b,P,"get",E[P],B,y,0,n.stringFilter);t._op&&t._op[w]&&t.kill(b,t._op[w]),x&&t._pt&&(On=t,be.killTweensOf(b,N,t.globalTime(e)),F=!t.parent,On=0),t._pt&&l&&(tc[L.id]=1)}C&&of(t),t._onInit&&t._onInit(t)}t._onUpdate=c,t._initted=(!t._op||t._pt)&&!F,d&&e<=0&&_.render(Fi,!0,!0)},_x=function(t,e,i,n,r,o,a,l){var c=(t._pt&&t._ptCache||(t._ptCache={}))[e],h,u,d,m;if(!c)for(c=t._ptCache[e]=[],d=t._ptLookup,m=t._targets.length;m--;){if(h=d[m][e],h&&h.d&&h.d._pt)for(h=h.d._pt;h&&h.p!==e&&h.fp!==e;)h=h._next;if(!h)return rc=1,t.vars[e]="+=0",Hc(t,a),rc=0,l?Hr(e+" not eligible for reset. Try splitting into individual properties"):1;c.push(h)}for(m=c.length;m--;)u=c[m],h=u._pt||u,h.s=(n||n===0)&&!r?n:h.s+(n||0)+o*h.c,h.c=i-h.s,u.e&&(u.e=Ae(i)+$e(u.e)),u.b&&(u.b=h.s+$e(u.b))},xx=function(t,e){var i=t[0]?fs(t[0]).harness:0,n=i&&i.aliases,r,o,a,l;if(!n)return e;r=cr({},e);for(o in n)if(o in r)for(l=n[o].split(","),a=l.length;a--;)r[l[a]]=r[o];return r},yx=function(t,e,i,n){var r=e.ease||n||"power1.inOut",o,a;if(Je(e))a=i[t]||(i[t]=[]),e.forEach(function(l,c){return a.push({t:c/(e.length-1)*100,v:l,e:r})});else for(o in e)a=i[o]||(i[o]=[]),o==="ease"||a.push({t:parseFloat(t),v:e[o],e:r})},Fr=function(t,e,i,n,r){return Ee(t)?t.call(e,i,n,r):ke(t)&&~t.indexOf("random(")?Wr(t):t},io=Bc+"repeat,repeatDelay,yoyo,repeatRefresh,yoyoEase,easeReverse,autoRevert",nf={};ui(io+",id,stagger,delay,duration,paused,scrollTrigger",function(s){return nf[s]=1});io=io.split(",");var De=(function(s){wd(t,s);function t(i,n,r,o){var a;typeof n=="number"&&(r.duration=n,n=r,r=null),a=s.call(this,o?n:Or(n))||this;var l=a.vars,c=l.duration,h=l.delay,u=l.immediateRender,d=l.stagger,m=l.overwrite,v=l.keyframes,g=l.defaults,f=l.scrollTrigger,p=n.parent||be,y=(Je(i)||Ed(i)?Sn(i[0]):"length"in n)?[i]:Ni(i),x,_,S,E,w,P,M,b;if(a._targets=y.length?zc(y):Hr("GSAP target "+i+" not found. https://gsap.com",!Ei.nullTargetWarn)||[],a._ptLookup=[],a._overwrite=m,v||d||Ea(c)||Ea(h)){n=a.vars;var C=n.easeReverse||n.yoyoEase;if(x=a.timeline=new li({data:"nested",defaults:g||{},targets:p&&p.data==="nested"?p.vars.targets:y}),x.kill(),x.parent=x._dp=gn(a),x._start=0,d||Ea(c)||Ea(h)){if(E=y.length,M=d&&Vd(d),sn(d))for(w in d)~io.indexOf(w)&&(b||(b={}),b[w]=d[w]);for(_=0;_<E;_++)S=Qa(n,nf),S.stagger=0,C&&(S.easeReverse=C),b&&cr(S,b),P=y[_],S.duration=+Fr(c,gn(a),_,P,y),S.delay=(+Fr(h,gn(a),_,P,y)||0)-a._delay,!d&&E===1&&S.delay&&(a._delay=h=S.delay,a._start+=h,S.delay=0),x.to(P,S,M?M(_,P,y):0),x._ease=Zt.none;x.duration()?c=h=0:a.timeline=0}else if(v){Or(Pi(x.vars.defaults,{ease:"none"})),x._ease=ms(v.ease||n.ease||"none");var L=0,D,U,N;if(Je(v))v.forEach(function(B){return x.to(y,B,">")}),x.duration();else{S={};for(w in v)w==="ease"||w==="easeEach"||yx(w,v[w],S,v.easeEach);for(w in S)for(D=S[w].sort(function(B,G){return B.t-G.t}),L=0,_=0;_<D.length;_++)U=D[_],N={ease:U.e,duration:(U.t-(_?D[_-1].t:0))/100*c},N[w]=U.v,x.to(y,N,L),L+=N.duration;x.duration()<c&&x.to({},{duration:c-x.duration()})}}c||a.duration(c=x.duration())}else a.timeline=0;return m===!0&&!Lc&&(On=gn(a),be.killTweensOf(y),On=0),Qi(p,gn(a),r),n.reversed&&a.reverse(),n.paused&&a.paused(!0),(u||!c&&!v&&a._start===Me(p._time)&&hi(u)&&K1(gn(a))&&p.data!=="nested")&&(a._tTime=-he,a.render(Math.max(0,-h)||0)),f&&zd(gn(a),f),a}var e=t.prototype;return e.render=function(n,r,o){var a=this._time,l=this._tDur,c=this._dur,h=n<0,u=n>l-he&&!h?l:n<he?0:n,d,m,v,g,f,p,y,x;if(!c)J1(this,n,r,o);else if(u!==this._tTime||!n||o||!this._initted&&this._tTime||this._startAt&&this._zTime<0!==h||this._lazy){if(d=u,x=this.timeline,this._repeat){if(g=c+this._rDelay,this._repeat<-1&&h)return this.totalTime(g*100+n,r,o);if(d=Me(u%g),u===l?(v=this._repeat,d=c):(f=Me(u/g),v=~~f,v&&v===f?(d=c,v--):d>c&&(d=c)),p=this._yoyo&&v&1,p&&(d=c-d),f=hr(this._tTime,g),d===a&&!o&&this._initted&&v===f)return this._tTime=u,this;v!==f&&this.vars.repeatRefresh&&!p&&!this._lock&&d!==g&&this._initted&&(this._lock=o=1,this.render(Me(g*v),!0).invalidate()._lock=0)}if(!this._initted){if(kd(this,h?n:d,o,r,u))return this._tTime=0,this;if(a!==this._time&&!(o&&this.vars.repeatRefresh&&v!==f))return this;if(c!==this._dur)return this.render(n,r,o)}if(this._rEase){var _=d<a;if(_!==this._inv){var S=_?a:c-a;this._inv=_,this._from&&(this.ratio=1-this.ratio),this._invRatio=this.ratio,this._invTime=a,this._invRecip=S?(_?-1:1)/S:0,this._invScale=_?-this.ratio:1-this.ratio,this._invEase=_?this._rEase:this._ease}this.ratio=y=this._invRatio+this._invScale*this._invEase((d-this._invTime)*this._invRecip)}else this.ratio=y=this._ease(d/c);if(this._from&&(this.ratio=y=1-y),this._tTime=u,this._time=d,!this._act&&this._ts&&(this._act=1,this._lazy=0),!a&&u&&!r&&!f&&(Si(this,"onStart"),this._tTime!==u))return this;for(m=this._pt;m;)m.r(y,m.d),m=m._next;x&&x.render(n<0?n:x._dur*x._ease(d/this._dur),r,o)||this._startAt&&(this._zTime=n),this._onUpdate&&!r&&(h&&ec(this,n,r,o),Si(this,"onUpdate")),this._repeat&&v!==f&&this.vars.onRepeat&&!r&&this.parent&&Si(this,"onRepeat"),(u===this._tDur||!u)&&this._tTime===u&&(h&&!this._onUpdate&&ec(this,n,!0,!0),(n||!c)&&(u===this._tDur&&this._ts>0||!u&&this._ts<0)&&Hn(this,1),!r&&!(h&&!a)&&(u||a||p)&&(Si(this,u===l?"onComplete":"onReverseComplete",!0),this._prom&&!(u<l&&this.timeScale()>0)&&this._prom()))}return this},e.targets=function(){return this._targets},e.invalidate=function(n){return(!n||!this.vars.runBackwards)&&(this._startAt=0),this._pt=this._op=this._onUpdate=this._lazy=this.ratio=0,this._ptLookup=[],this.timeline&&this.timeline.invalidate(n),s.prototype.invalidate.call(this,n)},e.resetTo=function(n,r,o,a,l){Xr||Mi.wake(),this._ts||this.play();var c=Math.min(this._dur,(this._dp._time-this._start)*this._ts),h;return this._initted||Hc(this,c),h=this._ease(c/this._dur),_x(this,n,r,o,a,h,c,l)?this.resetTo(n,r,o,a,1):(mo(this,0),this.parent||Nd(this._dp,this,"_first","_last",this._dp._sort?"_start":0),this.render(0))},e.kill=function(n,r){if(r===void 0&&(r="all"),!n&&(!r||r==="all"))return this._lazy=this._pt=0,this.parent?Pr(this):this.scrollTrigger&&this.scrollTrigger.kill(!!He),this;if(this.timeline){var o=this.timeline.totalDuration();return this.timeline.killTweensOf(n,r,On&&On.vars.overwrite!==!0)._first||Pr(this),this.parent&&o!==this.timeline.totalDuration()&&ur(this,this._dur*this.timeline._tDur/o,0,1),this}var a=this._targets,l=n?Ni(n):a,c=this._ptLookup,h=this._pt,u,d,m,v,g,f,p;if((!r||r==="all")&&j1(a,l))return r==="all"&&(this._pt=0),Pr(this);for(u=this._op=this._op||[],r!=="all"&&(ke(r)&&(g={},ui(r,function(y){return g[y]=1}),r=g),r=xx(a,r)),p=a.length;p--;)if(~l.indexOf(a[p])){d=c[p],r==="all"?(u[p]=r,v=d,m={}):(m=u[p]=u[p]||{},v=r);for(g in v)f=d&&d[g],f&&((!("kill"in f.d)||f.d.kill(g)===!0)&&fo(this,f,"_pt"),delete d[g]),m!=="all"&&(m[g]=1)}return this._initted&&!this._pt&&h&&Pr(this),this},t.to=function(n,r){return new t(n,r,arguments[2])},t.from=function(n,r){return Ur(1,arguments)},t.delayedCall=function(n,r,o,a){return new t(r,0,{immediateRender:!1,lazy:!1,overwrite:!1,delay:n,onComplete:r,onReverseComplete:r,onCompleteParams:o,onReverseCompleteParams:o,callbackScope:a})},t.fromTo=function(n,r,o){return Ur(2,arguments)},t.set=function(n,r){return r.duration=0,r.repeatDelay||(r.repeat=0),new t(n,r)},t.killTweensOf=function(n,r,o){return be.killTweensOf(n,r,o)},t})(qr);Pi(De.prototype,{_targets:[],_lazy:0,_startAt:0,_op:0,_onInit:0});ui("staggerTo,staggerFrom,staggerFromTo",function(s){De[s]=function(){var t=new li,e=ic.call(arguments,0);return e.splice(s==="staggerFromTo"?5:4,0,0),t[s].apply(t,e)}});var Vc=function(t,e,i){return t[e]=i},sf=function(t,e,i){return t[e](i)},Mx=function(t,e,i,n){return t[e](n.fp,i)},bx=function(t,e,i){return t.setAttribute(e,i)},Wc=function(t,e){return Ee(t[e])?sf:Ic(t[e])&&t.setAttribute?bx:Vc},rf=function(t,e){return e.set(e.t,e.p,Math.round((e.s+e.c*t)*1e6)/1e6,e)},Sx=function(t,e){return e.set(e.t,e.p,!!(e.s+e.c*t),e)},af=function(t,e){var i=e._pt,n="";if(!t&&e.b)n=e.b;else if(t===1&&e.e)n=e.e;else{for(;i;)n=i.p+(i.m?i.m(i.s+i.c*t):Math.round((i.s+i.c*t)*1e4)/1e4)+n,i=i._next;n+=e.c}e.set(e.t,e.p,n,e)},Xc=function(t,e){for(var i=e._pt;i;)i.r(t,i.d),i=i._next},wx=function(t,e,i,n){for(var r=this._pt,o;r;)o=r._next,r.p===n&&r.modifier(t,e,i),r=o},Tx=function(t){for(var e=this._pt,i,n;e;)n=e._next,e.p===t&&!e.op||e.op===t?fo(this,e,"_pt"):e.dep||(i=1),e=n;return!i},Ex=function(t,e,i,n){n.mSet(t,e,n.m.call(n.tween,i,n.mt),n)},of=function(t){for(var e=t._pt,i,n,r,o;e;){for(i=e._next,n=r;n&&n.pr>e.pr;)n=n._next;(e._prev=n?n._prev:o)?e._prev._next=e:r=e,(e._next=n)?n._prev=e:o=e,e=i}t._pt=r},di=(function(){function s(e,i,n,r,o,a,l,c,h){this.t=i,this.s=r,this.c=o,this.p=n,this.r=a||rf,this.d=l||this,this.set=c||Vc,this.pr=h||0,this._next=e,e&&(e._prev=this)}var t=s.prototype;return t.modifier=function(i,n,r){this.mSet=this.mSet||this.set,this.set=Ex,this.m=i,this.mt=r,this.tween=n},s})();ui(Bc+"parent,duration,ease,delay,overwrite,runBackwards,startAt,yoyo,immediateRender,repeat,repeatDelay,data,paused,reversed,lazy,callbackScope,stringFilter,id,yoyoEase,stagger,inherit,repeatRefresh,keyframes,autoRevert,scrollTrigger,easeReverse",function(s){return Nc[s]=1});Ci.TweenMax=Ci.TweenLite=De;Ci.TimelineLite=Ci.TimelineMax=li;be=new li({sortChildren:!1,defaults:Gr,autoRemoveChildren:!0,id:"root",smoothChildTiming:!0});Ei.stringFilter=Jd;var gs=[],Ha={},Ax=[],yu=0,Cx=0,el=function(t){return(Ha[t]||Ax).map(function(e){return e()})},Yr=function(){var t=Date.now(),e=[];t-yu>2&&(el("matchMediaInit"),gs.forEach(function(i){var n=i.queries,r=i.conditions,o,a,l,c;for(a in n)o=Ki.matchMedia(n[a]).matches,o&&(l=1),o!==r[a]&&(r[a]=o,c=1);c&&(i.revert(),l&&e.push(i))}),el("matchMediaRevert"),e.forEach(function(i){return i.onMatch(i,function(n){return i.add(null,n)})}),yu=t,el("matchMedia"))},lf=(function(){function s(e,i){this.selector=i&&nc(i),this.data=[],this._r=[],this.isReverted=!1,this.id=Cx++,e&&this.add(e)}var t=s.prototype;return t.add=function(i,n,r){Ee(i)&&(r=n,n=i,i=Ee);var o=this,a=function(){var c=ye,h=o.selector,u;return c&&c!==o&&c.data.push(o),r&&(o.selector=nc(r)),ye=o,u=n.apply(o,arguments),Ee(u)&&o._r.push(u),ye=c,o.selector=h,o.isReverted=!1,u};return o.last=a,i===Ee?a(o,function(l){return o.add(null,l)}):i?o[i]=a:a},t.ignore=function(i){var n=ye;ye=null,i(this),ye=n},t.getTweens=function(){var i=[];return this.data.forEach(function(n){return n instanceof s?i.push.apply(i,n.getTweens()):n instanceof De&&!(n.parent&&n.parent.data==="nested")&&i.push(n)}),i},t.clear=function(){this._r.length=this.data.length=0},t.kill=function(i,n){var r=this;if(i?(function(){for(var a=r.getTweens(),l=r.data.length,c;l--;)c=r.data[l],c.data==="isFlip"&&(c.revert(),c.getChildren(!0,!0,!1).forEach(function(h){return a.splice(a.indexOf(h),1)}));for(a.map(function(h){return{g:h._dur||h._delay||h._sat&&!h._sat.vars.immediateRender?h.globalTime(0):-1/0,t:h}}).sort(function(h,u){return u.g-h.g||-1/0}).forEach(function(h){return h.t.revert(i)}),l=r.data.length;l--;)c=r.data[l],c instanceof li?c.data!=="nested"&&(c.scrollTrigger&&c.scrollTrigger.revert(),c.kill()):!(c instanceof De)&&c.revert&&c.revert(i);r._r.forEach(function(h){return h(i,r)}),r.isReverted=!0})():this.data.forEach(function(a){return a.kill&&a.kill()}),this.clear(),n){for(var o=gs.length;o--;)gs[o].id===this.id&&gs.splice(o,1);this._mqs&&this._mqs.forEach(function(a){return a.removeListener?a.removeListener(Yr):a.removeEventListener("change",Yr)}),this._mqs=null}},t.revert=function(i){this.kill(i||{})},s})(),Px=(function(){function s(e){this.contexts=[],this.scope=e,ye&&ye.data.push(this)}var t=s.prototype;return t.add=function(i,n,r){sn(i)||(i={matches:i});var o=new lf(0,r||this.scope),a=o.conditions={},l,c,h;ye&&!o.selector&&(o.selector=ye.selector),this.contexts.push(o),n=o.add("onMatch",n),o.queries=i;for(c in i)c==="all"?h=1:(l=Ki.matchMedia(i[c]),l&&(gs.indexOf(o)<0&&gs.push(o),(a[c]=l.matches)&&(h=1),l.addListener?l.addListener(Yr):l.addEventListener("change",Yr),(o._mqs||(o._mqs=[])).push(l)));return h&&n(o,function(u){return o.add(null,u)}),this},t.revert=function(i){this.kill(i||{})},t.kill=function(i){this.contexts.forEach(function(n){return n.kill(i,!0)})},s})(),no={registerPlugin:function(){for(var t=arguments.length,e=new Array(t),i=0;i<t;i++)e[i]=arguments[i];e.forEach(function(n){return $d(n)})},timeline:function(t){return new li(t)},getTweensOf:function(t,e){return be.getTweensOf(t,e)},getProperty:function(t,e,i,n){ke(t)&&(t=Ni(t)[0]);var r=fs(t||{}).get,o=i?Fd:Ud;return i==="native"&&(i=""),t&&(e?o((xi[e]&&xi[e].get||r)(t,e,i,n)):function(a,l,c){return o((xi[a]&&xi[a].get||r)(t,a,l,c))})},quickSetter:function(t,e,i){if(t=Ni(t),t.length>1){var n=t.map(function(h){return pi.quickSetter(h,e,i)}),r=n.length;return function(h){for(var u=r;u--;)n[u](h)}}t=t[0]||{};var o=xi[e],a=fs(t),l=a.harness&&(a.harness.aliases||{})[e]||e,c=o?function(h){var u=new o;Xs._pt=0,u.init(t,i?h+i:h,Xs,0,[t]),u.render(1,u),Xs._pt&&Xc(1,Xs)}:a.set(t,l);return o?c:function(h){return c(t,l,i?h+i:h,a,1)}},quickTo:function(t,e,i){var n,r=pi.to(t,Pi((n={},n[e]="+=0.1",n.paused=!0,n.stagger=0,n),i||{})),o=function(l,c,h){return r.resetTo(e,l,c,h)};return o.tween=r,o},isTweening:function(t){return be.getTweensOf(t,!0).length>0},defaults:function(t){return t&&t.ease&&(t.ease=ms(t.ease,Gr.ease)),mu(Gr,t||{})},config:function(t){return mu(Ei,t||{})},registerEffect:function(t){var e=t.name,i=t.effect,n=t.plugins,r=t.defaults,o=t.extendTimeline;(n||"").split(",").forEach(function(a){return a&&!xi[a]&&!Ci[a]&&Hr(e+" effect requires "+a+" plugin.")}),Zo[e]=function(a,l,c){return i(Ni(a),Pi(l||{},r),c)},o&&(li.prototype[e]=function(a,l,c){return this.add(Zo[e](a,sn(l)?l:(c=l)&&{},this),c)})},registerEase:function(t,e){Zt[t]=ms(e)},parseEase:function(t,e){return arguments.length?ms(t,e):Zt},getById:function(t){return be.getById(t)},exportRoot:function(t,e){t===void 0&&(t={});var i=new li(t),n,r;for(i.smoothChildTiming=hi(t.smoothChildTiming),be.remove(i),i._dp=0,i._time=i._tTime=be._time,n=be._first;n;)r=n._next,(e||!(!n._dur&&n instanceof De&&n.vars.onComplete===n._targets[0]))&&Qi(i,n,n._start-n._delay),n=r;return Qi(be,i,0),i},context:function(t,e){return t?new lf(t,e):ye},matchMedia:function(t){return new Px(t)},matchMediaRefresh:function(){return gs.forEach(function(t){var e=t.conditions,i,n;for(n in e)e[n]&&(e[n]=!1,i=1);i&&t.revert()})||Yr()},addEventListener:function(t,e){var i=Ha[t]||(Ha[t]=[]);~i.indexOf(e)||i.push(e)},removeEventListener:function(t,e){var i=Ha[t],n=i&&i.indexOf(e);n>=0&&i.splice(n,1)},utils:{wrap:ax,wrapYoyo:ox,distribute:Vd,random:Xd,snap:Wd,normalize:rx,getUnit:$e,clamp:ex,splitColor:Kd,toArray:Ni,selector:nc,mapRange:Yd,pipe:nx,unitize:sx,interpolate:lx,shuffle:Hd},install:Rd,effects:Zo,ticker:Mi,updateRoot:li.updateRoot,plugins:xi,globalTimeline:be,core:{PropTween:di,globals:Dd,Tween:De,Timeline:li,Animation:qr,getCache:fs,_removeLinkedListItem:fo,reverting:function(){return He},context:function(t){return t&&ye&&(ye.data.push(t),t._ctx=ye),ye},suppressOverwrites:function(t){return Lc=t}}};ui("to,from,fromTo,delayedCall,set,killTweensOf",function(s){return no[s]=De[s]});Mi.add(li.updateRoot);Xs=no.to({},{duration:0});var Rx=function(t,e){for(var i=t._pt;i&&i.p!==e&&i.op!==e&&i.fp!==e;)i=i._next;return i},Dx=function(t,e){var i=t._targets,n,r,o;for(n in e)for(r=i.length;r--;)o=t._ptLookup[r][n],o&&(o=o.d)&&(o._pt&&(o=Rx(o,n)),o&&o.modifier&&o.modifier(e[n],t,i[r],n))},il=function(t,e){return{name:t,headless:1,rawVars:1,init:function(n,r,o){o._onInit=function(a){var l,c;if(ke(r)&&(l={},ui(r,function(h){return l[h]=1}),r=l),e){l={};for(c in r)l[c]=e(r[c]);r=l}Dx(a,r)}}}},pi=no.registerPlugin({name:"attr",init:function(t,e,i,n,r){var o,a,l;this.tween=i;for(o in e)l=t.getAttribute(o)||"",a=this.add(t,"setAttribute",(l||0)+"",e[o],n,r,0,0,o),a.op=o,a.b=l,this._props.push(o)},render:function(t,e){for(var i=e._pt;i;)He?i.set(i.t,i.p,i.b,i):i.r(t,i.d),i=i._next}},{name:"endArray",headless:1,init:function(t,e){for(var i=e.length;i--;)this.add(t,i,t[i]||0,e[i],0,0,0,0,0,1)}},il("roundProps",sc),il("modifiers"),il("snap",Wd))||no;De.version=li.version=pi.version="3.15.1";Pd=1;Oc()&&dr();Zt.Power0;Zt.Power1;Zt.Power2;Zt.Power3;Zt.Power4;Zt.Linear;Zt.Quad;Zt.Cubic;Zt.Quart;Zt.Quint;Zt.Strong;Zt.Elastic;Zt.Back;Zt.SteppedEase;Zt.Bounce;Zt.Sine;Zt.Expo;Zt.Circ;/*!
 * CSSPlugin 3.15.1
 * https://gsap.com
 *
 * Copyright 2008-2026, GreenSock. All rights reserved.
 * Subject to the terms at https://gsap.com/standard-license
 * @author: Jack Doyle, jack@greensock.com
*/var Mu,Un,Zs,qc,us,bu,Yc,Lx=function(){return typeof window<"u"},wn={},rs=180/Math.PI,Js=Math.PI/180,Fs=Math.atan2,Su=1e8,jc=/([A-Z])/g,Ix=/(left|right|width|margin|padding|x)/i,Ox=/[\s,\(]\S/,tn={autoAlpha:"opacity,visibility",scale:"scaleX,scaleY",alpha:"opacity"},ac=function(t,e){return e.set(e.t,e.p,Math.round((e.s+e.c*t)*1e4)/1e4+e.u,e)},Ux=function(t,e){return e.set(e.t,e.p,t===1?e.e:Math.round((e.s+e.c*t)*1e4)/1e4+e.u,e)},Fx=function(t,e){return e.set(e.t,e.p,t?Math.round((e.s+e.c*t)*1e4)/1e4+e.u:e.b,e)},Nx=function(t,e){return e.set(e.t,e.p,t===1?e.e:t?Math.round((e.s+e.c*t)*1e4)/1e4+e.u:e.b,e)},Bx=function(t,e){var i=e.s+e.c*t;e.set(e.t,e.p,~~(i+(i<0?-.5:.5))+e.u,e)},cf=function(t,e){return e.set(e.t,e.p,t?e.e:e.b,e)},hf=function(t,e){return e.set(e.t,e.p,t!==1?e.b:e.e,e)},zx=function(t,e,i){return t.style[e]=i},kx=function(t,e,i){return t.style.setProperty(e,i)},Gx=function(t,e,i){return t._gsap[e]=i},Hx=function(t,e,i){return t._gsap.scaleX=t._gsap.scaleY=i},Vx=function(t,e,i,n,r){var o=t._gsap;o.scaleX=o.scaleY=i,o.renderTransform(r,o)},Wx=function(t,e,i,n,r){var o=t._gsap;o[e]=i,o.renderTransform(r,o)},Se="transform",fi=Se+"Origin",Xx=function s(t,e){var i=this,n=this.target,r=n.style,o=n._gsap;if(t in wn&&r){if(this.tfm=this.tfm||{},t!=="transform")t=tn[t]||t,~t.indexOf(",")?t.split(",").forEach(function(a){return i.tfm[a]=vn(n,a)}):this.tfm[t]=o.x?o[t]:vn(n,t),t===fi&&(this.tfm.zOrigin=o.zOrigin);else return tn.transform.split(",").forEach(function(a){return s.call(i,a,e)});if(this.props.indexOf(Se)>=0)return;o.svg&&(this.svgo=n.getAttribute("data-svg-origin"),this.props.push(fi,e,"")),t=Se}(r||e)&&this.props.push(t,e,r[t])},uf=function(t){t.translate&&(t.removeProperty("translate"),t.removeProperty("scale"),t.removeProperty("rotate"))},qx=function(){var t=this.props,e=this.target,i=e.style,n=e._gsap,r,o;for(r=0;r<t.length;r+=3)t[r+1]?t[r+1]===2?e[t[r]](t[r+2]):e[t[r]]=t[r+2]:t[r+2]?i[t[r]]=t[r+2]:i.removeProperty(t[r].substr(0,2)==="--"?t[r]:t[r].replace(jc,"-$1").toLowerCase());if(this.tfm){for(o in this.tfm)n[o]=this.tfm[o];n.svg&&(n.renderTransform(),e.setAttribute("data-svg-origin",this.svgo||"")),r=Yc(),(!r||!r.isStart)&&!i[Se]&&(uf(i),n.zOrigin&&i[fi]&&(i[fi]+=" "+n.zOrigin+"px",n.zOrigin=0,n.renderTransform()),n.uncache=1)}},df=function(t,e){var i={target:t,props:[],revert:qx,save:Xx};return t._gsap||pi.core.getCache(t),e&&t.style&&t.nodeType&&e.split(",").forEach(function(n){return i.save(n)}),i},ff,oc=function(t,e){var i=Un.createElementNS?Un.createElementNS((e||"http://www.w3.org/1999/xhtml").replace(/^https/,"http"),t):Un.createElement(t);return i&&i.style?i:Un.createElement(t)},wi=function s(t,e,i){var n=getComputedStyle(t);return n[e]||n.getPropertyValue(e.replace(jc,"-$1").toLowerCase())||n.getPropertyValue(e)||!i&&s(t,fr(e)||e,1)||""},wu="O,Moz,ms,Ms,Webkit".split(","),fr=function(t,e,i){var n=e||us,r=n.style,o=5;if(t in r&&!i)return t;for(t=t.charAt(0).toUpperCase()+t.substr(1);o--&&!(wu[o]+t in r););return o<0?null:(o===3?"ms":o>=0?wu[o]:"")+t},lc=function(){Lx()&&window.document&&(Mu=window,Un=Mu.document,Zs=Un.documentElement,us=oc("div")||{style:{}},oc("div"),Se=fr(Se),fi=Se+"Origin",us.style.cssText="border-width:0;line-height:0;position:absolute;padding:0",ff=!!fr("perspective"),Yc=pi.core.reverting,qc=1)},Tu=function(t){var e=t.ownerSVGElement,i=oc("svg",e&&e.getAttribute("xmlns")||"http://www.w3.org/2000/svg"),n=t.cloneNode(!0),r;n.style.display="block",i.appendChild(n),Zs.appendChild(i);try{r=n.getBBox()}catch{}return i.removeChild(n),Zs.removeChild(i),r},Eu=function(t,e){for(var i=e.length;i--;)if(t.hasAttribute(e[i]))return t.getAttribute(e[i])},pf=function(t){var e,i;try{e=t.getBBox()}catch{e=Tu(t),i=1}return e&&(e.width||e.height)||i||(e=Tu(t)),e&&!e.width&&!e.x&&!e.y?{x:+Eu(t,["x","cx","x1"])||0,y:+Eu(t,["y","cy","y1"])||0,width:0,height:0}:e},mf=function(t){return!!(t.getCTM&&(!t.parentNode||t.ownerSVGElement)&&pf(t))},Vn=function(t,e){if(e){var i=t.style,n;e in wn&&e!==fi&&(e=Se),i.removeProperty?(n=e.substr(0,2),(n==="ms"||e.substr(0,6)==="webkit")&&(e="-"+e),i.removeProperty(n==="--"?e:e.replace(jc,"-$1").toLowerCase())):i.removeAttribute(e)}},Fn=function(t,e,i,n,r,o){var a=new di(t._pt,e,i,0,1,o?hf:cf);return t._pt=a,a.b=n,a.e=r,t._props.push(i),a},Au={deg:1,rad:1,turn:1},Yx={grid:1,flex:1},Wn=function s(t,e,i,n){var r=parseFloat(i)||0,o=(i+"").trim().substr((r+"").length)||"px",a=us.style,l=Ix.test(e),c=t.tagName.toLowerCase()==="svg",h=(c?"client":"offset")+(l?"Width":"Height"),u=100,d=n==="px",m=n==="%",v,g,f,p;if(n===o||!r||Au[n]||Au[o])return r;if(o!=="px"&&!d&&(r=s(t,e,i,"px")),p=t.getCTM&&mf(t),(m||o==="%")&&(wn[e]||~e.indexOf("adius")))return v=p?t.getBBox()[l?"width":"height"]:t[h],Ae(m?r/v*u:r/100*v);if(a[l?"width":"height"]=u+(d?o:n),g=n!=="rem"&&~e.indexOf("adius")||n==="em"&&t.appendChild&&!c?t:t.parentNode,p&&(g=(t.ownerSVGElement||{}).parentNode),(!g||g===Un||!g.appendChild)&&(g=Un.body),f=g._gsap,f&&m&&f.width&&l&&f.time===Mi.time&&!f.uncache)return Ae(r/f.width*u);if(m&&(e==="height"||e==="width")){var y=t.style[e];t.style[e]=u+n,v=t[h],y?t.style[e]=y:Vn(t,e)}else(m||o==="%")&&!Yx[wi(g,"display")]&&(a.position=wi(t,"position")),g===t&&(a.position="static"),g.appendChild(us),v=us[h],g.removeChild(us),a.position="absolute";return l&&m&&(f=fs(g),f.time=Mi.time,f.width=g[h]),Ae(d?v*r/u:v&&r?u/v*r:0)},vn=function(t,e,i,n){var r;return qc||lc(),e in tn&&e!=="transform"&&(e=tn[e],~e.indexOf(",")&&(e=e.split(",")[0])),wn[e]&&e!=="transform"?(r=$r(t,n),r=e!=="transformOrigin"?r[e]:r.svg?r.origin:ro(wi(t,fi))+" "+r.zOrigin+"px"):(r=t.style[e],(!r||r==="auto"||n||~(r+"").indexOf("calc("))&&(r=so[e]&&so[e](t,e,i)||wi(t,e)||Id(t,e)||(e==="opacity"?1:0))),i&&!~(r+"").trim().indexOf(" ")?Wn(t,e,r,i)+i:r},jx=function(t,e,i,n){if(!i||i==="none"){var r=fr(e,t,1),o=r&&wi(t,r,1);o&&o!==i?(e=r,i=o):e==="borderColor"&&(i=wi(t,"borderTopColor"))}var a=new di(this._pt,t.style,e,0,1,af),l=0,c=0,h,u,d,m,v,g,f,p,y,x,_,S;if(a.b=i,a.e=n,i+="",n+="",n.substring(0,6)==="var(--"&&(n=wi(t,n.substring(4,n.indexOf(")")))),n==="auto"&&(g=t.style[e],t.style[e]=n,n=wi(t,e)||n,g?t.style[e]=g:Vn(t,e)),h=[i,n],Jd(h),i=h[0],n=h[1],d=i.match(Ws)||[],S=n.match(Ws)||[],S.length){for(;u=Ws.exec(n);)f=u[0],y=n.substring(l,u.index),v?v=(v+1)%5:(y.substr(-5)==="rgba("||y.substr(-5)==="hsla(")&&(v=1),f!==(g=d[c++]||"")&&(m=parseFloat(g)||0,_=g.substr((m+"").length),f.charAt(1)==="="&&(f=Ks(m,f)+_),p=parseFloat(f),x=f.substr((p+"").length),l=Ws.lastIndex-x.length,x||(x=x||Ei.units[e]||_,l===n.length&&(n+=x,a.e+=x)),_!==x&&(m=Wn(t,e,g,x)||0),a._pt={_next:a._pt,p:y||c===1?y:",",s:m,c:p-m,m:v&&v<4||e==="zIndex"?Math.round:0});a.c=l<n.length?n.substring(l,n.length):""}else a.r=e==="display"&&n==="none"?hf:cf;return Cd.test(n)&&(a.e=0),this._pt=a,a},Cu={top:"0%",bottom:"100%",left:"0%",right:"100%",center:"50%"},$x=function(t){var e=t.split(" "),i=e[0],n=e[1]||"50%";return(i==="top"||i==="bottom"||n==="left"||n==="right")&&(t=i,i=n,n=t),e[0]=Cu[i]||i,e[1]=Cu[n]||n,e.join(" ")},Kx=function(t,e){if(e.tween&&e.tween._time===e.tween._dur){var i=e.t,n=i.style,r=e.u,o=i._gsap,a,l,c;if(r==="all"||r===!0)n.cssText="",l=1;else for(r=r.split(","),c=r.length;--c>-1;)a=r[c],wn[a]&&(l=1,a=a==="transformOrigin"?fi:Se),Vn(i,a);l&&(Vn(i,Se),o&&(o.svg&&i.removeAttribute("transform"),n.scale=n.rotate=n.translate="none",$r(i,1),o.uncache=1,uf(n)))}},so={clearProps:function(t,e,i,n,r){if(r.data!=="isFromStart"){var o=t._pt=new di(t._pt,e,i,0,0,Kx);return o.u=n,o.pr=-10,o.tween=r,t._props.push(i),1}}},jr=[1,0,0,1,0,0],gf={},vf=function(t){return t==="matrix(1, 0, 0, 1, 0, 0)"||t==="none"||!t},Pu=function(t){var e=wi(t,Se);return vf(e)?jr:e.substr(7).match(Ad).map(Ae)},$c=function(t,e){var i=t._gsap||fs(t),n=t.style,r=Pu(t),o,a,l,c;return i.svg&&t.getAttribute("transform")?(l=t.transform.baseVal.consolidate().matrix,r=[l.a,l.b,l.c,l.d,l.e,l.f],r.join(",")==="1,0,0,1,0,0"?jr:r):(r===jr&&!t.offsetParent&&t!==Zs&&!i.svg&&(l=n.display,n.display="block",o=t.parentNode,(!o||!t.offsetParent&&!t.getBoundingClientRect().width)&&(c=1,a=t.nextElementSibling,Zs.appendChild(t)),r=Pu(t),l?n.display=l:Vn(t,"display"),c&&(a?o.insertBefore(t,a):o?o.appendChild(t):Zs.removeChild(t))),e&&r.length>6?[r[0],r[1],r[4],r[5],r[12],r[13]]:r)},cc=function(t,e,i,n,r,o){var a=t._gsap,l=r||$c(t,!0),c=a.xOrigin||0,h=a.yOrigin||0,u=a.xOffset||0,d=a.yOffset||0,m=l[0],v=l[1],g=l[2],f=l[3],p=l[4],y=l[5],x=e.split(" "),_=parseFloat(x[0])||0,S=parseFloat(x[1])||0,E,w,P,M;i?l!==jr&&(w=m*f-v*g)&&(P=_*(f/w)+S*(-g/w)+(g*y-f*p)/w,M=_*(-v/w)+S*(m/w)-(m*y-v*p)/w,_=P,S=M):(E=pf(t),_=E.x+(~x[0].indexOf("%")?_/100*E.width:_),S=E.y+(~(x[1]||x[0]).indexOf("%")?S/100*E.height:S)),n||n!==!1&&a.smooth?(p=_-c,y=S-h,a.xOffset=u+(p*m+y*g)-p,a.yOffset=d+(p*v+y*f)-y):a.xOffset=a.yOffset=0,a.xOrigin=_,a.yOrigin=S,a.smooth=!!n,a.origin=e,a.originIsAbsolute=!!i,t.style[fi]="0px 0px",o&&(Fn(o,a,"xOrigin",c,_),Fn(o,a,"yOrigin",h,S),Fn(o,a,"xOffset",u,a.xOffset),Fn(o,a,"yOffset",d,a.yOffset)),t.setAttribute("data-svg-origin",_+" "+S)},$r=function(t,e){var i=t._gsap||new tf(t);if("x"in i&&!e&&!i.uncache)return i;var n=t.style,r=i.scaleX<0,o="px",a="deg",l=getComputedStyle(t),c=wi(t,fi)||"0",h,u,d,m,v,g,f,p,y,x,_,S,E,w,P,M,b,C,L,D,U,N,B,G,F,Z,J,et,vt,Lt,q,tt;return h=u=d=g=f=p=y=x=_=0,m=v=1,i.svg=!!(t.getCTM&&mf(t)),l.translate&&((l.translate!=="none"||l.scale!=="none"||l.rotate!=="none")&&(n[Se]=(l.translate!=="none"?"translate3d("+(l.translate+" 0 0").split(" ").slice(0,3).join(", ")+") ":"")+(l.rotate!=="none"?"rotate("+l.rotate+") ":"")+(l.scale!=="none"?"scale("+l.scale.split(" ").join(",")+") ":"")+(l[Se]!=="none"?l[Se]:"")),n.scale=n.rotate=n.translate="none"),w=$c(t,i.svg),i.svg&&(i.uncache?(F=t.getBBox(),c=i.xOrigin-F.x+"px "+(i.yOrigin-F.y)+"px",G=""):G=!e&&t.getAttribute("data-svg-origin"),cc(t,G||c,!!G||i.originIsAbsolute,i.smooth!==!1,w)),S=i.xOrigin||0,E=i.yOrigin||0,w!==jr&&(C=w[0],L=w[1],D=w[2],U=w[3],h=N=w[4],u=B=w[5],w.length===6?(m=Math.sqrt(C*C+L*L),v=Math.sqrt(U*U+D*D),g=C||L?Fs(L,C)*rs:0,y=D||U?Fs(D,U)*rs+g:0,y&&(v*=Math.abs(Math.cos(y*Js))),i.svg&&(h-=S-(S*C+E*D),u-=E-(S*L+E*U))):(tt=w[6],Lt=w[7],J=w[8],et=w[9],vt=w[10],q=w[11],h=w[12],u=w[13],d=w[14],P=Fs(tt,vt),f=P*rs,P&&(M=Math.cos(-P),b=Math.sin(-P),G=N*M+J*b,F=B*M+et*b,Z=tt*M+vt*b,J=N*-b+J*M,et=B*-b+et*M,vt=tt*-b+vt*M,q=Lt*-b+q*M,N=G,B=F,tt=Z),P=Fs(-D,vt),p=P*rs,P&&(M=Math.cos(-P),b=Math.sin(-P),G=C*M-J*b,F=L*M-et*b,Z=D*M-vt*b,q=U*b+q*M,C=G,L=F,D=Z),P=Fs(L,C),g=P*rs,P&&(M=Math.cos(P),b=Math.sin(P),G=C*M+L*b,F=N*M+B*b,L=L*M-C*b,B=B*M-N*b,C=G,N=F),f&&Math.abs(f)+Math.abs(g)>359.9&&(f=g=0,p=180-p),m=Ae(Math.sqrt(C*C+L*L+D*D)),v=Ae(Math.sqrt(B*B+tt*tt)),P=Fs(N,B),y=Math.abs(P)>2e-4?P*rs:0,_=q?1/(q<0?-q:q):0),i.svg&&(G=t.getAttribute("transform"),i.forceCSS=t.setAttribute("transform","")||!vf(wi(t,Se)),G&&t.setAttribute("transform",G))),Math.abs(y)>90&&Math.abs(y)<270&&(r?(m*=-1,y+=g<=0?180:-180,g+=g<=0?180:-180):(v*=-1,y+=y<=0?180:-180)),e=e||i.uncache,i.x=h-((i.xPercent=h&&(!e&&i.xPercent||(Math.round(t.offsetWidth/2)===Math.round(-h)?-50:0)))?t.offsetWidth*i.xPercent/100:0)+o,i.y=u-((i.yPercent=u&&(!e&&i.yPercent||(Math.round(t.offsetHeight/2)===Math.round(-u)?-50:0)))?t.offsetHeight*i.yPercent/100:0)+o,i.z=d+o,i.scaleX=Ae(m),i.scaleY=Ae(v),i.rotation=Ae(g)+a,i.rotationX=Ae(f)+a,i.rotationY=Ae(p)+a,i.skewX=y+a,i.skewY=x+a,i.transformPerspective=_+o,(i.zOrigin=parseFloat(c.split(" ")[2])||!e&&i.zOrigin||0)&&(n[fi]=ro(c)),i.xOffset=i.yOffset=0,i.force3D=Ei.force3D,i.renderTransform=i.svg?Jx:ff?_f:Zx,i.uncache=0,i},ro=function(t){return(t=t.split(" "))[0]+" "+t[1]},nl=function(t,e,i){var n=$e(e);return Ae(parseFloat(e)+parseFloat(Wn(t,"x",i+"px",n)))+n},Zx=function(t,e){e.z="0px",e.rotationY=e.rotationX="0deg",e.force3D=0,_f(t,e)},es="0deg",wr="0px",is=") ",_f=function(t,e){var i=e||this,n=i.xPercent,r=i.yPercent,o=i.x,a=i.y,l=i.z,c=i.rotation,h=i.rotationY,u=i.rotationX,d=i.skewX,m=i.skewY,v=i.scaleX,g=i.scaleY,f=i.transformPerspective,p=i.force3D,y=i.target,x=i.zOrigin,_="",S=p==="auto"&&t&&t!==1||p===!0;if(x&&(u!==es||h!==es)){var E=parseFloat(h)*Js,w=Math.sin(E),P=Math.cos(E),M;E=parseFloat(u)*Js,M=Math.cos(E),o=nl(y,o,w*M*-x),a=nl(y,a,-Math.sin(E)*-x),l=nl(y,l,P*M*-x+x)}f!==wr&&(_+="perspective("+f+is),(n||r)&&(_+="translate("+n+"%, "+r+"%) "),(S||o!==wr||a!==wr||l!==wr)&&(_+=l!==wr||S?"translate3d("+o+", "+a+", "+l+") ":"translate("+o+", "+a+is),c!==es&&(_+="rotate("+c+is),h!==es&&(_+="rotateY("+h+is),u!==es&&(_+="rotateX("+u+is),(d!==es||m!==es)&&(_+="skew("+d+", "+m+is),(v!==1||g!==1)&&(_+="scale("+v+", "+g+is),y.style[Se]=_||"translate(0, 0)"},Jx=function(t,e){var i=e||this,n=i.xPercent,r=i.yPercent,o=i.x,a=i.y,l=i.rotation,c=i.skewX,h=i.skewY,u=i.scaleX,d=i.scaleY,m=i.target,v=i.xOrigin,g=i.yOrigin,f=i.xOffset,p=i.yOffset,y=i.forceCSS,x=parseFloat(o),_=parseFloat(a),S,E,w,P,M;l=parseFloat(l),c=parseFloat(c),h=parseFloat(h),h&&(h=parseFloat(h),c+=h,l+=h),l||c?(l*=Js,c*=Js,S=Math.cos(l)*u,E=Math.sin(l)*u,w=Math.sin(l-c)*-d,P=Math.cos(l-c)*d,c&&(h*=Js,M=Math.tan(c-h),M=Math.sqrt(1+M*M),w*=M,P*=M,h&&(M=Math.tan(h),M=Math.sqrt(1+M*M),S*=M,E*=M)),S=Ae(S),E=Ae(E),w=Ae(w),P=Ae(P)):(S=u,P=d,E=w=0),(x&&!~(o+"").indexOf("px")||_&&!~(a+"").indexOf("px"))&&(x=Wn(m,"x",o,"px"),_=Wn(m,"y",a,"px")),(v||g||f||p)&&(x=Ae(x+v-(v*S+g*w)+f),_=Ae(_+g-(v*E+g*P)+p)),(n||r)&&(M=m.getBBox(),x=Ae(x+n/100*M.width),_=Ae(_+r/100*M.height)),M="matrix("+S+","+E+","+w+","+P+","+x+","+_+")",m.setAttribute("transform",M),y&&(m.style[Se]=M)},Qx=function(t,e,i,n,r){var o=360,a=ke(r),l=parseFloat(r)*(a&&~r.indexOf("rad")?rs:1),c=l-n,h=n+c+"deg",u,d;return a&&(u=r.split("_")[1],u==="short"&&(c%=o,c!==c%(o/2)&&(c+=c<0?o:-o)),u==="cw"&&c<0?c=(c+o*Su)%o-~~(c/o)*o:u==="ccw"&&c>0&&(c=(c-o*Su)%o-~~(c/o)*o)),t._pt=d=new di(t._pt,e,i,n,c,Ux),d.e=h,d.u="deg",t._props.push(i),d},Ru=function(t,e){for(var i in e)t[i]=e[i];return t},ty=function(t,e,i){var n=Ru({},i._gsap),r="perspective,force3D,transformOrigin,svgOrigin",o=i.style,a,l,c,h,u,d,m,v;n.svg?(c=i.getAttribute("transform"),i.setAttribute("transform",""),o[Se]=e,a=$r(i,1),Vn(i,Se),i.setAttribute("transform",c)):(c=getComputedStyle(i)[Se],o[Se]=e,a=$r(i,1),o[Se]=c);for(l in wn)c=n[l],h=a[l],c!==h&&r.indexOf(l)<0&&(m=$e(c),v=$e(h),u=m!==v?Wn(i,l,c,v):parseFloat(c),d=parseFloat(h),t._pt=new di(t._pt,a,l,u,d-u,ac),t._pt.u=v||0,t._props.push(l));Ru(a,n)};ui("padding,margin,Width,Radius",function(s,t){var e="Top",i="Right",n="Bottom",r="Left",o=(t<3?[e,i,n,r]:[e+r,e+i,n+i,n+r]).map(function(a){return t<2?s+a:"border"+a+s});so[t>1?"border"+s:s]=function(a,l,c,h,u){var d,m;if(arguments.length<4)return d=o.map(function(v){return vn(a,v,c)}),m=d.join(" "),m.split(d[0]).length===5?d[0]:m;d=(h+"").split(" "),m={},o.forEach(function(v,g){return m[v]=d[g]=d[g]||d[(g-1)/2|0]}),a.init(l,m,u)}});var xf={name:"css",register:lc,targetTest:function(t){return t.style&&t.nodeType},init:function(t,e,i,n,r){var o=this._props,a=t.style,l=i.vars.startAt,c,h,u,d,m,v,g,f,p,y,x,_,S,E,w,P,M;qc||lc(),this.styles=this.styles||df(t),P=this.styles.props,this.tween=i;for(g in e)if(g!=="autoRound"&&(h=e[g],!(xi[g]&&ef(g,e,i,n,t,r)))){if(m=typeof h,v=so[g],m==="function"&&(h=h.call(i,n,t,r),m=typeof h),m==="string"&&~h.indexOf("random(")&&(h=Wr(h)),v)v(this,t,g,h,i)&&(w=1);else if(g.substr(0,2)==="--")c=(getComputedStyle(t).getPropertyValue(g)+"").trim(),h+="",Gn.lastIndex=0,Gn.test(c)||(f=$e(c),p=$e(h),p?f!==p&&(c=Wn(t,g,c,p)+p):f&&(h+=f)),this.add(a,"setProperty",c,h,n,r,0,0,g),o.push(g),P.push(g,0,a[g]);else if(m!=="undefined"){if(l&&g in l?(c=typeof l[g]=="function"?l[g].call(i,n,t,r):l[g],ke(c)&&~c.indexOf("random(")&&(c=Wr(c)),$e(c+"")||c==="auto"||(c+=Ei.units[g]||$e(vn(t,g))||""),(c+"").charAt(1)==="="&&(c=vn(t,g))):c=vn(t,g),d=parseFloat(c),y=m==="string"&&h.charAt(1)==="="&&h.substr(0,2),y&&(h=h.substr(2)),u=parseFloat(h),g in tn&&(g==="autoAlpha"&&(d===1&&vn(t,"visibility")==="hidden"&&u&&(d=0),P.push("visibility",0,a.visibility),Fn(this,a,"visibility",d?"inherit":"hidden",u?"inherit":"hidden",!u)),g!=="scale"&&g!=="transform"&&(g=tn[g],~g.indexOf(",")&&(g=g.split(",")[0]))),x=g in wn,x){if(this.styles.save(g),M=h,m==="string"&&h.substring(0,6)==="var(--"){if(h=wi(t,h.substring(4,h.indexOf(")"))),h.substring(0,5)==="calc("){var b=t.style.perspective;t.style.perspective=h,h=wi(t,"perspective"),b?t.style.perspective=b:Vn(t,"perspective")}u=parseFloat(h)}if(_||(S=t._gsap,S.renderTransform&&!e.parseTransform||$r(t,e.parseTransform),E=e.smoothOrigin!==!1&&S.smooth,_=this._pt=new di(this._pt,a,Se,0,1,S.renderTransform,S,0,-1),_.dep=1),g==="scale")this._pt=new di(this._pt,S,"scaleY",S.scaleY,(y?Ks(S.scaleY,y+u):u)-S.scaleY||0,ac),this._pt.u=0,o.push("scaleY",g),g+="X";else if(g==="transformOrigin"){P.push(fi,0,a[fi]),h=$x(h),S.svg?cc(t,h,0,E,0,this):(p=parseFloat(h.split(" ")[2])||0,p!==S.zOrigin&&Fn(this,S,"zOrigin",S.zOrigin,p),Fn(this,a,g,ro(c),ro(h)));continue}else if(g==="svgOrigin"){cc(t,h,1,E,0,this);continue}else if(g in gf){Qx(this,S,g,d,y?Ks(d,y+h):h);continue}else if(g==="smoothOrigin"){Fn(this,S,"smooth",S.smooth,h);continue}else if(g==="force3D"){S[g]=h;continue}else if(g==="transform"){ty(this,h,t);continue}}else g in a||(g=fr(g)||g);if(x||(u||u===0)&&(d||d===0)&&!Ox.test(h)&&g in a)f=(c+"").substr((d+"").length),u||(u=0),p=$e(h)||(g in Ei.units?Ei.units[g]:f),f!==p&&(d=Wn(t,g,c,p)),this._pt=new di(this._pt,x?S:a,g,d,(y?Ks(d,y+u):u)-d,!x&&(p==="px"||g==="zIndex")&&e.autoRound!==!1?Bx:ac),this._pt.u=p||0,x&&M!==h?(this._pt.b=c,this._pt.e=M,this._pt.r=Nx):f!==p&&p!=="%"&&(this._pt.b=c,this._pt.r=Fx);else if(g in a)jx.call(this,t,g,c,y?y+h:h);else if(g in t)this.add(t,g,c||t[g],y?y+h:h,n,r);else if(g!=="parseTransform"){Fc(g,h);continue}x||(g in a?P.push(g,0,a[g]):typeof t[g]=="function"?P.push(g,2,t[g]()):P.push(g,1,c||t[g])),o.push(g)}}w&&of(this)},render:function(t,e){if(e.tween._time||!Yc())for(var i=e._pt;i;)i.r(t,i.d),i=i._next;else e.styles.revert()},get:vn,aliases:tn,getSetter:function(t,e,i){var n=tn[e];return n&&n.indexOf(",")<0&&(e=n),e in wn&&e!==fi&&(t._gsap.x||vn(t,"x"))?i&&bu===i?e==="scale"?Hx:Gx:(bu=i||{})&&(e==="scale"?Vx:Wx):t.style&&!Ic(t.style[e])?zx:~e.indexOf("-")?kx:Wc(t,e)},core:{_removeProperty:Vn,_getMatrix:$c}};pi.utils.checkPrefix=fr;pi.core.getStyleSaver=df;(function(s,t,e,i){var n=ui(s+","+t+","+e,function(r){wn[r]=1});ui(t,function(r){Ei.units[r]="deg",gf[r]=1}),tn[n[13]]=s+","+t,ui(i,function(r){var o=r.split(":");tn[o[1]]=n[o[0]]})})("x,y,z,scale,scaleX,scaleY,xPercent,yPercent","rotation,rotationX,rotationY,skewX,skewY","transform,transformOrigin,svgOrigin,force3D,smoothOrigin,transformPerspective","0:translateX,1:translateY,2:translateZ,8:rotate,8:rotationZ,8:rotateZ,9:rotateX,10:rotateY");ui("x,y,z,top,right,bottom,left,width,height,fontSize,padding,margin,perspective",function(s){Ei.units[s]="px"});pi.registerPlugin(xf);var Re=pi.registerPlugin(xf)||pi;Re.core.Tween;const Ut={palette:`
    const vec3 INK = vec3(4., 6., 17.) / 255.;
    const vec3 JADE = vec3(94., 234., 212.) / 255.;
    const vec3 LILAC = vec3(192., 132., 252.) / 255.;
    const vec3 ROSE = vec3(244., 114., 182.) / 255.;
    const vec3 GOLD = vec3(243., 215., 155.) / 255.;
    const vec3 BRASS = vec3(214., 177., 106.) / 255.;
    const vec3 GLACIER = vec3(0.38, 0.72, 0.95);
  `,bayer:`
    float bayer2(vec2 bitXY) {
      return 2.0 * mod(bitXY.x + bitXY.y, 2.0) + bitXY.y;
    }
    // Midpoint thresholds in (-0.5, 0.5), zero mean, no dynamic array indexing.
    float bayer4(vec2 cell) {
      vec2 p = mod(floor(cell), 4.0);
      float entry = 4.0 * bayer2(mod(p, 2.0)) + bayer2(floor(p * 0.5));
      return (entry + 0.5) / 16.0 - 0.5;
    }
    float polarBands(float x, float stepsN, float d, float amount) {
      float n = max(stepsN, 1.0);
      float a = clamp(x, 0.0, 1.0);
      return mix(a, floor(a * n + 0.5 + d * 0.64) / n, amount);
    }
  `,grid:`
    // The composer raster has two samples per axis for each displayed cell.
    // Odd sizes have half-integer centres; even sizes straddle cell boundaries.
    vec4 alignPolarPoint(vec4 clip, vec2 grid, float sizeInCells) {
      if (clip.w > 0.0001) {
        vec2 cells = max(grid, vec2(1.0));
        vec2 pos = (0.5 * clip.xy / clip.w + 0.5) * cells;
        float offset = 0.5 * mod(sizeInCells, 2.0);
        pos = floor(pos + 0.5 - offset) + offset;
        clip.xy = (pos * 2.0 / cells - 1.0) * clip.w;
      }
      return clip;
    }
  `};function mi(s,t){const e=s.getRenderTarget();e?t.set(e.width*.5,e.height*.5):s.getDrawingBufferSize(t).multiplyScalar(.5)}const ey=`
  varying vec3 vWorldDir;
  void main() {
    // Remove translation from the sky only. Camera pose, FOV and roll are untouched.
    vWorldDir = position;
    vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
    gl_Position = clip.xyww;
  }
`,iy=`
  uniform float uTime, uBass, uMid, uReveal, uMorph, uWindowView, uRoseIntro;
  varying vec3 vWorldDir;
  ${Ut.palette}
  ${Ut.bayer}

  float polarHash(vec2 p) {
    vec3 z = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    z += dot(z, z.yzx + 33.33);
    return fract((z.x + z.y) * z.z);
  }
  float lattice(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(polarHash(i), polarHash(i + vec2(1., 0.)), f.x),
               mix(polarHash(i + vec2(0., 1.)), polarHash(i + 1.), f.x), f.y);
  }
  float folds(vec2 p) {
    mat2 rot = mat2(1.64, 1.21, -1.21, 1.64);
    vec2 q = rot * p + 7.1;
    return 0.57 * lattice(p) + 0.29 * lattice(q) + 0.14 * lattice(rot * q);
  }

  // The same point on the XZ unit circle always samples the same column.
  // Advection is slow along the horizon; height only fans the rays slightly.
  vec3 curtain(vec2 h, float y, float layer, float deep, float d) {
    float t = uTime * .052;
    vec2 tangent = vec2(-h.y, h.x);
    vec2 offset = vec2(6.7, -3.4)*layer;
    vec2 wind = vec2(t, -.42*t) * mix(1., -.69, layer);
    float fold = folds(h*3.4 + wind*.58 + offset);
    float surge = sin(dot(h,vec2(5.4,3.1))+fold*3.7+layer*3.45+t);
    float curl = lattice(h*8.2+offset+wind);
    float base = .112 + .081*layer + .063*surge + .114*(fold-.5)
               + .034*(curl-.5) - .066*deep;
    float z = y-base;
    // Long, overlapping columns. Their lengths and intensities vary
    // independently, so the hem never reads as a single outlined strip.
    vec2 p = h+tangent*(z*(.162*h.x+.057*surge)+.026*(curl-.5)+.012*wind.x);
    float cloud = lattice(p*6.4+offset+wind*.62);
    float plume = lattice(p*22.5+offset*.57+wind);
    float strand = lattice(p*73.+offset+wind*2.);
    float thread = lattice(p*208.+offset+wind*4.);
    float comb = .47*plume+.34*strand+.19*thread;
    float height = .116+.25*cloud+.168*plume;
    float up = max(0.,z)/max(height,.10);
    float onset = smoothstep(-.074,.043,z+.018*(strand-.5));
    float ray = onset * exp(-up*(1.05+up*1.14));
    float bright = .24+.46*cloud+.68*comb*comb+.14*strand;
    float hemDist=(z-.012)/(.036+.030*cloud);
    float glow = exp(-hemDist*hemDist)*(.08+.21*cloud);
    float strength = (ray*bright+glow)*(.34+.66*cloud)
                   * (1.-smoothstep(.41,.89,y))*smoothstep(-.085,.060,y);
    // Ordered colour steps below one display level in the dim upper veil.
    float weight = polarBands(strength,31.,d,.32);
    vec3 aqua=mix(vec3(.095,.91,.676),vec3(.225,.79,.893),layer);
    vec3 hue=mix(aqua,vec3(.36,.61,.99),smoothstep(.024,.174,z+.049*layer));
    hue=mix(hue,vec3(.753,.361,.965),smoothstep(.075,.232,z+.072*layer));
    hue=mix(hue,ROSE,smoothstep(.19,.39,z+.12*deep)*(.28+.34*cloud));
    return hue*weight*mix(.75,.48,layer);
  }

  // Two ranges with different drainage, snow depths and aerial perspective.
  float skyline(vec2 h, float layer) {
    vec2 q=h*(4.2+2.1*layer)+vec2(9.37,4.5)*layer+vec2(4.82,-2.89);
    float bed=lattice(q);
    float crag=1.-abs(2.*lattice(q*2.64+3.9)-1.);
    float spine=1.-abs(2.*lattice(q*5.27-4.5)-1.);
    float tooth=lattice(q*13.8+8.)-.5;
    float ridge=.010+.078*bed+.047*crag+.022*spine+.013*tooth;
    return floor((ridge*(1.-.25*layer)-.036*layer)*480.)/480.;
  }

  vec3 rangeColour(vec2 h,float y,float ridge,float layer,float d) {
    float down=max(ridge-y,0.);
    vec2 t=vec2(-h.y,h.x);
    vec2 flank=h+t*(down*.59);
    float ledge=lattice(flank*55.+layer*12.);
    float cracks=lattice((flank+t*down*.65)*169.+vec2(43.*down,2.));
    float slope=skyline(h+t*.009,layer)-ridge;
    float facing=smoothstep(-.015,.013,slope+.018*(ledge-.5));
    facing=polarBands(facing,4.,d,.85);
    float snowDepth=(.007+.020*ledge+.021*facing+.014*(cracks-.5))
                   *smoothstep(.024,.102,ridge+.009*layer);
    float frost=smoothstep(-.003,.003,snowDepth-down);
    vec3 shadow=mix(vec3(.115,.138,.257),vec3(.055,.073,.156),layer);
    vec3 stone=shadow+vec3(.035,.054,.078)*facing;
    vec3 snow=mix(vec3(.198,.249,.395),vec3(.487,.585,.719),facing);
    snow*=.80+.20*polarBands(.65*ledge+.35*cracks,4.,d,.8);
    vec3 rock=mix(stone,snow,frost*(.87-.44*layer));
    float mist=smoothstep(.012,.102,down)*(.85-.32*layer);
    return mix(rock,mix(vec3(.204,.245,.367),vec3(.089,.118,.209),layer),mist);
  }
  float firs(vec2 h,float y,float layer){
    // Use the better-conditioned of the two projections. Crossfade the
    // heights across octants to avoid a stretched forest at the poles.
    vec2 p=h*(112.+layer*38.)+layer*7.;
    vec2 id=floor(p);
    vec2 seed=vec2(polarHash(vec2(id.x,7.)),polarHash(vec2(id.y,24.)));
    vec2 cone=1.-2.*abs(fract(p)-.5);
    vec2 crown=(.010+.018*seed)*cone;
    float needles=mix(crown.x,crown.y,smoothstep(.35,.83,abs(h.x)));
    float foot=-.056+.033*lattice(h*7.6+layer*8.)+.018*lattice(h*18.-layer*5.)-.026*layer;
    return step(y,foot+needles);
  }


  void main() {
    vec3 dir = vWorldDir * inversesqrt(max(dot(vWorldDir, vWorldDir), 1e-8));
    vec2 h = dir.xz / max(length(dir.xz), 0.0001);
    float y = dir.y;
    float deep = clamp(max(uWindowView, uMorph), 0.0, 1.0);
    float rose = clamp(uRoseIntro, 0.0, 1.0);
    float d = 0.68 * bayer4(floor(gl_FragCoord.xy * 0.5));
    vec3 horizon = mix(vec3(0.077, 0.100, 0.215), vec3(0.034, 0.022, 0.083), deep);
    horizon = mix(horizon, vec3(0.050, 0.014, 0.052), rose);
    vec3 zenith = mix(INK, vec3(0.020, 0.006, 0.022), rose);
    float height = polarBands(smoothstep(-0.05, 0.56, y), 12.0, d, 0.68);
    vec3 sky = mix(horizon, zenith, height);
    if (deep > 0.001 && y > -0.12 && y < 0.75) {
      float neb = folds(h * 2.2 + vec2(uTime * 0.015, y * 3.4));
      float fade = smoothstep(-0.12, 0.14, y) * (1.0 - smoothstep(0.12, 0.75, y));
      vec3 mist = mix(mix(LILAC, GLACIER, neb), ROSE, rose);
      sky += mist * polarBands(neb, 11.0, d, 0.66) * fade * deep * mix(0.112, 0.042, rose);
    }
    if (y > -0.085 && y < 0.89) {
      vec3 silk = curtain(h,y,0.,deep,d)+curtain(h,y,1.,deep,d);
      silk *= (1.0 + uBass * 0.34 + uMid * 0.24) * (0.48 + 0.52 * uReveal) * (1.0 - rose * 0.95);
      sky += silk / (1.0 + silk * 0.52);
    }

    float valley=(1.-.44*smoothstep(.12,.78,uMorph))*(1.-smoothstep(.10,.90,uWindowView))
                *(1.-smoothstep(.0,.38,rose));
    if(valley>.001 && y<.19){
      float a=skyline(h,0.);
      float b=skyline(h,1.);
      float fog=1.-smoothstep(.0,.136,abs(y-.046));
      sky+=vec3(.085,.101,.152)*fog*valley;
      if(y<=a)sky=mix(sky,rangeColour(h,y,a,0.,d),valley);
      if(y<=b)sky=mix(sky,rangeColour(h,y,b,1.,d),valley);
      if(y<.045){
        sky=mix(sky,vec3(.061,.082,.159),valley*firs(h,y,0.));
        sky=mix(sky,vec3(.031,.044,.100),valley*firs(h,y,1.));
        sky=mix(sky,vec3(.065,.087,.157),valley*(1.-smoothstep(-.126,-.048,y)));
      }
    }

    gl_FragColor = vec4(sky, 1.0);
  }
`,ny=`
  uniform float uTime, uMorph, uWindowView;
  uniform vec2 uGrid;
  attribute vec3 aStar;
  varying vec3 vLight;
  varying float vSpan;
  ${Ut.palette}
  ${Ut.grid}
  void main() {
    float deep = clamp(max(uWindowView, uMorph), 0.0, 1.0);
    float fade = smoothstep(mix(0.112, -0.08, deep), mix(0.24, 0.08, deep), position.y);
    float twinkle = sin(uTime * (1.2 + aStar.x * 2.5) + aStar.y * 47.0);
    vSpan = aStar.z;
    float sparkle = 0.68 + 0.32 * floor(twinkle * 4.0 + 0.5) * 0.25;
    vec3 tint = mix(vec3(0.69, 0.85, 1.0), GOLD, aStar.y);
    vLight = tint * fade * sparkle * (0.34 + 0.52 * aStar.x + 0.17 * deep + 0.32 * (vSpan - 1.0));
    vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * (position * 110.0), 1.0);
    gl_Position = alignPolarPoint(clip, uGrid, vSpan);
    gl_PointSize = vSpan * 2.0;
  }
`,sy=`
  varying vec3 vLight;
  varying float vSpan;
  void main() {
    vec2 p = abs(floor(gl_PointCoord * vSpan) - floor(vSpan * 0.5));
    if (min(p.x, p.y) > 0.0) discard;
    gl_FragColor = vec4(vLight * (1.0 - 0.61 * max(p.x, p.y)), 1.0);
  }
`;function ry(){let t=621944870;const e=()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296),i=new Float32Array(3800*3),n=new Float32Array(3800*3);for(let o=0;o<3800;++o){const a=e()*1.08-.08,l=Math.sqrt(Math.max(0,1-a*a)),c=e()*Math.PI*2;i.set([l*Math.cos(c),a,l*Math.sin(c)],3*o),n.set([e(),e(),e()>.958?3:1],3*o)}const r=new ne;return r.setAttribute("position",new Ct(i,3)),r.setAttribute("aStar",new Ct(n,3)),r}class ay{mesh;material;stars;constructor(){const t=new zn(110,48,32),e={uTime:{value:0},uBass:{value:0},uMid:{value:0},uReveal:{value:.95},uMorph:{value:0},uWindowView:{value:1},uRoseIntro:{value:1}};this.material=new Dt({name:"PolarNight",vertexShader:ey,fragmentShader:iy,uniforms:e,side:Ke,depthWrite:!1}),this.mesh=new bt(t,this.material),this.mesh.frustumCulled=!1;const i=new mt(1,1),n=new Dt({name:"NorthStars",vertexShader:ny,fragmentShader:sy,uniforms:{...e,uGrid:{value:i}},transparent:!0,blending:pe,depthWrite:!1});this.stars=new Ai(ry(),n),this.stars.frustumCulled=!1,this.stars.renderOrder=-1,this.stars.onBeforeRender=r=>mi(r,i),this.mesh.add(this.stars)}update(t,e,i,n,r,o=0){this.material.uniforms.uTime.value=t,this.material.uniforms.uBass.value=e.bass,this.material.uniforms.uMid.value=e.mid,this.material.uniforms.uReveal.value=i,this.material.uniforms.uMorph.value=n,this.material.uniforms.uWindowView.value=r,this.material.uniforms.uRoseIntro.value=o}dispose(){this.stars.geometry.dispose(),this.stars.material.dispose(),this.mesh.geometry.dispose(),this.material.dispose()}}function ds(s,t){let e=Math.imul(s,521288629)^Math.imul(t,1597334677)^621944870;return e=Math.imul(e^e>>>16,2146121005),e=Math.imul(e^e>>>15,2221713035),((e^e>>>16)>>>0)/4294967296}function Aa(s,t){const e=Math.floor(s),i=Math.floor(t),n=pt.smoothstep(s-e,0,1),r=pt.smoothstep(t-i,0,1),o=pt.lerp(ds(e,i),ds(e+1,i),n),a=pt.lerp(ds(e,i+1),ds(e+1,i+1),n);return pt.lerp(o,a,r)}function oy(){const t=new je(2,2,160,160);t.rotateX(-Math.PI/2);const e=t.getAttribute("position"),i=n=>n*(26+34*n*n);for(let n=0;n<e.count;n++){const r=i(e.getX(n)),o=i(e.getZ(n)),a=Math.hypot(r,o),l=pt.smoothstep(a,4.85,14),c=.87*r+.49*o,h=.87*o-.49*r,u=1.19*(Aa(.104*c,.137*h)-.47)+.245*(Aa(.23*r+17,.29*o-7)-.5)+.05*(Aa(.55*c,.61*h)-.5),m=pt.smoothstep(a,22,42)*(.34+.54*Aa(.18*r,.12*o));e.setXYZ(n,r,l*u+m,o)}return t.computeVertexNormals(),t.computeBoundingSphere(),t}function ly(){const t=new Uint8Array(65536);for(let i=0;i<128;++i)for(let n=0;n<128;++n){const r=(i*128+n)*4;t[r]=255*ds(n,i),t[r+1]=255*ds(n+13,i+37),t[r+2]=255*ds(n-127,i+211),t[r+3]=255}const e=new ho(t,128,128,Ui);return e.wrapS=e.wrapT=qa,e.magFilter=e.minFilter=Ze,e.generateMipmaps=!1,e.needsUpdate=!0,e}const yf=`
  uniform vec4 uSceneGlow; // parcel weight, heart weight, double beat, growth
  uniform vec4 uLamp;      // X,Y,Z of wick and its flicker envelope
  uniform vec4 uOpenings[15]; // compact active list, zero terminator
  uniform vec3 uMoon;
  vec3 safeUnit(vec3 v){return v*inversesqrt(max(dot(v,v),1e-8));}

  // Bound the brightest channel while preserving the hue of the material.
  vec3 satin(vec3 color,float knee,float ceiling){
    vec3 c=max(color,vec3(0.));
    float peak=max(c.r,max(c.g,c.b));
    float excess=max(0.,peak-knee);
    float span=ceiling-knee;
    return c*((min(knee,peak)+span*excess/(span+excess))/max(peak,.00001));
  }
  vec3 centreHue(vec3 p){
    float a=.5+.5*sin(.79*p.x-.57*p.z+1.4*sin(.54*p.z+.47*p.x));
    vec3 aurora=mix(vec3(.23,.94,.85),vec3(.71,.49,1.),a);
    vec3 tree=mix(aurora,vec3(1.,.79,.48),.41/(1.+.25*dot(p.xz,p.xz)));
    vec3 box=mix(tree,vec3(1.,.664,.285),uSceneGlow.x);
    return mix(box,vec3(1.,.182,.404)*(.85+.76*uSceneGlow.z),uSceneGlow.y)*uSceneGlow.w;
  }
  float localPower(vec3 n,vec3 v,float invRadius2){
    float r2=dot(v,v);
    float fall=max(0.,1.-r2*invRadius2);
    float wrap=clamp(dot(n,v)*inversesqrt(max(.00001,r2))*.73+.39,.11,1.);
    return fall*fall*wrap/(1.+1.44*r2);
  }
  vec3 spill(vec3 p,vec3 n){
    float fire=uLamp.w*localPower(n,uLamp.xyz-p,1./4.84);
    float foil=0.;
    for(int i=0;i<15;i++){
      vec4 f=uOpenings[i];
      if(f.w<=0.)break;
      foil+=f.w*localPower(n,f.xyz-p,.31);
    }
    return vec3(1.,.454,.113)*(.834*fire)+vec3(1.,.685,.301)*(.76*foil/(1.+.67*foil));
  }
`,pr={vertex:`
    varying vec3 vLitPos,vLitNormal;
    varying vec2 vFaceUV;
    void placeLight(vec3 point,vec3 localNormal){
      // WinterBlocks preserves the four indexed corners of each voxel face.
      int id=gl_VertexID & 3;
      vFaceUV=vec2(float(id & 1),float(id >> 1));
      vLitPos=(modelMatrix*vec4(point,1.)).xyz;
      // normalMatrix already compensates for non-uniform squash and stretch.
      vLitNormal=(vec4(normalMatrix*localNormal,0.)*viewMatrix).xyz;
    }
  `,fragment:`
    ${yf}
    varying vec3 vLitPos,vLitNormal;
    varying vec2 vFaceUV;
    vec3 frostLight(vec3 pigment,float strength){
      vec3 p=vLitPos;
      vec3 n=safeUnit(vLitNormal);
      vec3 v=safeUnit(cameraPosition-p);
      float moon=dot(n,uMoon);
      float side=smoothstep(-.72,.48,moon);
      vec3 toTree=vec3(0.,2.2,0.)-p;
      float nearCore=1./(1.+.059*dot(toTree,toTree));
      float diffuse=.26+.74*max(0.,dot(n,safeUnit(toTree)));
      vec3 bounce=centreHue(p)*nearCore*diffuse*.29;
      bounce+=spill(p,n)*(1.-.45*smoothstep(.64,1.41,p.y));
      // Four cold grazing-angle bands. Retain the embroidery in the highlights.
      float grazing=1.-clamp(abs(dot(n,v)),0.,1.);
      float rim=floor(4.*grazing*grazing+.5)*.25;
      float back=.34+.66*smoothstep(-.42,.55,-dot(v,uMoon));
      // Select only the sunward edge of sufficiently large faces. At
      // distance the Fresnel bands take over instead of drawing a wire grid.
      vec2 dx=dFdx(vFaceUV),dy=dFdy(vFaceUV);
      vec2 pixel=max(abs(dx)+abs(dy),vec2(.00001));
      vec2 axis=(mat3(viewMatrix)*uMoon).xy;
      vec2 toward=(axis.x*dx+axis.y*dy)/pixel;
      vec2 borders=mix(vFaceUV,1.-vFaceUV,step(vec2(0.),toward))/pixel;
      vec2 strengthUV=(1.-smoothstep(vec2(.75),vec2(2.26),borders))
                      *(1.-smoothstep(vec2(.084),vec2(.24),pixel))*abs(toward);
      float crest=max(strengthUV.x,strengthUV.y);
      vec3 line=mix(vec3(.29,.84,.85),vec3(.78,.88,1.),side);
      line*=back*(rim*(.132+.18*side)+.235*crest);
      vec3 base=pigment*(.855+.117*side);
      base+=vec3(.018,.028,.053)*max(0.,moon);
      return satin(base+strength*(line+bounce*(.46+.59*pigment)),.656,.944);
    }
  `};function cy(s,t){return new Dt({name:"MoonDepth_"+s.name,uniforms:s.uniforms,vertexShader:s.vertexShader,fragmentShader:`
      #include <packing>
      ${Ut.bayer}
      ${t?"varying float vPart; uniform float uGiftMorph,uHeartMorph,uRibbonUntie;":"uniform float uOpacity;"}
      void main(){
        ${t?`
          float cover=smoothstep(.67,.96,uGiftMorph)*(1.-smoothstep(.01,.38,uHeartMorph));
          if(vPart>1.5)cover*=1.-smoothstep(.02,.40,uRibbonUntie);
        `:"float cover=uOpacity;"}
        if(cover<.5+bayer4(gl_FragCoord.xy))discard;
        gl_FragColor=packDepthToRGBA(gl_FragCoord.z);
      }
    `})}const $i=256,Ca=$i/12;class hy{pixels=new Uint8Array($i*$i);texture=new ho(this.pixels,$i,$i,vc);marks=[];strengths=[];count=0;dirty=!0;constructor(){this.texture.minFilter=this.texture.magFilter=bi,this.texture.generateMipmaps=!1,this.texture.needsUpdate=!0}put(t,e,i,n,r){if(r<.01)return;const o=this.count++,a=this.marks[o]??(this.marks[o]=new te),l=$i*.5+t*Ca-.5,c=$i*.5+e*Ca-.5,h=i*Ca,u=n*Ca;Math.abs(a.x-l)+Math.abs(a.y-c)<.17&&Math.abs(a.z-h)+Math.abs(a.w-u)<.13&&Math.abs(this.strengths[o]-r)<.008||(a.set(l,c,h,u),this.strengths[o]=r,this.dirty=!0)}flush(){const t=this.count;if(this.count=0,t!==this.marks.length&&(this.dirty=!0),!this.dirty)return;this.marks.length=this.strengths.length=t,this.dirty=!1;const e=this.pixels;e.fill(0);for(let i=0;i<t;i++){const{x:n,y:r,z:o,w:a}=this.marks[i],l=255*this.strengths[i],c=Math.min($i-1,Math.ceil(n+o)),h=Math.min($i-1,Math.ceil(r+a)),u=Math.max(0,Math.floor(n-o));for(let d=Math.max(0,Math.floor(r-a));d<=h;d++){const m=(d-r)/a,v=1-m*m;for(let g=u;g<=c;g++){const f=(g-n)/o,p=v-f*f;if(p<=0)continue;const y=d*$i+g;e[y]=Math.max(e[y],l*p*p)}}}this.texture.needsUpdate=!0}}class uy{constructor(t,e,i,n,r){this.gifts=e;const o=this.moon;o.name="AuroraMoon",o.position.set(-8,14,-6),o.castShadow=!0,this.shared.uMoon.value.copy(o.position).normalize();const a=o.shadow;a.mapSize.set(r,r),a.bias=-36e-5,a.normalBias=.017,a.autoUpdate=!1,a.needsUpdate=!1,Object.assign(a.camera,{left:-10,right:10,bottom:-10,top:10,near:1,far:36}),a.camera.updateProjectionMatrix();const l=(u,d)=>u instanceof bt&&u.material instanceof Dt&&u.material.name===d;this.ground=t.children.find(u=>l(u,"TerracedSnow")),this.lamp=i.children.find(u=>l(u,"WinterWool")),this.shell=n.children.find(u=>l(u,"Keepsake")),this.ground.receiveShadow=!0;const c=this.ground.material;Object.assign(c.uniforms,this.shared,{uFine:this.taps,uContact:{value:this.contacts.texture},uMoonMap:this.shadowTex,uMoonMatrix:{value:a.matrix},uShadowParams:{value:this.shadowParams},uTurn:{value:this.pivot},uShell:{value:this.shellState}}),this.ground.onBeforeRender=()=>{this.shadowTex.value=a.map?.texture??null,this.shadowParams.set(1/a.mapSize.x,a.bias,a.normalBias,a.map&&this.dynamic?1:0)};const h=u=>{const d=u.material;Object.assign(d.uniforms,this.shared);let m=this.depth.get(d);m||(d.shadowSide=nn,m=cy(d,u===this.shell),this.depth.set(d,m)),u.customDepthMaterial=m,u.castShadow=!0};h(this.shell),i.traverse(u=>{l(u,"WinterWool")&&u.material!==this.lamp.material&&Object.assign(u.material.uniforms,this.shared),u instanceof bt&&u.material===this.lamp.material&&(h(u),u!==this.lamp&&(u.geometry.computeBoundingBox(),u.parent?.parent?.parent===i&&u.geometry.boundingBox.min.y===0&&this.boots.push(u)))}),e.traverse(u=>{l(u,"WinterParcels")||l(u,"Keepsake")?h(u):l(u,"FrostGlass")&&Object.assign(u.material.uniforms,this.shared)});for(const u of e.children){const d=u.children.filter(p=>l(p,"WinterParcels")),m=d.find(p=>p.position.z===0),v=d.find(p=>p.position.z<0),g=u.children.find(p=>p instanceof Ai);if(!m||!v||!g)continue;m.geometry.computeBoundingBox();const f=m.geometry.boundingBox.getSize(new I);this.packages.push({root:u,body:m,cap:v,burst:g,w:f.x,d:f.z,last:new le})}}moon=new Ar(12446463,0);contacts=new hy;shared={uMoon:{value:new I},uSceneGlow:{value:new te(0,0,0,0)},uLamp:{value:new te(0,0,0,0)},uOpenings:{value:Array.from({length:15},()=>new te(0,0,0,0))}};depth=new Map;packages=[];boots=[];point=new I;shellState=new mt;pivot=new mt;shadowParams=new te;ground;lamp;shell;shadowTex={value:null};lastOpacity=-1;dynamic=!1;taps={value:1};pressure=0;update(t,e,i,n,r=0){r>0&&r<.05&&e>.97&&(this.pressure=pt.clamp(this.pressure+(r>.0195?r:-.42*r),0,1),this.pressure>.86&&(this.taps.value=0),this.pressure<.08&&(this.taps.value=1));const o=pt.smoothstep,a=t*.82-Math.floor(t*.82),l=(a-.12)*14,c=(a-.28)*16,h=Math.exp(-l*l)+.64*Math.exp(-c*c);this.shared.uSceneGlow.value.set(o(i,.12,.91),o(n,.18,.88),h,e);const u=this.shell.parent.rotation.y;this.shellState.set(i,n),this.pivot.set(Math.cos(u),Math.sin(u));const d=this.point,m=this.lamp.visible?pt.clamp(this.lamp.material.uniforms.uOpacity.value,0,1):0;this.lamp.getWorldPosition(d);const v=.93+.06*Math.sin(3.6*t)+.031*Math.sin(8.2*t+.52);if(this.shared.uLamp.value.set(d.x,d.y+.026,d.z,m*v),m>0){this.contacts.put(d.x,d.z,.284,.284,.95*m);for(const x of this.boots){x.updateWorldMatrix(!0,!1);for(const _ of[-1,1])d.set(_*.08,0,.03).applyMatrix4(x.matrixWorld),this.contacts.put(d.x,d.z,.21,.236,.93*m)}}const g=this.shared.uOpenings.value;let f=0;const p=this.gifts.visible&&this.packages.length?this.packages[0].body.material.uniforms.uOpacity.value:0;let y=this.lastOpacity!==p||this.shell.visible||m>0;if(this.lastOpacity=p,p>0)for(const{root:x,cap:_,burst:S,w:E,d:w,last:P}of this.packages){x.updateMatrix(),x.matrix.equals(P)||(P.copy(x.matrix),y=!0);const M=x.position;if(this.contacts.put(M.x,M.z,E*.99,w*.99,p*(1-o(M.y,0,.52))),_.rotation.x<0&&(y=!0,_.getWorldPosition(d),this.contacts.put(d.x,d.z,E*.61,.265,p*.71*(1-o(d.y,.046,.31)))),S.visible&&f<g.length){const b=S.material.uniforms,C=b.uAge.value,L=(.74+.26*o(C,0,.076))*(1-o(C,.085,.59));L>0&&(S.getWorldPosition(d),g[f++].set(d.x,d.y+.17,d.z,p*L*(b.uCount.value<20?.54:1)))}}f<g.length&&g[f].set(0,0,0,0),this.contacts.flush(),this.dynamic=p>0||m>0||this.shell.visible,this.moon.shadow.needsUpdate=this.dynamic&&(y||!this.moon.shadow.map)}dispose(){this.moon.shadow.dispose(),this.contacts.texture.dispose(),this.depth.forEach(t=>t.dispose()),this.depth.clear(),this.ground.onBeforeRender=()=>{},this.moon.removeFromParent(),this.moon.target.removeFromParent()}}const dy=`
  varying vec3 vWorldPos;
  varying float vFacing;
  varying vec3 vSilk;
  uniform float uTime,uMorph;
  ${Ut.palette}
  ${Ut.bayer}
  // Evaluate the sky's primary curtain at reflected directions once per
  // terrain vertex. Interpolation provides the low-pass response of ice.
  float polarHash(vec2 p) {
    vec3 z = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    z += dot(z, z.yzx + 33.33);
    return fract((z.x + z.y) * z.z);
  }
  float lattice(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(polarHash(i), polarHash(i + vec2(1., 0.)), f.x),
               mix(polarHash(i + vec2(0., 1.)), polarHash(i + 1.), f.x), f.y);
  }
  float folds(vec2 p) {
    mat2 rot = mat2(1.64, 1.21, -1.21, 1.64);
    vec2 q = rot * p + 7.1;
    return 0.57 * lattice(p) + 0.29 * lattice(q) + 0.14 * lattice(rot * q);
  }

  // The same point on the XZ unit circle always samples the same column.
  // Advection is slow along the horizon; height only fans the rays slightly.
  vec3 curtain(vec2 h, float y, float layer, float deep, float d) {
    float t = uTime * .052;
    vec2 tangent = vec2(-h.y, h.x);
    vec2 offset = vec2(6.7, -3.4)*layer;
    vec2 wind = vec2(t, -.42*t) * mix(1., -.69, layer);
    float fold = folds(h*3.4 + wind*.58 + offset);
    float surge = sin(dot(h,vec2(5.4,3.1))+fold*3.7+layer*3.45+t);
    float curl = lattice(h*8.2+offset+wind);
    float base = .112 + .081*layer + .063*surge + .114*(fold-.5)
               + .034*(curl-.5) - .066*deep;
    float z = y-base;
    // Long, overlapping columns. Their lengths and intensities vary
    // independently, so the hem never reads as a single outlined strip.
    vec2 p = h+tangent*(z*(.162*h.x+.057*surge)+.026*(curl-.5)+.012*wind.x);
    float cloud = lattice(p*6.4+offset+wind*.62);
    float plume = lattice(p*22.5+offset*.57+wind);
    float strand = lattice(p*73.+offset+wind*2.);
    float thread = lattice(p*208.+offset+wind*4.);
    float comb = .47*plume+.34*strand+.19*thread;
    float height = .116+.25*cloud+.168*plume;
    float up = max(0.,z)/max(height,.10);
    float onset = smoothstep(-.074,.043,z+.018*(strand-.5));
    float ray = onset * exp(-up*(1.05+up*1.14));
    float bright = .24+.46*cloud+.68*comb*comb+.14*strand;
    float hemDist=(z-.012)/(.036+.030*cloud);
    float glow = exp(-hemDist*hemDist)*(.08+.21*cloud);
    float strength = (ray*bright+glow)*(.34+.66*cloud)
                   * (1.-smoothstep(.41,.89,y))*smoothstep(-.085,.060,y);
    // Ordered colour steps below one display level in the dim upper veil.
    float weight = polarBands(strength,31.,d,.32);
    vec3 aqua=mix(vec3(.095,.91,.676),vec3(.225,.79,.893),layer);
    vec3 hue=mix(aqua,vec3(.36,.61,.99),smoothstep(.024,.174,z+.049*layer));
    hue=mix(hue,vec3(.753,.361,.965),smoothstep(.075,.232,z+.072*layer));
    hue=mix(hue,ROSE,smoothstep(.19,.39,z+.12*deep)*(.28+.34*cloud));
    return hue*weight*mix(.75,.48,layer);
  }


  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorldPos = world.xyz;
    vec3 ray=world.xyz-cameraPosition;
    ray*=inversesqrt(max(dot(ray,ray),.00001));
    vec3 reflection=reflect(ray,normal);
    vec2 h=reflection.xz/max(.0001,length(reflection.xz));
    vSilk=curtain(h,reflection.y,0.,uMorph,0.);
    vFacing = max(dot(mat3(modelMatrix) * normal, vec3(-0.38, 0.82, 0.42)), 0.0);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`,fy=`
  uniform float uTime, uGrowth, uMorph, uBass, uGroundAlpha;
  uniform sampler2D uFrost;
  uniform vec2 uShell;
  varying vec3 vWorldPos;
  varying float vFacing;
  ${Ut.palette}
  ${Ut.bayer}
  uniform sampler2D uMoonMap,uContact;
  uniform float uFine;
  uniform mat4 uMoonMatrix;
  uniform vec4 uShadowParams;
  uniform vec2 uTurn;
  varying vec3 vSilk;
  #include <packing>
  ${yf}

  float depthTap(vec2 uv){
    return unpackRGBAToDepth(texture2D(uMoonMap,uv));
  }
  float shadeSnow(vec3 p,float d){
    if(uShadowParams.w<.5)return 0.;
    vec3 uvz=(uMoonMatrix*vec4(p+vec3(0.,uShadowParams.z,0.),1.)).xyz;
    if(any(greaterThan(abs(uvz-.5),vec3(.488))))return 0.;
    float z=uvz.z+uShadowParams.y;
    float gap=z-depthTap(uvz.xy);
    // Tight umbra at the boots, wider for high blockers. Ordered offsets
    // are constant over each resolved pixel, never seeded by time.
    float radius=mix(1.18,3.35,smoothstep(.003,.087,max(0.,gap)));
    vec2 dx=vec2(1.,.44*d)*radius*uShadowParams.x;
    vec2 dy=vec2(-dx.y,dx.x);
    vec2 q=uvz.xy+(dx+dy)*(.29*d);
    float s=2.*step(0.,gap);
    s+=step(depthTap(q+dx),z)+step(depthTap(q-dx),z);
    s+=step(depthTap(q+dy),z)+step(depthTap(q-dy),z);
    if(uFine<.5)return polarBands(s/6.,5.,d,.69);
    dx*=.74;dy*=.74;
    s+=step(depthTap(q+dx+dy),z)+step(depthTap(q-dx-dy),z);
    s+=step(depthTap(q+dx-dy),z)+step(depthTap(q-dx+dy),z);
    float cover=s*.1;
    return clamp(cover+.34*d*cover*(1.-cover),0.,1.);
  }

  vec3 iceEcho(vec3 p,float rough,float noise,float d){
    vec3 eye=safeUnit(cameraPosition-p);
    float grazing=1.-clamp(eye.y,0.,1.);
    float ice=(.21+.79*grazing*grazing)*(.97-.63*rough);
    // Closest point of the reflected sight line to the vertical tree axis.
    // A broad, broken lobe rather than a second render of the particle system.
    vec2 axis=eye.xz*inversesqrt(max(.0001,dot(eye.xz,eye.xz)));
    float run=dot(axis,p.xz);
    float h=run*eye.y/max(.16,length(eye.xz))+.27*noise;
    float x=dot(p.xz,vec2(axis.y,-axis.x))+.17*noise+.052*d;
    float edge=max(.49,2.46-.38*h);
    float mask=(1.-smoothstep(.06,edge,abs(x)))*smoothstep(.04,1.24,run)
              *(1.-smoothstep(2.8,6.9,h));
    float ripple=.5+.5*sin(6.7*h+1.24*x+2.3*noise+.36*sin(3.1*x));
    float threads=polarBands(ripple,7.,d,.74);
    vec3 lower=mix(JADE,GOLD,.78*threads);
    lower=mix(lower,LILAC,smoothstep(.3,3.,h)*.74);
    float tree=1.-max(uSceneGlow.x,uSceneGlow.y);
    vec3 reflected=mix(centreHue(p),lower*uSceneGlow.w,tree);
    return ice*(.184*vSilk+mask*reflected*(.134+.196*threads));
  }
  void main() {
    vec2 xz=vWorldPos.xz;
    float dist2=dot(xz,xz);
    float dist=sqrt(max(dist2,0.));
    float alpha=(1.-smoothstep(34.,56.,dist))*uGroundAlpha;
    vec2 texel=mat2(.866,.5,-.5,.866)*xz*11.;
    vec2 footprint=fwidth(texel);
    float detail=1.-smoothstep(.38,1.55,max(footprint.x,footprint.y));
    vec2 mid=1.-mod(gl_FragCoord.xy,2.);
    vec3 cell=vWorldPos+dFdx(vWorldPos)*mid.x+dFdy(vWorldPos)*mid.y;
    if(alpha<=.001)discard;
    vec3 tile=texture2D(uFrost,texel/128.).rgb;
    vec3 snow=texture2D(uFrost,(mat2(.68,-.74,.74,.68)*texel*.39+18.)/128.).rgb;
    float d=bayer4(floor(gl_FragCoord.xy*.5));
    float grain=(tile.g-.5)*detail+(snow.r-.5)*(.25+.40*detail);
    float height=smoothstep(-.49,.61,vWorldPos.y);
    float facet=smoothstep(.67,.956,vFacing);
    float sun=polarBands(.41*height+.59*facet,14.,d,.48);
    vec3 col=mix(vec3(.061,.077,.163),vec3(.212,.277,.411),sun);
    col+=vec3(.019,.026,.037)*grain;
    float wisp=.5+.5*sin(.47*xz.x+.32*xz.y+1.35*sin(.55*xz.y+.31*xz.x));
    float scatter=.80+.21*sun+.07*wisp+.048*grain;
    float shade=0.,contact=0.;
    if(dist2<108.){
      shade=shadeSnow(cell,d);
      contact=texture2D(uContact,xz/12.+.5).r;
      vec2 local=abs(mat2(uTurn.x,uTurn.y,-uTurn.y,uTurn.x)*xz);
      float under=1.-smoothstep(1.45,3.,max(local.x,local.y));
      float solid=smoothstep(.67,.96,uShell.x)*(1.-smoothstep(.01,.38,uShell.y));
      contact=max(contact,.84*under*solid);
    }
    vec3 shadowInk=vec3(7.,11.,30.)/255.;
    col+=mix(GLACIER,LILAC,wisp)*(.016+.024*wisp)*facet;
    col=mix(col,shadowInk,.53*shade);
    vec3 core=centreHue(vWorldPos);
    float gold=.125*(1.-uSceneGlow.y);
    vec3 inner=mix(core,GOLD*uGrowth,.48*(1.-uSceneGlow.y));
    vec3 diffuse=inner*exp(-.102*dist2)*(.175+gold)*(1.+.11*uBass)
                +core*exp(-.022*dist2)*.146;
    col+=scatter*diffuse*(1.-.35*shade);
    col+=JADE*exp(-.45*dist2)*(1.-uGrowth)*(.18+.08*sin(2.4*uTime));
    float rough=clamp(.16+.52*snow.b+.29*tile.r+.23*(1.-detail),.1,1.);
    col+=iceEcho(cell,rough,grain,d)*(1.-.62*shade);
    if(dist2<58.)col+=spill(vWorldPos,vec3(0.,1.,0.));
    float phase=.5+.5*sin(uTime*(1.34+tile.r)+tile.g*37.+snow.b*18.);
    float spark=step(.989,tile.b)*polarBands(phase*phase*phase,6.,d,.84);
    col+=mix(vec3(.72,.91,1.),GOLD,step(.79,tile.r))*spark*.27*detail*(1.-shade*.8);
    col=mix(col,shadowInk,.72*contact);
    float mist=smoothstep(11.,43.,dist);
    col=mix(col,vec3(.068,.094,.179)+vec3(.024,.030,.048)*height,mist);
    gl_FragColor=vec4(satin(col,.565,.794),clamp(alpha,0.,1.));
  }
`,py=`
  uniform float uTime, uWind, uPixelRatio;
  uniform vec2 uGrid;
  attribute float aScale, aSpeed, aPhase;
  varying float vAlpha, vColour;
  ${Ut.grid}
  void main() {
    vec3 pos = position;
    pos.y = mod(pos.y - uTime * aSpeed, 24.0) - 0.5;
    pos.x += sin(uTime * 0.42 + aPhase + pos.y * 0.22) * (0.55 + uWind * 0.35);
    pos.z += cos(uTime * 0.38 + aPhase * 1.4) * 0.45;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(1.5, -mv.z);
    float projected = aScale * (26.0 / dist) * uPixelRatio;
    float span = 1.0 + step(3.55, projected);
    gl_Position = alignPolarPoint(projectionMatrix * mv, uGrid, span);
    gl_PointSize = 2.0 * span;
    float nearFade = smoothstep(1.6, 5.5, dist);
    float yFade = smoothstep(-0.3, 1.6, pos.y) * (1.0 - smoothstep(19.0, 23.5, pos.y));
    vAlpha = yFade * nearFade * (1.0 - smoothstep(6.0, 42.0, dist))
           * mix(0.20, 0.46, smoothstep(3.2, 11.0, dist)) * (0.55 + 0.23 * aScale);
    vColour = fract(aPhase * 3.17);
  }
`,my=`
  varying float vAlpha, vColour;
  void main() {
    // The point primitive itself is the square. No Gaussian or radial mask.
    vec3 tint = mix(vec3(0.68, 0.85, 1.0), vec3(1.0, 0.93, 0.82), step(0.86, vColour));
    gl_FragColor = vec4(tint, vAlpha);
  }
`;class gy{group=new ae;groundMaterial;snowMaterial;groundGeo=oy();snowGeo=new ne;frostMap=ly();constructor(t){this.groundMaterial=new Dt({name:"TerracedSnow",vertexShader:dy,fragmentShader:fy,transparent:!0,depthWrite:!0,uniforms:{uFrost:{value:this.frostMap},uTime:{value:0},uGrowth:{value:0},uMorph:{value:0},uBass:{value:0},uGroundAlpha:{value:0}}});const e=new bt(this.groundGeo,this.groundMaterial);e.position.y=-.02,this.group.add(e);const i=2200,n=new Float32Array(i*3),r=new Float32Array(i),o=new Float32Array(i),a=new Float32Array(i);for(let h=0;h<i;h++){const u=Math.sqrt(Math.random())*25,d=Math.random()*Math.PI*2;n[h*3]=Math.cos(d)*u,n[h*3+1]=Math.random()*24,n[h*3+2]=Math.sin(d)*u,r[h]=.55+Math.random()*1.45,o[h]=.42+Math.random()*.85,a[h]=Math.random()*Math.PI*2}this.snowGeo.setAttribute("position",new Ct(n,3)),this.snowGeo.setAttribute("aScale",new Ct(r,1)),this.snowGeo.setAttribute("aSpeed",new Ct(o,1)),this.snowGeo.setAttribute("aPhase",new Ct(a,1));const l=new mt(1,1);this.snowMaterial=new Dt({name:"PolarSnowflakes",vertexShader:py,fragmentShader:my,transparent:!0,depthWrite:!1,blending:pe,uniforms:{uTime:{value:0},uPixelRatio:{value:t},uWind:{value:0},uGrid:{value:l}}});const c=new Ai(this.snowGeo,this.snowMaterial);c.onBeforeRender=h=>mi(h,l),this.group.add(c)}setPixelRatio(t){this.snowMaterial.uniforms.uPixelRatio.value=t}update(t,e,i,n,r=1){this.groundMaterial.uniforms.uTime.value=t,this.groundMaterial.uniforms.uGrowth.value=i,this.groundMaterial.uniforms.uMorph.value=n,this.groundMaterial.uniforms.uBass.value=e.bass,this.groundMaterial.uniforms.uGroundAlpha.value=r,this.snowMaterial.uniforms.uTime.value=t,this.snowMaterial.uniforms.uWind.value=e.mid}dispose(){this.groundGeo.dispose(),this.snowGeo.dispose(),this.frostMap.dispose(),this.groundMaterial.dispose(),this.snowMaterial.dispose()}}class ji{xyz=[];normal=[];tint=[];piece=[];index=[];cube=new Xn;p=new I;color=new ft;frame=new le;box(t,e,i,n,r,o,a,l=0,c=0){const h=this.piece.length,{position:u,normal:d}=this.cube.attributes,m=Math.cos(c),v=Math.sin(c);this.color.set(a).convertLinearToSRGB();const g=this.p;for(let f=0;f<u.count;f++){const p=u.getX(f)*n,y=u.getZ(f)*o;g.set(t+p*m+y*v,e+u.getY(f)*r,i+y*m-p*v).applyMatrix4(this.frame),this.xyz.push(g.x,g.y,g.z);const x=d.getX(f),_=d.getZ(f);g.set(x*m+_*v,d.getY(f),_*m-x*v).transformDirection(this.frame),this.normal.push(g.x,g.y,g.z),this.tint.push(this.color.r,this.color.g,this.color.b),this.piece.push(l)}for(const f of this.cube.index.array)this.index.push(h+f)}geometry(){const t=new ne;for(const[e,i,n]of[["position",this.xyz,3],["normal",this.normal,3],["aTint",this.tint,3],["aPiece",this.piece,1]])t.setAttribute(e,new kt(i,n));return t.setIndex(this.index),t.computeBoundingSphere(),this.cube.dispose(),t}}function Mf(s,t,e,i,n,r){const o=[[2,1,3],[5,1,3],[7,2,2],[8,3,1],[8,4,1],[7,5,2],[5,5,2],[3,4,2],[2,3,1],[1,2,1]];for(let a=0;a<4;a++){const l=a*Math.PI/2+.16;for(const[c,h,u]of o){const d=c*e;s.box(Math.cos(l)*d,t+h*e,Math.sin(l)*d,u*e,e,2.5*e,h>=5?n:h===1?r:i,3,-l)}if(a%2===0){const c=l+.62;s.box(Math.cos(c)*e*5,t+e*.22,Math.sin(c)*e*5,e*9,e*.44,e*2,i,3,-c)}}s.box(0,t+e*1.65,0,e*3.6,e*3.3,e*3.6,i,3),s.box(0,t+e*3.48,0,e*2.7,e*.42,e*2.7,n,3)}const vy=`
  ${pr.vertex}
  uniform float uTime,uToy;
  attribute vec3 aTint;
  attribute float aPiece;
  varying vec3 vPigment;
  varying vec3 vPos;
  void main(){
    vec3 n=normalMatrix*normal;
    float light=dot(n,vec3(-.48,.72,.50));
    float level=.71+.12*step(-.33,light)+.15*step(.17,light)+.105*smoothstep(.54,.67,light);
    vPigment=aTint*level+step(1.5,aPiece)*smoothstep(.46,.58,light)*vec3(.044,.032,.019);
    vec3 local=position;
    if(uToy>.5) {
      if(aPiece>4.5) local.x+=.043*sin(7.4*uTime)*smoothstep(-.27,.03,local.y);
      if(abs(aPiece-4.)<.1) vPigment*=1.12+.29*sin(uTime*4.7+local.x*5.);
    }
    placeLight(local,normal);
    vPos=local;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(local,1.);
  }
`,_y=`
  ${pr.fragment}
  uniform float uOpacity,uGlass,uToy;
  varying vec3 vPigment;
  varying vec3 vPos;
  ${Ut.bayer}
  void main(){
    float d=bayer4(floor(gl_FragCoord.xy*.5));
    vec3 p=floor(vPos*27.);
    float stitch=step(6.5,mod(p.x+p.z+2.*p.y,8.));
    vec3 col=vPigment*(.99+.065*stitch+.033*d);
    // Compress only the bright end; keep the fifteen original colours.
    float lum=dot(col,vec3(.2126,.7152,.0722));
    float bright=max(0.,lum-.61);
    col*=min(1.,(.61+bright/(1.+4.3*bright))/max(.001,lum));
    if(uToy>.5)col=mix(col,min(vPigment,vec3(.94)),.17);
    // Glass inherits the tint but not the full bounce of an opaque ribbon.
    col=frostLight(col,mix(1.,.35,uGlass));
    gl_FragColor=vec4(col,uOpacity*mix(1.,.24,uGlass));
  }
`,Du=["奶油像素小猫","暖棕像素小狗","金色银杏叶","柠檬气泡水","北京初雪冰晶","红围巾小雪人","微笑姜饼人","糖果圣诞袜","金色圣诞双铃","薄荷拐杖糖","暖棕泰迪熊","玻璃罩玫瑰","丝绒盒星钻戒指","极光宝石皇冠","爱心气球八音盒"],Wi="#ffe9c7",me="#fff5e6",Ns="#eaa555",Ie="#ffce65",Pa="#c27839",Xi="#ff89a7",qe="#dd3657",un="#98284e",sl="#21857e",ks="#63e5c7",dn="#38243b",Lu="#739bea",ai="#abeaf5",Va="#bf91f2",oi=[-1,1];function xy(s){const t=new ji,e=new ji,i=t.box.bind(t),n=(f,p,y,x,_=1,S=0)=>i(f,p,y,_,_,_,x,S),r=(f,p,y,x=me)=>{i(f,p,y,.58,2.8,.56,x,4),i(f,p,y,2.18,.58,.56,x,4)};function o(f,p,y){for(const x of oi)i(x*f,p,y,1.12,1.55,.54,dn),i(x*f-.21,p+.45,y+.32,.49,.48,.18,me),i(x*(f+.64),p-1.12,y-.12,1.37,.56,.57,Xi)}function a(f,p,y){for(const x of oi)i(f+x*1.7,p+.35,y,2,2.1,1.1,qe),i(f+x*2.6,p+.43,y,1,2.9,1.35,un),i(f+x*1.8,p+.98,y+.6,1.65,.52,.35,Xi),i(f+x*1.15,p-1.12,y-.28,1.24,1.75,.85,qe);n(f,p,y+.55,Ie,1.66)}function l(f,p,y,x){i(f,p,y,2.6,1.24,2.2,x),i(f,p+.9,y,1.53,.7,1.5,ai),i(f,p-.93,y,1.28,.8,1.17,Lu),n(f-.5,p+.24,y+1.12,me,.7,4)}function c(f,p){[1,3,5,7,9,11,11,11,9].forEach((x,_)=>{const S=_<2?2:_>7?3:4;if(_>=7)for(const E of oi)i(E*3,f+_,p,x===9?3:5,1,S,_===8?Xi:qe);else i(0,f+_,p,x,1,S,_<3?un:qe)}),i(0,f+5,p,7,3,5,"#f64670"),i(-3,f+6,p+2.55,1,1,.5,me,4),i(-2,f+6.9,p+2,1.5,.72,.66,Xi)}switch(s){case 0:case 1:case 10:{const f=s===0,p=s===10,y=f?"#edc99a":p?"#be7446":"#d98b50",x=f?"#efa46a":p?"#8e4b35":"#8f482e";i(0,3.9,-.68,6.6,6,5.6,y),i(0,3.6,2,4,4,.88,f?me:Wi),i(0,9.95,.1,9,6.2,6.8,y),i(0,10,.08,7.15,7.75,5.7,y);for(const _ of oi)if(i(_*2.55,1.3,1.25,3,2.6,4,y),i(_*2.55,1.1,3.05,2.52,1.73,.86,p?x:Wi),i(_*3.21,4.6,1,1.77,3.25,2.7,y),f){i(_*3.04,13.6,0,2.8,2.9,3.4,y),i(_*3.93,15.4,0,1.05,1.15,3,y),i(_*3.27,13.98,1.73,1.42,1.81,.32,Xi),i(_*1.22,13.22,3.12,.81,1.85,.98,x);for(const S of[0,1])i(_*4.44,8.5+S*.87,3.86,2.5,.27,.35,"#99626a")}else p?(i(_*4.23,12.84,0,3.24,3.05,2.8,y),i(_*4.23,12.84,0,2.22,4.27,2.61,y),i(_*4.23,12.84,1.52,2,2,.5,x)):(i(_*4.55,10.3,.45,2.24,5.66,4.64,x),i(_*5.22,8.18,.65,2,2.85,3.87,x),i(_*4,12.48,0,2.5,2,4.7,x));if(f){for(const _ of[-1,0,1])i(1.81*_,12.36,-3.33,1.04,_===0?2.88:1.9,.42,x);for(let _=0;_<3;_++)i(-1.82,2.65+1.23*_,-3.45,2.54-.38*_,.58,.45,x)}else if(p){for(let _=0;_<5;_++)i(0,7.78+1.18*_,-3.39,.24,.67,.26,x);i(0,6.68,-.53,7.1,.95,6.3,un),n(0,2.12,-3.87,y,2.35)}else i(-1.96,11.79,-3.28,3.62,2.35,.55,x),i(-2.14,10.38,-3.28,1.86,.92,.56,x),i(0,6.56,-2.79,6.7,.91,1.85,qe),i(1.62,3.54,-3.42,2.45,2.74,.54,x);p||(i(3.8,2.44,-2,3.1,1.6,1.7,y),i(5.6,3.96,-2,1.7,4.52,1.7,f?Wi:y,5),i(6.44,6.22,-2,2.25,2.12,1.65,f?x:Wi,5),f?i(5.71,7.45,-2,2.82,1.1,1.62,Wi,5):i(7.46,7.04,-2,1.32,1.36,1.69,Wi,5)),s===1&&i(0,12.1,3.26,1.54,2.48,.67,Wi),o(2.34,10.2,3.55),i(0,8.56,3.55,3.4,1.79,1.69,f?me:Wi),i(0,9.12,4.52,1.44,.88,.6,f?Xi:dn),i(0,8.37,4.47,.38,.77,.28,dn),s===1&&i(0,7.78,4.01,1.05,1.26,1.17,"#f46b83"),p?a(0,6.41,3.39):(i(0,6.52,.14,7.1,1,5.97,f?ks:qe),n(0,5.88,3.1,Ie,1.42));break}case 2:{for(let f=0;f<6;f++)n(Math.round(.32*f)-2,f,0,Pa,1.1);for(let f=-9;f<=9;f++){const p=Math.abs(f),y=[0,0,1,1,2,2,3,3,4,4][p],x=[6,9,10,10,10,9,9,8,7,6][p];for(let _=y;_<=x;_++){const S=Math.round(15*Math.atan2(f,_+1)),E=Math.cos(S*.94);i(f,_+5,.44*E+.015*f*f,1,1,1.68,_===x?"#fff1a1":_<2?Pa:E<-.45?Ns:Ie)}}break}case 3:{for(const f of oi)i(0,7,f*3.09,7,.58,.55,ai),i(0,13,f*3.15,7.5,.6,.71,me),i(f*3.28,7,2.92,.54,12,.54,ai),i(f*3.28,7,-2.92,.54,12,.54,ai),e.box(f*3.25,7,0,.28,12,5.95,ai),e.box(0,7,f*3.13,6.7,11.8,.26,"#98ebfa");i(0,1,0,7.2,1.16,6.8,ai),i(0,4.46,0,5.98,5.75,5.94,"#43bdd0"),i(0,7.9,0,5.93,1.42,5.95,ks),i(-1.5,9,0,2.6,2.55,2.75,me,0,.41),i(1.4,9.14,1,2.3,1.89,2.72,ai,0,-.32),i(-2,12,-1,.72,8,.72,qe),i(-2.93,16,-1,2.6,.68,.72,Xi);for(let f=-3;f<=3;f++)for(let p=-3;p<=3;p++){const y=f*f+p*p;y<=11&&i(3+f,13+p,3.29,1,1,1,y>=8?"#ffc52d":f*p===0?me:"#ffe565")}for(let f=0;f<7;f++)n(f*3%5-2,3+1.39*f,3.36,me,f%2?.54:.88,4);break}case 4:{const f=new Set,p=(y,x,_)=>{const S=Math.round(y),E=Math.round(x),w=S+","+E;f.has(w)||(f.add(w),i(S,E,0,1.17,1.17,1.74,_))};for(let y=0;y<6;y++){const x=y*Math.PI/3,_=Math.sin(x),S=Math.cos(x);for(let E=0;E<=20;E++)p(_*E*.5,S*E*.5,E>=19?me:ai);for(const E of oi)for(const w of[3,6])for(let P=.33;P<=2.25;P+=.33)p(_*(w+P)+S*E*P,S*(w+P)-_*E*P,w===3?Lu:me)}l(0,0,.35,Va),r(0,0,1.92);break}case 5:{i(0,4,0,9,6,7,"#ccdeef"),i(0,4,0,7,8,8,"#e5f4fc"),i(0,10,0,7,5.7,6,"#e4f1fe"),i(0,10,0,5.7,6.5,5,me),o(1.85,10.5,3.1),i(0,9.8,4.07,1.4,1.34,2.47,"#ff8021"),i(.41,9.8,5.69,1,1,1.17,"#f07129"),i(0,7.3,0,8.2,1.39,8.33,qe),i(-2,5.99,-4.24,1.4,3.37,.76,un),i(2.12,5.6,3.88,1.76,4,1.2,qe),i(2.12,4,4,1.8,.46,1.27,Wi);for(const f of[2,4,6])n(0,f,4,dn,.86);i(0,13,0,9,.95,7,dn),i(0,15.33,0,6,4.2,5.4,dn),i(0,14.27,0,6.15,.96,5.6,sl),n(2,14.48,2.88,qe,1.17);break}case 6:{const f="#c87940";i(0,10,0,8,6,3.7,f),i(0,10,0,6,8,3.4,f),i(0,4.7,0,5,5.9,3,f);for(const p of oi)i(3.88*p,5.9,0,3.4,2.68,2.48,f),i(5.82*p,6.52,0,1.48,2.64,2.32,f),i(4.69*p,6.08,0,.74,2.55,2.65,me),i(1.92*p,1.14,0,2.6,3.26,2.75,f),i(2.57*p,.24,0,2.56,2,2.84,f),i(2.16*p,.88,1.48,2.7,.61,.27,me),n(p*1.69,11,1.86,dn,1.07),n(p*1.38,9.12,1.9,me,.68);i(0,8.56,1.96,2.32,.65,.41,me);for(const p of[3.28,4.92])n(0,p,1.59,me,1);a(0,6.87,1.93);break}case 7:{i(1,7,0,6,8,5,qe),i(-.74,2.56,0,9.5,4.8,5.06,qe),i(-5.14,2.34,0,2.72,3.85,5.15,me),i(2.65,1.48,0,2.9,3,5.19,me);for(let f=0;f<5;f++)i(-1,10+f,0,1,1,1,f%2?qe:me);i(-2,14,0,3,1.1,1.1,me),n(-3,13,0,qe),n(2,12,-.4,ks,3.27),n(4.2,11.7,1.05,Ie,2.35),i(1,10,0,7.6,2.66,6,me),r(.97,6.43,2.76,Ie),a(3.2,9,3);break}case 8:{for(const f of oi){const p=3.75*f;i(p,7,0,2,4.5,2,Ns),i(p,5.5,0,4,4,4,Ie),i(p,4,0,5,4,5,Ie),i(p,2,0,6.6,1.6,6.4,Ns),i(p,2.54,0,6.72,.65,6.51,"#ffec97"),i(p,1,0,5.74,.7,5.6,Pa),n(p,.18,0,Ie,2),i(p-.86,4.63,2.55,.83,2.9,.47,Wi)}t.frame.makeScale(1.48,1.45,1.28),a(0,6.43,1.6);break}case 9:{["  RWWRRW  "," RRWWRRWW ","RRRWWRRWWW","WW      RR","WW      RR","RR      WW","RR      WW","        RR","        RR","        WW","        WW","        RR","        RR","        WW","        WW","        RR","        RR"].forEach((p,y)=>[...p].forEach((x,_)=>{x!==" "&&i(_-4.5,16-y,0,1,1,2.33,x==="R"?qe:me)})),a(4,6,1.62);break}case 11:{i(0,0,0,11,1.5,9,dn),i(0,.72,0,10.67,.65,8.6,Ie),i(0,1.36,0,9.7,.8,8.17,un),i(0,5,0,.86,7,1,sl);for(const f of oi)i(1.48*f,4.8+f,0,2.92,1.39,1.1,sl),i(2.69*f,5.63+f,0,1.68,1,1.15,ks);i(0,9,0,5,4,4,un),i(-.8,9.89,.61,4,3.55,4,qe),i(1.56,9.49,1.26,2.21,3.53,2.53,"#f54367"),i(-.04,9.41,2.8,2.92,1.82,.72,un),i(-.66,11.6,.02,2.86,.9,3.27,Xi);for(const f of oi)i(f*4.54,6.6,0,.53,11,6,ai),i(f*3.75,12.81,0,1.58,1.7,6.22,ai),e.box(0,6.89,f*3.47,9,11,.27,"#a5e4ff"),e.box(f*4.56,6.89,0,.42,11,6.9,"#94c6ff");i(0,13.82,0,6.28,.82,6.16,ai),n(0,14.97,0,Ie,1.68),i(-3.44,9.3,3.71,.45,4,.46,me),r(3.51,6.5,3.74);break}case 12:{i(0,1.36,0,12,2.72,9,un),i(0,2.37,0,12.13,.49,9.14,Ie),i(0,2.95,0,10.9,.81,8.06,"#702a56"),i(0,3.38,0,9.46,.57,7.4,dn),i(0,6,-4,11,6,1,un),i(0,6,-3.43,9.7,5.1,.38,"#4f2350");for(let f=0;f<28;f++)n(Math.round(3*Math.cos(f*Math.PI/14)),6+Math.round(3*Math.sin(f*Math.PI/14)),.76,Ie,1.09);i(0,9.57,.78,4.4,.81,2.96,Ns),l(0,11,.76,ai),r(.68,11.96,2.16),n(0,1.48,4.48,Ie,1.53);break}case 13:{for(let f=0;f<8;f++){const p=Math.PI*f/4;t.frame.makeRotationY(p),i(0,1,5,4.29,2,1.41,Pa),i(0,2.07,5,4.34,.75,1.72,Ie),i(0,3.4,5,3.77,2.34,1.14,Ie),i(0,5,5,2.15,2,1.14,Ie);const y=f%2?6:7.82;i(0,y-1.04,5,1.38,2.57,1.3,Ns),l(0,y,5,f%2?Va:ks),n(0,1,5.86,f%2?Xi:ai,.84)}break}case 14:{i(0,1,0,8,2,6,"#3e326a"),i(0,2.14,0,8.3,.64,6.3,Ie),i(0,1,.22,6.72,1.42,5.93,Va),n(0,1,3.3,Ie,1.05),i(0,4,0,.49,3.54,.49,Ns),i(0,5,0,2.15,1,.95,Xi),c(6,0),r(4,13,2.37);break}}const h=t.geometry(),u=s===3||s===11?e.geometry():null;h.computeBoundingBox();const d=h.boundingBox;u&&(u.computeBoundingBox(),d.union(u.boundingBox));const m=d.getCenter(new I),v=d.getSize(new I),g=Math.min(.93/v.y,.82/Math.hypot(v.x,v.z));for(const f of[h,u])f&&(f.translate(-m.x,-m.y,-m.z),f.scale(g,g,g));return{body:h,glass:u,height:v.y*g}}const yy=`
  uniform vec2 uGrid;
  uniform float uAge,uCount;
  attribute vec3 aTint;
  attribute float aSeed;
  varying vec3 vTint;
  varying float vCross,vFade;
  ${Ut.grid}
  void main(){
    float t=uAge;
    float life=.60+.39*fract(aSeed*.7213);
    float glow=1.-smoothstep(life*.44,life,t);
    vFade=step(aSeed+.5,uCount)*ceil(5.*glow)/5.;
    vec3 p=position*t;
    p.y-=2.55*t*t;
    p.x+=.098*sin(7.*t+aSeed)*t;
    vTint=aTint*1.13;
    vCross=1.-step(.5,mod(aSeed,4.));
    vec4 clip=projectionMatrix*modelViewMatrix*vec4(p,1.);
    float cells=mix(2.-step(.5,mod(aSeed,3.))*step(.5,mod(aSeed,2.)),3.,vCross);
    gl_PointSize=2.*cells;
    gl_Position=alignPolarPoint(clip,uGrid,cells);
  }
`,My=`
  uniform float uOpacity;
  varying vec3 vTint;
  varying float vCross,vFade;
  void main(){
    vec2 d=abs(gl_PointCoord-.5);
    if(vFade<=0.||(vCross>.5&&min(d.x,d.y)>.167)) discard;
    gl_FragColor=vec4(vTint,uOpacity*vFade);
  }
`;function by(){const s=[],t=[],e=[],i=[Wi,Xi,ks,Ie,ai,Va,"#f67595"];for(let n=0;n<28;n++){const r=n*2.39996,o=.65+n*13%17*.061;s.push(Math.cos(r)*o,1.54+n*7%19*.139,Math.sin(r)*o),t.push(...new ft(i[n%7]).convertLinearToSRGB().toArray()),e.push(n)}return new ne().setAttribute("position",new kt(s,3)).setAttribute("aTint",new kt(t,3)).setAttribute("aSeed",new kt(e,1))}const Ye=pt.smoothstep,Sy=Math.PI*2,hc=s=>Math.min(.115,s.h*.24);function wy(s,t){const e=new ji,i=new ji,{w:n,h:r,d:o,ribbonColor:a}=s,l=v=>"#"+new ft(s.bodyColor).lerp(new ft(s.sheenColor),v).getHexString(),c=hc(s),h=r-c,u=Math.min(n,o)*.135,d=.034,m=s.shape==="box"?[1]:[.54,.86,1,.86,.54];for(let v=0;v<m.length;v++){const g=m[v]*n,f=o/m.length,p=-o/2+f*(v+.5);e.box(0,.022,p,g,.044,f,l(.08));for(const x of oi){const _=x*(g-d)/2;if(e.box(_,h/2,p,d,h,f,l(.075)),e.box(_,h-.016,p,d+.009,.032,f,s.bodyColor),e.box(_,.03,p,d+.008,.03,f,l(.26)),v===0||v===m.length-1){const S=x*(o-d)/2;v===(x<0?0:m.length-1)&&(e.box(0,h/2,S,g-2*d,h,d,l(.075)),e.box(0,h-.016,S,g-2*d,.032,d+.009,s.bodyColor),e.box(0,.03,S,g-2*d,.03,d+.008,l(.26)))}for(const S of oi){const E=m[v+S];if(E&&E<m[v]){const w=(g-E*n)/2;e.box(x*((g-d)/2-w/2),h/2,p+S*(f-d)/2,w,h,d,l(.075))}}}const y=(x,_,S,E)=>{const w=(o+S)/m.length;i.box(0,x,(v-(m.length-1)*.5)*w,(n+S)*m[v],_,w,E,1)};y(c*.5-.002,c-.004,.04,l(.3)),y(.016,.02,.044,a),y(c-.009,.018,.043,l(.58))}for(const v of oi)e.box(v*n/2,h/2,0,.016,h,u,a,2),e.box(0,h/2,v*o/2,u,h,.016,a,2);i.box(0,c*.5+.005,0,n+.055,c+.014,u,a,3);for(const v of oi)i.box(0,c*.5+.005,v*(o+.055+u)/4,u,c+.014,(o+.055-u)/2,a,3);return t?i.box(0,c+.016,0,u*1.4,.008,u*1.4,a,3):Mf(i,c+.013,Math.min(n,o)*.034,a,"#fff2d5","#b97760"),{base:e.geometry(),lid:i.geometry().translate(0,0,(o+.055)/2)}}class Ty{group=new ae;parcels=[];hits=[];shards=by();opacity={value:0};clock={value:0};paper=this.makeMaterial("WinterParcels",!1,!1);enamel=this.makeMaterial("Keepsake",!0,!1);glass=this.makeMaterial("FrostGlass",!0,!0);focus=null;makeMaterial(t,e,i){return new Dt({name:t,vertexShader:vy,fragmentShader:_y,depthWrite:!1,depthTest:!0,transparent:!0,uniforms:{uOpacity:this.opacity,uTime:this.clock,uToy:{value:e?1:0},uGlass:{value:i?1:0}}})}constructor(t){[{x:-3.46,y:0,z:1.09,rotY:.12,shape:"box",w:.88,h:.62,d:.82,bodyColor:"#3a142a",ribbonColor:"#ecd094",sheenColor:"#a84478"},{x:-3.46,y:.64,z:1.09,rotY:.04,shape:"box",w:.52,h:.36,d:.5,bodyColor:"#bfb6ce",ribbonColor:"#c98ca7",sheenColor:"#f5eefc"},{x:-2.49,y:0,z:1.43,rotY:-.21,shape:"hatbox",w:.62,h:.44,d:.62,bodyColor:"#15203d",ribbonColor:"#f2d99f",sheenColor:"#4c75c4"},{x:-4.45,y:0,z:-.25,rotY:.24,shape:"box",w:.68,h:.78,d:.66,bodyColor:"#123a40",ribbonColor:"#e8d4a6",sheenColor:"#4bc0b8"},{x:-2.17,y:0,z:-.18,rotY:-.12,shape:"box",w:.54,h:.32,d:.46,bodyColor:"#2d1c48",ribbonColor:"#e6e8f4",sheenColor:"#8d64d4"},{x:3.46,y:0,z:1.09,rotY:-.12,shape:"box",w:.82,h:.56,d:.78,bodyColor:"#142340",ribbonColor:"#f0d49a",sheenColor:"#5688d6"},{x:3.46,y:.58,z:1.09,rotY:-.04,shape:"hatbox",w:.46,h:.32,d:.46,bodyColor:"#441630",ribbonColor:"#f5dfad",sheenColor:"#c45288"},{x:2.49,y:0,z:1.43,rotY:.17,shape:"box",w:.58,h:.34,d:.54,bodyColor:"#bfb6ce",ribbonColor:"#d9b775",sheenColor:"#f5eefc"},{x:4.45,y:0,z:-.25,rotY:-.24,shape:"box",w:.64,h:.7,d:.6,bodyColor:"#2b1944",ribbonColor:"#ebd098",sheenColor:"#986ae0"},{x:2.17,y:0,z:-.18,rotY:.1,shape:"box",w:.48,h:.3,d:.44,bodyColor:"#133d42",ribbonColor:"#f5b8d4",sheenColor:"#5eead4"},{x:1.75,y:0,z:-2.58,rotY:.1,shape:"box",w:.86,h:.6,d:.8,bodyColor:"#3f132c",ribbonColor:"#f2d99f",sheenColor:"#c44b86"},{x:1.75,y:.62,z:-2.58,rotY:.04,shape:"hatbox",w:.5,h:.36,d:.5,bodyColor:"#c2b9d1",ribbonColor:"#d4a668",sheenColor:"#f5eefc"},{x:2.79,y:0,z:-2.04,rotY:-.27,shape:"box",w:.62,h:.76,d:.6,bodyColor:"#113b40",ribbonColor:"#f0d8a8",sheenColor:"#52c8be"},{x:-.18,y:0,z:-2.95,rotY:.1,shape:"hatbox",w:.66,h:.46,d:.66,bodyColor:"#1a2548",ribbonColor:"#f5c2dc",sheenColor:"#6b94e0"},{x:-1.35,y:0,z:-2.68,rotY:-.35,shape:"box",w:.74,h:.52,d:.68,bodyColor:"#2e1a4a",ribbonColor:"#f0d49a",sheenColor:"#9d6ee6"}].forEach((i,n)=>{const r=new ae,o=wy(i,n%5===0),a=xy(n),l=new bt(o.base,this.paper),c=new bt(o.lid,this.paper),h=new ae,u=new bt(a.body,this.enamel);h.add(u),a.glass&&h.add(new bt(a.glass,this.glass));for(const v of[l,c,u])v.userData.parcel=n,this.hits.push(v);const d=new mt(1,1),m=new Ai(this.shards,new Dt({name:"WinterConfetti",vertexShader:yy,fragmentShader:My,transparent:!0,depthTest:!0,depthWrite:!1,uniforms:{uOpacity:this.opacity,uGrid:{value:d},uAge:{value:0},uCount:{value:28}}}));m.onBeforeRender=v=>mi(v,d),m.frustumCulled=!1,h.visible=m.visible=!1,r.name=Du[n],r.position.set(i.x,i.y,i.z),r.rotation.y=i.rotY,c.position.set(0,i.h-hc(i),-(i.d+.055)/2),r.add(l,c,h,m),this.group.add(r),this.parcels.push({spec:i,root:r,body:l,lid:c,toy:h,burst:m,height:a.height,openAt:1/0,hopAt:1/0,hover:0,facing:0})}),this.group.visible=!1}pick(t){if(!this.group.visible||this.opacity.value<.985)return null;this.group.updateWorldMatrix(!0,!0);for(const e of t.intersectObjects(this.hits,!1))if(e.object.parent?.visible)return e.object.userData.parcel;return null}setHover(t){this.focus=t}unpack(t,e){const i=this.parcels[t],n=this.clock.value;if(!i||!this.group.visible||this.opacity.value<.985)return null;const r=Number.isFinite(i.openAt);if(!r)i.openAt=n,e&&(i.facing=Math.atan2(e.x-i.root.position.x,e.z-i.root.position.z));else{if(n-i.openAt<.88||Number.isFinite(i.hopAt)&&n-i.hopAt<.66)return null;i.hopAt=n}return{name:Du[t],repeat:r}}update(t,e,i){const n=Ye(e,.7,.96)*(1-Ye(i,0,.32));this.opacity.value=n,this.group.visible=n>.01,n<.985&&(this.focus=null);for(const o of[this.paper,this.enamel]){o.opacity=n;const a=n>=.985;o.depthWrite!==a&&(o.transparent=!a,o.depthWrite=a,o.needsUpdate=!0)}if(!this.group.visible)return;const r=this.clock.value+=t;for(let o=0;o<this.parcels.length;o++){const a=this.parcels[o],{root:l,spec:c,lid:h,toy:u,burst:d}=a,m=r-a.openAt,v=r-a.hopAt,g=c.h-hc(c),f=(c.d+.055)/2,y=o%5===1?r-this.parcels[o-1].openAt:-1/0,x=Ye(y,0,.205),_=Ye(y,.21,.53);l.position.set(c.x+(o===6?.94:-.96)*x,c.y*(1-_)+.32*Ye(y,0,.095)*(1-_)+.045*Math.sin(Math.PI*Ye(y,.53,.67)),c.z+.19*x);const S=m<0?0:Ye(m,0,.16)*(1-Ye(m,.16,.29));l.scale.set(1+.054*S,1-.128*S,1+.054*S),a.hover=pt.damp(a.hover,this.focus===o?1:0,19,t);const E=a.hover*Math.sin(13.8*r+2*o)*(1-S);if(l.rotation.y=c.rotY+.115*E,l.position.x+=.026*E,m<0)continue;const w=Ye(m,.16,.55),P=Ye(m,.16,.385);h.rotation.x=-1.73*P-.105*Math.sin(Math.PI*w),h.scale.setScalar(1-.225*w),h.position.set(0,g*(1-w)+.046*w+.35*Math.sin(Math.PI*w),-f-.052*w);const M=m-.3;if(u.visible=M>0,u.visible){const L=Ye(M,0,.27),D=Ye(M,.27,.58),U=L-D,B=.048*Ye(M,.45,.69)*Math.sin(2.34*M+o),G=v>=0&&v<.66?Math.sin(Math.PI*v/.66):0,F=o%5===3?.32:o%5===4?.54:0,Z=g-.082+L*(.32+F+a.height*.5)+U*.209+B+.42*G,J=Ye(M,0,.118)*(.32+.68*Ye(M,.134,.271))+.065*U;u.position.y=Z,u.scale.setScalar(J),u.rotation.y=a.facing-c.rotY-.21+.61*M+Sy*Ye(v,0,.66)}const b=v>=0,C=b?v:m-.16;d.visible=C>=0&&C<(b?.66:1),d.visible&&(d.material.uniforms.uAge.value=C*(b?1.52:1),d.material.uniforms.uCount.value=b?12:28,d.position.y=g+(b?.42:0),d.scale.setScalar(b?.62:1))}}dispose(){this.group.traverse(t=>{t instanceof bt&&t.geometry.dispose()});for(const t of this.parcels)t.burst.material.dispose();this.shards.dispose(),this.paper.dispose(),this.enamel.dispose(),this.glass.dispose(),this.group.clear(),this.hits.length=this.parcels.length=0}}const bf=`
  mat2 rot2D(float a) {
    float c=cos(a), s=sin(a);
    return mat2(c,-s,s,c);
  }
  float heartbeatAt(float t){
    float phase=fract(t*.82);
    float a=(phase-.12)*14., b=(phase-.28)*16.;
    return exp(-a*a)+.64*exp(-b*b);
  }
  float lidBeat(float wave){
    return wave*smoothstep(.70,1.,uGiftMorph)*(1.-smoothstep(0.,.45,uHeartMorph))*(1.-.85*uRibbonUntie);
  }
  vec3 wrapPosition(vec3 p,float part,float thump,float phase){
    // The lid, trim, knot and sash fold must move as one rigid piece.
    bool onLid=abs(part-1.)<.1 || part>2.5;
    float lift=onLid?1.:clamp((p.y-.72)/3.45,0.,1.);
    p.xz*=1.+thump*.045*lift+uGiftHover*.024;
    if (onLid) {
      p.y+=thump*.32-4.35;
      p.xy=rot2D(thump*.060*sin(uTime*2.1))*p.xy;
      p.yz=rot2D(thump*.042)*p.yz;
      p.y+=4.35;
    }
    float ru=smoothstep(0.,1.,uRibbonUntie);
    if (ru>0.) {
      if(part>1.5){
        // The woven mesh dissolves in place. Only free thread particles
        // twist; shearing solid quads here would cut through the lid.
        if(phase<0.)return p;
        float h=clamp((p.y-.7)/4.8,0.,1.);
        p.xz=rot2D(ru*(1.85+h*1.15))*p.xz;
        p.xz*=1.+ru*(.48+h*.55);
        p.y+=ru*(.55+h*1.65)+sin(ru*3.14159+phase)*.25*smoothstep(0.,.14,ru);
      } else if(part>.5){
        p.y+=smoothstep(.4,1.,uRibbonUntie)*.95;
        p.xz*=1.+smoothstep(.4,1.,uRibbonUntie)*.14;
      }
    }
    return p;
  }
`;function Ey(){const s=new ji,t="#f1b869",e="#fff1b5",i="#bb6945",n=.72,r=4.17,o=3.92,a=4.68;s.box(0,(n+r)/2,0,4.5,r-n,4.5,"#702152"),s.box(0,n+.065,0,4.54,.13,4.54,"#441e49"),s.box(0,n+.14,0,4.55,.04,4.55,t),s.box(0,r-.04,0,4.52,.08,4.52,"#ffd9a5"),s.box(0,(o+a-.114)/2,0,4.88,a-o-.114,4.88,"#b94269",1),s.box(0,o+.055,0,4.9,.11,4.9,"#552048",1),s.box(0,o+.106,0,4.92,.042,4.92,t,1),s.box(0,a-.076,0,4.91,.086,4.91,"#ed7990",1),s.box(0,a-.02,0,4.92,.04,4.92,"#f1c87c",1);for(let h=0;h<4;h++){s.frame.makeRotationY(h*Math.PI/2);for(const[u,d,m,v]of[[0,.7,i,.014],[0,.59,t,.026],[-.21,.063,e,.035],[.21,.063,e,.035],[.12,.035,"#d98b48",.035]])s.box(u,(n+r)/2,2.25+v,d,r-n,.018,m,2),s.box(u,(o+a)/2,2.454+v,d,a-o,.022,m,3);for(const u of[-1,1])s.box(u*2.195,2.35,2.258,.055,3.12,.024,"#d9778e"),s.box(u*2.38,4.32,2.45,.072,.48,.026,t,1)}s.frame.identity();const l=2.5,c=.35;s.box(0,a+.02,0,2*c,.052,2*l,t,3);for(const h of[-1,1])s.box(h*(l+c)/2,a+.02,0,l-c,.052,2*c,t,3);return Mf(s,a+.048,.207,t,e,i),s.geometry()}function Ay(s){const{position:t,normal:e,aTint:i,aPiece:n}=s.attributes,r=s.index,o=[],a=new I,l=a.clone(),c=a.clone();let h=0;function u(d){a.fromBufferAttribute(t,r.getX(d)),l.fromBufferAttribute(t,r.getX(d+1)).sub(a),c.fromBufferAttribute(t,r.getX(d+2)).sub(a)}for(let d=0;d<r.count;d+=3){u(d);const m=n.getX(r.getX(d));h+=l.cross(c).length()*(m===3?1.5:1),o.push(h)}return(d,m)=>{const v=Math.random()*h;let g=0,f=o.length-1;for(;g<f;){const S=g+f>>>1;o[S]<v?g=S+1:f=S}const p=g*3,y=r.getX(p);u(p);const x=Math.sqrt(Math.random()),_=Math.random();return d.copy(a).addScaledVector(l,x*(1-_)).addScaledVector(c,x*_),d.addScaledVector(a.fromBufferAttribute(e,y),.006),d.y=Math.max(.72,d.y),m.setRGB(i.getX(y),i.getY(y),i.getZ(y)),n.getX(y)}}function Cy(){const s=new Uint8Array(12288),t=(i,n,r)=>{n>=0&&n<48&&(s[4*(n*64+(i+64)%64)]=r)};for(let i=0;i<64;i++){const n=Math.round(5+1.35*Math.cos(i*.37));for(let r=0;r<48;r++){let o=r<n?50:0;(r===n||r===3||r===40)&&(o=130),(r===2||r===41)&&(o=i%3===1?254:0),r>16&&(i*73+r*57+i*r)%79===3&&(o=160),t(i,r,o)}}for(const[i,n]of[[3,10],[9,14],[18,11],[24,15],[40,12],[46,10],[54,16],[61,11]]){for(let r=0;r<n;r++){const o=Math.floor(r*.34)-(r%5===0&&r>0?1:0);for(let a=-o;a<=o;a++)t(i+a,5+n-r,Math.abs(a)===o?146:76)}t(i,6+n,245)}for(const i of[8,16,24,40,48,56]){const n=i%16===0?30:24;for(let r=-4;r<=4;r++)t(i+r,n,248),t(i,n+r,248),Math.abs(r)<=2&&(t(i+r,n+r,204),t(i+r,n-r,204));for(const r of[-1,1])for(const o of[-1,1])t(i+3*r,n+o,208),t(i+o,n+3*r,208)}const e=new ho(s,64,48);return e.magFilter=e.minFilter=Ze,e.generateMipmaps=!1,e.needsUpdate=!0,e}const Py=`
  ${pr.vertex}
  attribute float aPiece;
  attribute vec3 aTint;
  uniform float uTime,uGiftMorph,uHeartMorph,uRibbonUntie,uGiftHover;
  varying vec3 vFace,vTint,vLocal;
  varying float vPart,vLight,vBeat;
  ${bf}
  void main(){
    vLocal=position;
    vFace=abs(normal);
    vTint=aTint;
    vPart=aPiece;
    vBeat=lidBeat(heartbeatAt(uTime));
    vec3 p=wrapPosition(position,aPiece,vBeat,-1.);
    vec3 n=normal;
    if(abs(aPiece-1.)<.1||aPiece>2.5){
      n.xy=rot2D(vBeat*.060*sin(uTime*2.1))*n.xy;
      n.yz=rot2D(vBeat*.042)*n.yz;
    }
    placeLight(p,n);
    vLight=dot(normalMatrix*n,vec3(-.61,.69,.39));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`,Ry=`
  ${pr.fragment}
  uniform float uGiftMorph,uHeartMorph,uRibbonUntie,uGiftHover;
  uniform sampler2D uWeave;
  varying vec3 vFace,vTint,vLocal;
  varying float vPart,vLight,vBeat;
  ${Ut.palette}
  ${Ut.bayer}
  void main(){
    float d=bayer4(floor(gl_FragCoord.xy*.5));
    float cover=smoothstep(.67,.96,uGiftMorph)*(1.-smoothstep(.01,.38,uHeartMorph));
    if(vPart>1.5)cover*=1.-smoothstep(.02,.40,uRibbonUntie);
    if(cover<d+.5)discard;
    vec3 c=vTint;
    float x=vFace.x>.5?vLocal.z:vLocal.x;
    float y=vLocal.y;
    if(vFace.y<.5 && vPart<.5 && abs(x)<2.25 && y>.9 && y<3.92){
      float k=texture2D(uWeave,vec2(x/4.5+.5,(y-.72)/3.45)).r;
      c=mix(c,vec3(.87,.28,.46),.50*polarBands((y-.72)/3.45,7.,d,.85));
      c=mix(c,mix(ROSE,GOLD,k),.83*k);
    }
    if(vFace.y<.5 && abs(vPart-1.)<.1 && y>4.07 && y<4.55){
      vec2 p=abs(floor(vec2(fract((x+.24)/.48)*7.,(y-4.07)*14.))-3.);
      if(p.x+p.y==2.)c=mix(c,GOLD,.85);
    }
    if(vPart>2.5 && vFace.y>.5 && abs(y-4.726)<.002){
      float across=min(abs(vLocal.x),abs(vLocal.z));
      c=mix(vec3(.86,.49,.185),vec3(.99,.782,.435),1.-smoothstep(.19,.30,across));
      c+=vec3(.07,.078,.068)*(1.-smoothstep(.018,.041,abs(across-.21)));
    }
    float light=.62+.15*step(-.41,vLight)+.18*step(.07,vLight)+.13*step(.54,vLight);
    float seam=smoothstep(3.55,4.10,y)*(1.-smoothstep(4.1,4.38,y));
    c*=light*(1.+uGiftHover*.11);
    c+=vec3(.34,.149,.069)*vBeat*seam;
    c=frostLight(c,.83);
    // Limit the sheen of the facing foil, without flattening the paper.
    float top=smoothstep(4.56,4.68,y);
    float luma=dot(c,vec3(.2126,.7152,.0722));
    c*=mix(1.,min(1.,.735/max(.001,luma)),top);
    gl_FragColor=vec4(c,1.);
  }
`,Dy=`
  uniform float uTime;
  uniform float uGrowTime;     // 0..1 across calm upward tree illumination
  uniform float uGiftMorph;    // 0 -> 1 Tree weaves into Giant Couture Christmas Gift Box
  uniform float uHeartMorph;   // 0 -> 1 Untied Gift Box releases leaping 3D Pulsating Aurora Heart
  uniform float uRibbonUntie;  // 0 -> 1 Champagne-gold ribbons & bow loosen and uncoil outward!
  uniform float uGiftHover;    // 0 -> 1 gentle warm shimmer when hovering the Giant Gift Box
  uniform float uMorphDir;     // 1.0 forward, -1.0 returning to Tree
  uniform float uBass;
  uniform float uMid;
  uniform float uTreble;
  uniform float uBeatPulse;
  uniform float uPixelRatio;

  attribute vec3 aTreePos;
  attribute vec3 aGiftPos;
  attribute vec3 aHeartPos;
  attribute vec3 aHeartNormal;
  attribute vec3 aTreeColor;
  attribute vec3 aGiftColor;
  attribute vec3 aHeartColor;
  attribute float aSize;
  attribute float aPhase;
  attribute float aTierNorm;      // 0 bottom -> 1 crown
  attribute float aBranchOut;     // 0 trunk -> 1 outer branch tip
  attribute float aGiftPart;      // 0 wall, 1 lid, 2 foot sash, 3 upper ribbon and bow
  attribute float aKind;          // 0 spruce needle, 1 champagne garland, 2 aurora wisp, 3 inner ember

  varying vec3 vColor;
  varying float vAlpha;
  varying float vSpan;
  uniform vec2 uGrid;
  ${Ut.grid}
  ${bf}

  void main() {
    float isGarland = step(0.5, aKind) * step(aKind, 1.5);
    float isWisp    = step(1.5, aKind) * step(aKind, 2.5);
    float isLid     = step(0.5, aGiftPart) * step(aGiftPart, 1.5);
    float isRibbon  = step(1.5, aGiftPart);

    // Shared exact lub-dub heartbeat clock (drives BOTH the trapped heart thumping inside the gift box AND the freed beating heart!)
    float beatWave=heartbeatAt(uTime);

    // =========================================================================
    // 1. SERENE IN-PLACE RISING LIGHT ILLUMINATION (Tree Mode)
    // =========================================================================
    float riseFront = smoothstep(0.02, 0.68, uGrowTime);
    float tierLight = smoothstep(aTierNorm * 0.76, aTierNorm * 0.76 + 0.24, riseFront);
    float calmEase = tierLight * tierLight * (3.0 - 2.0 * tierLight);

    vec3 grownTreePos = aTreePos;
    grownTreePos.xz *= mix(0.88, 1.0, calmEase);
    grownTreePos.y -= (1.0 - calmEase) * 0.18;

    float growthAlpha = calmEase;
    float bloomFlash = sin(calmEase * 3.14159265) * 0.35;

    if (isGarland > 0.5) {
      float cascadeFront = smoothstep(0.62, 0.96, uGrowTime);
      float invTier = 1.0 - aTierNorm;
      float gLocal = smoothstep(invTier * 0.74, invTier * 0.74 + 0.26, cascadeFront);
      growthAlpha = gLocal;
      bloomFlash = sin(gLocal * 3.14159265) * 0.45;
    }

    float treeBreath = 1.0 + uBass * 0.032 + 0.008 * sin(uTime * 1.5 + aTreePos.y * 0.6);
    grownTreePos.xz *= treeBreath;
    if (isWisp > 0.5) {
      float flowAngle = uTime * 0.20 + aPhase * 0.25;
      grownTreePos.xz = rot2D(flowAngle) * grownTreePos.xz;
      grownTreePos.y += sin(uTime * 1.3 + aPhase) * 0.12;
    } else {
      grownTreePos.x += sin(uTime * 0.75 + aPhase) * 0.016;
      grownTreePos.z += cos(uTime * 0.72 + aPhase) * 0.016;
    }

    // =========================================================================
    // 2. MONUMENTAL 3D GIANT GIFT BOX — WITH LIVING HEARTBEAT THUMPING THE LID FROM INSIDE!
    // =========================================================================
    float thump=lidBeat(beatWave);
    vec3 animatedGiftPos=wrapPosition(aGiftPos,aGiftPart,thump,aPhase);
    float ru=smoothstep(0.,1.,uRibbonUntie);
    float ribbonFade=1.-isRibbon*smoothstep(.55,1.,ru)*.45-isLid*smoothstep(.60,1.,ru)*.30;

    // =========================================================================
    // 3. SCULPTED 3D PULSATING AURORA HEART (Leaps buoyantly out of the untied gift box!)
    // =========================================================================
    vec3 heartCenter = vec3(0.0, 5.20, 0.0);
    vec3 heartOffset = aHeartPos - heartCenter;
    float heartbeat = 1.0 + beatWave * 0.072 + uBass * 0.062 + uBeatPulse * 0.038;
    vec3 animatedHeartPos = heartCenter + heartOffset * heartbeat;
    animatedHeartPos.y += sin(uTime * 1.0) * 0.08;

    // =========================================================================
    // 4. Per-particle delays for the three morph stages.
    // =========================================================================
    // Distinct part-based timing: ribbons lead first into golden satin streams, walls weave cleanly, lid crowns!
    float giftPartDelay = (isRibbon > 0.5) ? 0.0 : ((isLid > 0.5) ? 0.14 : (aTierNorm * 0.20));
    float giftWaveDelay = (uMorphDir > 0.0) ? (giftPartDelay + fract(aPhase * 0.37) * 0.05) : ((1.0 - aTierNorm) * 0.20);
    float localGift = clamp(uGiftMorph * 1.28 - giftWaveDelay, 0.0, 1.0);
    float gEase = localGift * localGift * (3.0 - 2.0 * localGift);

    // Heart leap timing: inner box core leaps upward first, then ribbons/walls swirl smoothly to complete the heart!
    float heartDelay = (uMorphDir > 0.0)
      ? ((isRibbon > 0.5 ? 0.16 : aTierNorm * 0.18) + fract(aPhase * 0.41) * 0.06)
      : ((1.0 - aTierNorm) * 0.22 + fract(aPhase * 0.41) * 0.06);
    float localHeart = clamp(uHeartMorph * 1.28 - heartDelay, 0.0, 1.0);
    float hEase = localHeart * localHeart * (3.0 - 2.0 * localHeart);

    vec3 basePos = mix(grownTreePos, animatedGiftPos, gEase);
    vec3 pos = mix(basePos, animatedHeartPos, hEase);

    // 4a. Silky layered ribbon-weave swirl during Tree -> Gift Box (with slight vertical grace)
    float midGift = sin(gEase * 3.14159265);
    if (midGift > 0.002 && uHeartMorph < 0.01) {
      vec3 pivot = vec3(0.0, 4.2, 0.0);
      vec3 rel = pos - pivot;
      float swirlDir = (isRibbon > 0.5) ? -1.15 : 0.72;
      rel.xz = rot2D(midGift * swirlDir * uMorphDir) * rel.xz;
      rel.y += midGift * (isRibbon > 0.5 ? 0.55 : 0.18);
      pos = pivot + rel;
    }

    // 4b. Preserve the original leap height and reversal.
    float midHeart = sin(hEase * 3.14159265);
    if (midHeart > 0.002) {
      vec3 pivot = vec3(0.0, 4.6, 0.0);
      vec3 rel = pos - pivot;
      if (uMorphDir > 0.0) {
        // Joyful buoyant upward spring leap out of the opened gift box!
        rel.y += midHeart * 1.65;
        rel.xz = rot2D(midHeart * 0.65) * rel.xz;
        // Subtle joyful pulse expansion at apex of the leap
        rel *= (1.0 + midHeart * 0.08);
      } else {
        // Serene laminar swirl returning to the Christmas Tree
        rel.xz = rot2D(-midHeart * 0.80) * rel.xz;
      }
      pos = pivot + rel;
    }

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    // One cell is two scene samples on both axes, even on a Retina display.
    float midAny=max(midGift,midHeart);
    float wrap=gEase*(1.-hEase);
    float dist=max(1.5,-mvPos.z);
    float twinkleSpeed=mix(2.,4.,isGarland)+fract(aPhase)*2.2;
    float twinkle=.5+.5*sin(uTime*twinkleSpeed+aPhase*6.283);
    float flash=step(.94,twinkle)*step(.67,fract(aPhase*5.91));
    float jewel=isGarland*step(1.54,aSize);
    float star=max(jewel*step(.77,twinkle),flash);
    float nearBoost=clamp(uPixelRatio*15./dist,.62,2.1);
    float span=1.+step(1.43,aSize*nearBoost)*step(.58,twinkle);
    span=mix(span,3.+2.*step(1.7,nearBoost),star);
    if(wrap>.5)span=1.+2.*flash;
    if(midAny>.3)span=1.+2.*flash;
    vSpan=span;
    gl_Position=alignPolarPoint(gl_Position,uGrid,span);
    gl_PointSize=span*2.;

    vec3 vn=normalMatrix*aHeartNormal;
    vec3 eye=-mvPos.xyz;
    float facing=abs(dot(vn,eye))*inversesqrt(max(dot(vn,vn)*dot(eye,eye),.00001));
    float rim=1.-clamp(facing,0.,1.);
    float fade=.42+.58*twinkle;
    float outer=.38+.62*aBranchOut;
    float tiers=1.-.56*smoothstep(.54,1.,aTierNorm);
    float needle=(.17+.27*aBranchOut)*outer*tiers;
    float treeAlpha=aKind<.5?needle:(aKind<1.5?(.33+.23*jewel)*tiers:(aKind<2.5?.092:.04));
    treeAlpha+=flash*.26;
    treeAlpha*=mix(1.,.87,smoothstep(.39,1.,aTierNorm));
    treeAlpha*=mix(1.,.95,smoothstep(.73,1.,aTierNorm))*(1.-.54*step(1.5,span)*isGarland);
    treeAlpha*=1.-.42*step(1.5,span)*(1.-isGarland);
    treeAlpha*=1.+.34*isGarland;
    vec3 treeCol=aTreeColor*(1.04+uMid*.24+bloomFlash*.38);
    treeCol=mix(treeCol,vec3(1.,.90,.62),.35*jewel);
    treeCol*=mix(vec3(.78,1.,.93),vec3(1.,.75,.90),aTierNorm);
    treeCol*=1.+uTreble*.26*isGarland;
    float seam=smoothstep(3.30,4.2,aGiftPos.y)*(1.-smoothstep(4.2,4.9,aGiftPos.y));
    float loose=smoothstep(0.,.40,uRibbonUntie);
    vec3 giftCol=mix(aGiftColor,vec3(1.,.89,.70),flash*.84+thump*seam*.13);
    giftCol*=1.+uMid*.20+uGiftHover*.22;
    float giftAlpha=(.105+flash*.62+thump*seam*.21)*ribbonFade;
    giftAlpha+=isRibbon*loose*.12;
    // Leave the embroidery and side glints intact. Foil seen edge-on
    // packs many additive flecks into one pixel, so attenuate this layer.
    float crown=smoothstep(4.53,4.67,aGiftPos.y);
    float flatFoil=1.-smoothstep(4.75,4.92,aGiftPos.y);
    giftAlpha*=1.-crown*(.58+.235*flatFoil);
    giftAlpha*=1.-.26*smoothstep(3.68,4.02,aGiftPos.y)*(1.-crown);
    giftAlpha*=1.-.35*loose*isRibbon;
    giftCol*=mix(vec3(1.),vec3(1.,.94,.75),crown);
    vec3 heartCol=aHeartColor*vec3(1.,.79,.94)*(1.+uMid*.18+beatWave*.20);
    heartCol=mix(heartCol,vec3(.97,.83,.97),rim*.22);
    float heartAlpha=.13+.13*rim+.34*flash;
    float alpha=mix(mix(treeAlpha,giftAlpha,gEase),heartAlpha,hEase);
    vColor=mix(mix(treeCol,giftCol,gEase),heartCol,hEase);
    float density=clamp(uGrid.y/360.,.54,1.32);
    vAlpha=clamp(growthAlpha*alpha*fade*(1.-.33*midAny)*density,0.,1.);
  }
`,Ly=`
  varying vec3 vColor;
  varying float vAlpha,vSpan;
  void main(){
    vec2 arm=abs(floor(gl_PointCoord*vSpan)-floor(vSpan*.5));
    float intensity=1.;
    if(vSpan>=3.){
      if(min(arm.x,arm.y)>.5)discard;
      intensity=max(.21,1.-.51*max(arm.x,arm.y));
    }
    gl_FragColor=vec4(vColor,vAlpha*intensity);
  }
`,Sf=`
  varying vec2 vUv;
  void main(){
    vUv=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`,Iy=`
  varying vec2 vUv;
  uniform float uTime,uHeartAlpha,uBass;
  ${Ut.palette}
  ${Ut.bayer}
  void main(){
    vec2 delta=1.-mod(gl_FragCoord.xy,2.);
    vec2 p=2.*(vUv+dFdx(vUv)*delta.x+dFdy(vUv)*delta.y)-1.;
    float r=length(p);
    
    // Use the unsnapped gradient for a one-cell arc at oblique camera angles.
    vec2 dir=p/max(r,.0001);
    float cell=max(.001,4.*length(vec2(dot(dir,dFdx(vUv)),dot(dir,dFdy(vUv)))));
    if(r>1.)discard;
    float phase=fract(uTime*.82);
    float a=fract(phase-.12), b=fract(phase-.28);
    float ang=r>.0001?atan(p.y,p.x):0.;
    float wave=.012*sin(ang*3.+uTime*1.3)+.008*cos(ang*5.-uTime);
    float r0=.04+pow(max(a,.0001),.78)*.52+wave*a;
    float r1=.54+a*.41+wave*1.2;
    float r2=.03+pow(max(b,.0001),.80)*.42-wave*.7*b;
    float first=step(abs(r-r0),cell*.56)*smoothstep(0.,.08,a)*(1.-smoothstep(.55,1.,a));
    float last=step(abs(r-r1),cell*.49)*(1.-smoothstep(.05,.98,a));
    float echo=step(abs(r-r2),cell*.46)*smoothstep(0.,.08,b)*(1.-smoothstep(.45,.95,b));
    float d=bayer4(floor(gl_FragCoord.xy*.5));
    float light=polarBands(.63+.37*sin(ang*2.-uTime*.9+r*5.),6.,d,.88);
    float dots=step(.70,fract(ang*12.732395+uTime*.38));
    float reflection=polarBands(1.-smoothstep(.0,.36,r),8.,d,.9)*(.072+.06*uBass);
    float alpha=(first*.67+echo*.37)*light+last*(.14+.24*dots)+reflection;
    vec3 color=mix(ROSE,LILAC,smoothstep(.12,.57,r));
    color=mix(color,JADE,smoothstep(.54,.92,r));
    color=mix(color,GOLD,.34*dots*first);
    gl_FragColor=vec4(color,min(.79,alpha)*uHeartAlpha*(1.-smoothstep(.77,1.,r)));
  }
`;function Oy(){const s=new ji;for(let t=-8;t<=10;t++){const e=Math.abs(t),i=e===0?15:e===1?7:e===2?5:e<=4?3:1,n=e<2?"#fff8c7":e<5?"#ffda76":"#f6a84f";s.box(0,t*.052,0,i*.052,.052,.054,n),i>1&&s.box(0,t*.052,0,.051,.052,i*.052,n)}for(const t of[-1,1])for(const e of[-1,1])for(let i=2;i<=4;i++)s.box(i*t*.05,i*e*.05,0,.055,.055,.055,"#ffe7a7"),s.box(0,i*e*.05,i*t*.05,.055,.055,.055,"#ffe7a7");return s.geometry()}const Uy=`
  attribute vec3 aTint;
  varying vec3 vColor;
  void main(){
    float light=dot(normalMatrix*normal,vec3(-.52,.6,.60));
    vColor=aTint*(.78+step(.04,light)*.18+step(.54,light)*.21);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`,Fy=`
  varying vec3 vColor;
  uniform float uTime,uOpacity,uHover;
  void main(){
    gl_FragColor=vec4(vColor*(1.+.08*sin(uTime*2.8)+uHover*.22),uOpacity);
  }
`,Ny=Sf,By=`
  varying vec2 vUv;
  uniform float uTime,uOpacity,uTreble,uHover;
  void main(){
    vec2 delta=1.-mod(gl_FragCoord.xy,2.);
    vec2 p=abs(floor(((vUv+dFdx(vUv)*delta.x+dFdy(vUv)*delta.y)-.5)*vec2(66.,37.)+.5));
    float arm=max(p.x,p.y),axis=min(p.x,p.y);
    float s=1.+uHover*.25+.08*sin(uTime*3.2);
    float strength=axis<.5?max(0.,1.-arm/(18.*s)):0.;
    if(axis==5. && arm==5.)strength=.70;
    if(axis==0. && (arm==13.||arm==16.))strength=.46;
    if(strength<=.01)discard;
    gl_FragColor=vec4(mix(vec3(1.,.85,.54),vec3(.56,.95,1.),step(10.,arm)),strength*uOpacity*(.64+uTreble*.16));
  }
`,zy=`
  attribute float aTrailFrac,aSize;
  uniform float uPixelRatio;
  uniform vec2 uGrid;
  varying float vFrac,vSpan;
  ${Ut.grid}
  void main(){
    vFrac=aTrailFrac;
    vec4 mv=modelViewMatrix*vec4(position,1.);
    vSpan=aTrailFrac>.97?5.:1.+step(2.,aSize*uPixelRatio*15./max(1.,-mv.z));
    gl_Position=alignPolarPoint(projectionMatrix*mv,uGrid,vSpan);
    gl_PointSize=2.*vSpan;
  }
`,ky=`
  uniform vec3 uHeadColor,uTailColor;
  uniform float uOpacity;
  varying float vFrac,vSpan;
  void main(){
    vec2 a=abs(floor(gl_PointCoord*vSpan)-floor(vSpan*.5));
    if(vSpan>2. && min(a.x,a.y)>.5)discard;
    gl_FragColor=vec4(mix(uTailColor,uHeadColor,vFrac),vFrac*uOpacity*.41);
  }
`;function Gy(s,t){const e=Math.random(),i=Math.random(),n=2*Math.PI*e,r=Math.acos(2*i-1),o=Math.sin(r)*Math.cos(n),a=Math.cos(r),l=Math.sin(r)*Math.sin(n);let c=0,h=1.65;for(let M=0;M<9;M++){const b=.5*(c+h),C=o*b,L=a*b,D=l*b,U=C*C+2.25*D*D+L*L-1,N=L*L*L;U*U*U-C*C*N-.1125*D*D*N<0?c=b:h=b}const u=.5*(c+h),d=o*u,m=a*u,v=l*u,g=d*d+2.25*v*v+m*m-1,f=g*g,p=m*m,y=p*m,x=6*f*d-2*d*y,_=6*f*m-3*d*d*p-.3375*v*v*p,S=13.5*f*v-.225*v*y;t.set(x,_,S),t.lengthSq()<1e-6?t.set(o,a,l):t.normalize();const E=Math.random()<.82?1:0,w=E>.5?.975+Math.random()*.045:.48+Math.random()*.48,P=3.3;return s.set(d*w*P,m*w*P+5.15,v*w*P),E}class Hy{group=new ae;northStarHitTarget;giftBoxHitTarget;heartHitTarget;seedHitTarget;grid=new mt(1,1);parcel;particleMaterial;floorRippleMesh;floorRippleMat;starGroup=new ae;starSculptureMat;starFlareMaterial;starSculptureMesh;seedGroup=new ae;growthComets=[];constructor(t){const e=Ey(),i=Ay(e),n=38e3,r=new Float32Array(n*3),o=new Float32Array(n*3),a=new Float32Array(n*3),l=new Float32Array(n*3),c=new Float32Array(n*3),h=new Float32Array(n*3),u=new Float32Array(n*3),d=new Float32Array(n*3),m=new Float32Array(n),v=new Float32Array(n),g=new Float32Array(n),f=new Float32Array(n),p=new Float32Array(n),y=new Float32Array(n),x=new ft("#136f7e"),_=new ft("#5eead4"),S=new ft("#66b5ff"),E=new ft("#c084fc"),w=new ft("#f472b6"),P=new ft("#fde2f3"),M=new ft("#ffe9b5"),b=new ft("#fac475"),C=new ft("#c84498");for(const rt of[x,_,S,E,w,P,M,b,C])rt.lerp(rt.clone().convertLinearToSRGB(),.38);const L=new ft,D=new I,U=new ft,N=new I,B=new I,G=9.05,F=3.45,Z=12,J=[];for(let rt=0;rt<Z;rt++){const lt=rt/(Z-1),xt=.65+lt*(G-.55),Vt=Math.max(5,Math.round(17-lt*11)),Yt=F*Math.pow(1-lt*.91,.94);for(let It=0;It<Vt;It++){const O=It/Vt*Math.PI*2+rt*.78+(Math.random()-.5)*.24,ve=Yt*(.86+Math.random()*.28),zt=(.34+Math.random()*.18)*(1-lt*.55);J.push({tierY:xt,tierNorm:lt,angle:O,length:ve,droop:zt})}}for(let rt=0;rt<n;rt++){const lt=rt*3,xt=Math.random();let Vt=0,Yt=.5,It=0,O=0,ve=0,zt=0;if(xt<.65){zt=0;const $t=Math.floor(Math.pow(Math.random(),.85)*J.length),at=J[Math.min(J.length-1,$t)],R=Math.pow(Math.random(),.72);Yt=R;const T=at.length*R,V=-at.droop*(R*R)+.14*Math.pow(R,4),$=(.44*(1-R*.49)+.06)*(1-at.tierNorm*.45),Q=at.angle+Math.PI*.5,j=(Math.random()-.5)*2*$,Et=(Math.random()-.42)*.28*(1-R*.5);It=Math.cos(at.angle)*T+Math.cos(Q)*j,ve=Math.sin(at.angle)*T+Math.sin(Q)*j;const ct=Math.max(0,j/$+.35),Kt=(.5+.23*pt.smoothstep(R,.35,.97))*Math.min(1,ct)*(.78+.22*at.tierNorm);O=at.tierY+V+Et-Kt+.2*(1-R),Vt=pt.clamp((O-.4)/G,0,1),m[rt]=.65+Math.random()*.95;const nt=pt.clamp(Vt+(Math.random()-.5)*.15,0,1);nt<.36?L.copy(_).lerp(S,nt/.36):nt<.7?L.copy(S).lerp(E,(nt-.36)/.34):L.copy(E).lerp(w,(nt-.7)/.3),L.lerp(x,(1-R)*.34),R>.84&&Math.random()<.22&&L.lerp(P,.38)}else if(xt<.8){zt=1;const $t=Math.floor(Math.random()*2),at=Math.pow(Math.random(),.78),T=at*Math.PI*2*5.5+$t*Math.PI,V=F*Math.pow(1-at*.94,.92)+.08,Q=-.22*(1-Math.abs(Math.sin(T*3.5)))*(1-at*.65),j=(Math.random()-.5)*.09;It=Math.cos(T)*(V+j),ve=Math.sin(T)*(V+j),O=.62+at*(G-.55)+Q+(Math.random()-.5)*.06,Vt=pt.clamp((O-.4)/G,0,1),Yt=1;const Et=Math.random()<.22;m[rt]=Et?1.55+Math.random()*.95:.55+Math.random()*.65,L.copy(Et?M:b)}else if(xt<.91){zt=2;const $t=Math.random()<.5?0:Math.PI,at=Math.random(),R=at*Math.PI*2*3.2+$t+(Math.random()-.5)*.38,T=F*Math.pow(1-at*.9,.92)+.32+Math.random()*.48;It=Math.cos(R)*T,ve=Math.sin(R)*T,O=.45+at*(G+.15)+(Math.random()-.5)*.25,Vt=pt.clamp(at,0,1),Yt=.95,m[rt]=.48+Math.random()*.95,at<.45?L.copy(_).lerp(E,at/.45):L.copy(E).lerp(w,(at-.45)/.55)}else{zt=3;const $t=Math.random(),R=F*(1-$t)*.38*Math.sqrt(Math.random()),T=Math.random()*Math.PI*2;It=Math.cos(T)*R,ve=Math.sin(T)*R,O=.3+$t*(G-.4),Vt=$t,Yt=.25,m[rt]=.7+Math.random()*.9,L.copy(x).lerp(b,Math.random()*.35)}r[lt]=It,r[lt+1]=O,r[lt+2]=ve,o[lt]=It,o[lt+1]=O,o[lt+2]=ve,h[lt]=L.r,h[lt+1]=L.g,h[lt+2]=L.b;const jt=i(D,U);a[lt]=D.x,a[lt+1]=D.y,a[lt+2]=D.z,u[lt]=U.r,u[lt+1]=U.g,u[lt+2]=U.b,p[rt]=jt,Gy(N,B),l[lt]=N.x,l[lt+1]=N.y,l[lt+2]=N.z,c[lt]=B.x,c[lt+1]=B.y,c[lt+2]=B.z;const At=pt.clamp((N.y-1.8)/6.8,0,1);zt===1&&m[rt]>1.45?L.copy(M):Math.random()<.15?L.copy(_).lerp(E,.3):At<.38?L.copy(C).lerp(w,At/.38):At<.72?L.copy(w).lerp(E,(At-.38)/.34):L.copy(E).lerp(w,(At-.72)/.28),d[lt]=L.r,d[lt+1]=L.g,d[lt+2]=L.b,v[rt]=Math.random()*6.283,g[rt]=Vt,f[rt]=Yt,y[rt]=zt}const et=new ne;et.setAttribute("position",new Ct(r,3)),et.setAttribute("aTreePos",new Ct(o,3)),et.setAttribute("aGiftPos",new Ct(a,3)),et.setAttribute("aHeartPos",new Ct(l,3)),et.setAttribute("aHeartNormal",new Ct(c,3)),et.setAttribute("aTreeColor",new Ct(h,3)),et.setAttribute("aGiftColor",new Ct(u,3)),et.setAttribute("aHeartColor",new Ct(d,3)),et.setAttribute("aSize",new Ct(m,1)),et.setAttribute("aPhase",new Ct(v,1)),et.setAttribute("aTierNorm",new Ct(g,1)),et.setAttribute("aBranchOut",new Ct(f,1)),et.setAttribute("aGiftPart",new Ct(p,1)),et.setAttribute("aKind",new Ct(y,1)),this.particleMaterial=new Dt({name:"AuroraNeedles",vertexShader:Dy,fragmentShader:Ly,transparent:!0,depthWrite:!1,blending:pe,uniforms:{uTime:{value:0},uGrowTime:{value:0},uGiftMorph:{value:0},uHeartMorph:{value:0},uRibbonUntie:{value:0},uGiftHover:{value:0},uMorphDir:{value:1},uBass:{value:0},uMid:{value:0},uTreble:{value:0},uBeatPulse:{value:0},uPixelRatio:{value:t},uGrid:{value:this.grid}}});const vt=new Ai(et,this.particleMaterial);vt.frustumCulled=!1,vt.onBeforeRender=rt=>mi(rt,this.grid),this.group.add(vt);const Lt=this.particleMaterial.uniforms,q=new Dt({name:"Keepsake",vertexShader:Py,fragmentShader:Ry,depthWrite:!0,depthTest:!0,uniforms:{uWeave:{value:Cy()},uTime:Lt.uTime,uGiftMorph:Lt.uGiftMorph,uHeartMorph:Lt.uHeartMorph,uRibbonUntie:Lt.uRibbonUntie,uGiftHover:Lt.uGiftHover}});this.parcel=new bt(e,q),this.parcel.visible=!1,this.group.add(this.parcel);const tt=new je(26,26);tt.rotateX(-Math.PI/2),this.floorRippleMat=new Dt({name:"HeartTide",vertexShader:Sf,fragmentShader:Iy,transparent:!0,depthTest:!1,depthWrite:!1,side:Ne,blending:pe,uniforms:{uTime:{value:0},uHeartAlpha:{value:0},uBass:{value:0}}}),this.floorRippleMesh=new bt(tt,this.floorRippleMat),this.floorRippleMesh.position.set(0,.16,0),this.floorRippleMesh.renderOrder=2,this.floorRippleMesh.visible=!1,this.group.add(this.floorRippleMesh),this.giftBoxHitTarget=new bt(new Xn(5.2,5.4,5.2),new Yi({visible:!1})),this.giftBoxHitTarget.position.set(0,3.1,0),this.group.add(this.giftBoxHitTarget),this.heartHitTarget=new bt(new zn(3.4,14,14),new Yi({visible:!1})),this.heartHitTarget.position.set(0,5.15,0),this.group.add(this.heartHitTarget),this.createGrowthComet(t,0,"#fff7de","#5eead4"),this.starGroup.position.set(0,9.55,0);const ht=Oy();this.starSculptureMat=new Dt({name:"Polaris",vertexShader:Uy,fragmentShader:Fy,transparent:!0,depthWrite:!0,uniforms:{uTime:{value:0},uOpacity:{value:0},uHover:{value:0}}}),this.starSculptureMesh=new bt(ht,this.starSculptureMat),this.starGroup.add(this.starSculptureMesh),this.starFlareMaterial=new Dt({name:"PolarisLight",vertexShader:Ny,fragmentShader:By,transparent:!0,depthWrite:!1,blending:pe,uniforms:{uTime:{value:0},uOpacity:{value:0},uTreble:{value:0},uHover:{value:0}}});const it=new bt(new je(3.2,1.8),this.starFlareMaterial);it.name="starFlare",this.starGroup.add(it),this.northStarHitTarget=new bt(new zn(.85,16,16),new Yi({visible:!1})),this.starGroup.add(this.northStarHitTarget),this.group.add(this.starGroup),this.seedHitTarget=new bt(new zn(.1,8,8),new Yi({visible:!1})),this.seedGroup.visible=!1,this.seedGroup.add(this.seedHitTarget),this.group.add(this.seedGroup)}createGrowthComet(t,e,i,n){const o=new Float32Array(270),a=new Float32Array(90),l=new Float32Array(90);for(let d=0;d<90;d++){const m=d/89;a[d]=m,l[d]=.65+m*m*2.8}const c=new ne;c.setAttribute("position",new Ct(o,3)),c.setAttribute("aTrailFrac",new Ct(a,1)),c.setAttribute("aSize",new Ct(l,1));const h=new Dt({name:"Comet",vertexShader:zy,fragmentShader:ky,transparent:!0,depthWrite:!1,blending:pe,uniforms:{uPixelRatio:{value:t},uGrid:{value:this.grid},uHeadColor:{value:new ft(i)},uTailColor:{value:new ft(n)},uOpacity:{value:0}}}),u=new Ai(c,h);u.frustumCulled=!1,u.onBeforeRender=d=>mi(d,this.grid),this.group.add(u),this.growthComets.push({points:u,material:h,angleOffset:e})}setMorphDirection(t){this.particleMaterial.uniforms.uMorphDir.value=t}setPixelRatio(t){this.particleMaterial.uniforms.uPixelRatio.value=t,this.growthComets.forEach(e=>{e.material.uniforms.uPixelRatio.value=t})}update(t,e,i,n,r,o,a,l,c,h){const u=this.particleMaterial.uniforms;u.uTime.value=t,u.uGrowTime.value=r,u.uGiftMorph.value=o,u.uHeartMorph.value=a,u.uRibbonUntie.value=l,this.parcel.visible=r>.01&&o>.67&&a<.38;const d=u.uGiftHover.value;u.uGiftHover.value=d+((h?1:0)-d)*.12,u.uBass.value=n.bass,u.uMid.value=n.mid,u.uTreble.value=n.treble,u.uBeatPulse.value=n.beatPulse;const m=a>.5?.11:o>.5?.085:.064;this.group.rotation.y+=e*m;const v=pt.smoothstep(a,.35,.92);this.floorRippleMesh.visible=v>.004,this.floorRippleMesh.visible&&(this.floorRippleMat.uniforms.uTime.value=t,this.floorRippleMat.uniforms.uHeartAlpha.value=v,this.floorRippleMat.uniforms.uBass.value=n.bass);const g=pt.smoothstep(r,.02,.66),f=pt.smoothstep(r,.01,.08),p=1-pt.smoothstep(r,.6,.72),y=f*p*.85;for(const w of this.growthComets){if(w.material.uniforms.uOpacity.value=y,w.points.visible=y>.005,!w.points.visible)continue;const P=w.points.geometry.getAttribute("position"),M=.24,b=P.count;for(let C=0;C<b;C++){const L=C/(b-1),D=Math.max(0,g-(1-L)*M),U=.45+D*9.1,N=3.65*Math.pow(1-D*.96,.9)*(.25+.75*Math.min(1,D*5)),B=D*Math.PI*2*3.8+w.angleOffset,G=(1-L)*.14;P.setXYZ(C,Math.cos(B)*N+Math.sin(C*1.7+t*10)*G,U+Math.cos(C*1.3)*G*.5,Math.sin(B)*N+Math.cos(C*1.9+t*10)*G)}P.needsUpdate=!0}const x=Math.max(o,a),_=pt.smoothstep(r,.61,.7),S=1-pt.smoothstep(x,0,.38),E=_*S;if(this.starGroup.visible=E>.01,this.starGroup.visible){this.starSculptureMesh.rotation.y=t*.65;const w=this.starSculptureMat.uniforms.uHover.value,P=w+((c?1:0)-w)*.12;this.starSculptureMat.uniforms.uHover.value=P,this.starSculptureMat.uniforms.uTime.value=t,this.starSculptureMat.uniforms.uOpacity.value=E;const b=(.65+.35*pt.smoothstep(r,.61,.74))*(1+P*.22)*(.98+.03*Math.sin(t*2.5));this.starGroup.scale.setScalar(b),this.starFlareMaterial.uniforms.uTime.value=t,this.starFlareMaterial.uniforms.uOpacity.value=E*.82,this.starFlareMaterial.uniforms.uTreble.value=n.treble,this.starFlareMaterial.uniforms.uHover.value=P;const C=this.starGroup.getObjectByName("starFlare");C&&C.lookAt(i.position)}}}function Iu(s){const t=[],e=[[0,-1.06],[.69,-.65],[1,-.12],[.91,.47],[.44,.9],[0,1.04]],i=(r,o)=>{const[a,l]=e[r],c=(o+.5)*Math.PI*.25;return[s*a*Math.cos(c),s*l,s*a*Math.sin(c)]};for(let r=0;r<e.length-1;r++)for(let o=0;o<8;o++){const a=i(r,o),l=i(r+1,o),c=i(r+1,o+1),h=i(r,o+1);r!==e.length-2&&t.push(...a,...l,...c),r!==0&&t.push(...a,...c,...h)}const n=new ne;return n.setAttribute("position",new kt(t,3)),n.computeVertexNormals(),n}function Vy(){const s=new ji,t="#eab368",e="#fff1b6",i="#9b5740";for(const[n,r,o,a]of[[.217,.222,.03,i],[.238,.204,.026,t],[.259,.153,.018,e],[.279,.089,.03,t],[-.231,.135,.025,i],[-.251,.095,.022,t],[-.275,.035,.032,e],[-.312,.065,.05,"#a3ffff"],[-.347,.032,.025,"#54bfeb"]])s.box(0,n,0,r,o,r,a);for(const n of[-1,1])s.box(.034*n,.318,0,.014,.052,.015,t);s.box(0,.347,0,.08,.012,.017,e),s.box(0,.405,0,.009,.105,.01,t);for(let n=0;n<8;n++){const r=n*Math.PI/4;if(s.frame.makeRotationY(r),s.box(0,.132,.192,.16,.016,.014,e),s.box(0,-.155,.155,.129,.017,.016,t),s.box(0,.12,.201,.03,.035,.018,t),n%2===0)for(const[o,a,l]of[[.186,.146,.05],[.154,.185,.035],[.087,.21,.074],[.008,.227,.09],[-.067,.21,.066],[-.117,.19,.047],[-.17,.145,.033],[-.2,.105,.038]])s.box(0,o,a,.016,l,.019,t)}return s.geometry()}function Wy(){const s=new ji;for(let t=-5;t<=5;t++){const e=Math.abs(t),i=(e===0?9:e===1?5:e===2?3:1)*.025,n=e<2?"#fffbdc":e<4?"#a8fff7":"#5eead4";s.box(0,t*.026,0,i,.026,.026,n),i>.03&&s.box(0,t*.026,0,.025,.026,i,n)}return s.geometry()}const wf=`
  varying vec3 vNormal,vLocal;
  void main(){
    vLocal=position;
    vNormal=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`;function rl(s,t){s.name="Lantern-"+t,s.flatShading=!0,s.customProgramCacheKey=()=>s.name,s.onBeforeCompile=e=>{e.vertexShader=t==="glass"?wf:`
      attribute vec3 aTint;
      varying vec3 vBase;
      void main(){
        float incidence=dot(normalMatrix*normal,vec3(-.46,.65,.59));
        vBase=aTint*(.64+.22*step(-.15,incidence)+.33*step(.48,incidence));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,e.fragmentShader=`
      uniform float opacity;
      uniform vec3 diffuse,emissive;
      ${t==="glass"?"varying vec3 vNormal,vLocal;":"varying vec3 vBase;"}
      void main(){
        ${t==="glass"?`
          float facing=abs(vNormal.z);
          float cut=step(.36,dot(vNormal,vec3(-.64,.66,.39)));
          vec3 tint=mix(vec3(.023,.042,.15),diffuse,.09+.16*cut);
          tint+=emissive;
          gl_FragColor=vec4(tint,min(.90,opacity*(3.6+.7*(1.-facing))));
        `:t==="frame"?`
          gl_FragColor=vec4(vBase+emissive*.24,opacity);
        `:`
          vec3 core=mix(vBase,vec3(1.,.77,.28),.68*step(.26,emissive.r));
          gl_FragColor=vec4(core+.38*emissive,opacity);
        `}
      }
    `}}const Xy=`
  varying vec3 vNormal,vLocal;
  uniform float uTime,uPhase,uOpacity,uVisited,uHover;
  ${Ut.palette}
  ${Ut.bayer}
  void main(){
    float d=bayer4(floor(gl_FragCoord.xy*.5));
    float face=abs(vNormal.z);
    float rim=1.-smoothstep(.28,.84,face);
    float shine=step(.79,dot(vNormal,vec3(-.57,.61,.55)));
    float pulse=.5+.5*sin(uTime*2.6+uPhase);
    float light=polarBands(.1+.60*rim+.28*shine+.12*pulse,7.,d,.8);
    vec3 hue=mix(LILAC,JADE,.5+.5*sin(uPhase+vLocal.y*11.));
    hue=mix(hue,GOLD,uVisited);
    gl_FragColor=vec4(mix(hue,vec3(1.,.96,.89),shine*.76),light*uOpacity*(.43+uHover*.36));
  }
`,qy=`
  varying vec2 vUv;
  void main(){
    vUv=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`,Yy=`
  varying vec2 vUv;
  uniform float uOpacity,uTime,uVisited,uHover,uPhase;
  void main(){
    vec2 delta=1.-mod(gl_FragCoord.xy,2.);
    vec2 p=vUv+dFdx(vUv)*delta.x+dFdy(vUv)*delta.y-.5;
    vec2 width=max(2.*vec2(length(dFdx(vUv)),length(dFdy(vUv))),vec2(.00001));
    vec2 cell=abs(floor(p/width+.5));
    float arm=max(cell.x,cell.y);
    float flash=.5+.5*sin(uPhase+uTime*2.85);
    if(min(cell.x,cell.y)>.5||arm>1.+floor(flash*1.28+uHover*1.9))discard;
    vec3 c=mix(vec3(.84,.98,1.),vec3(1.,.88,.50),uVisited);
    gl_FragColor=vec4(c,uOpacity*(.56+flash*.44)/(1.+arm*.68));
  }
`,jy=`
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uVisited;
  uniform float uHover;
  uniform float uPhase;

  attribute float aRadius;
  attribute float aAngle;
  attribute float aY;
  attribute float aSpeed;
  attribute float aSize;

  varying vec3 vColor;
  varying float vAlpha;

  uniform vec2 uGrid;
  varying float vSpan;
  ${Ut.grid}
  void main() {
    float ang = aAngle + uTime * aSpeed + uPhase;
    vec3 p = vec3(
      cos(ang) * aRadius,
      aY + sin(uTime * 1.7 + aAngle * 2.0) * 0.015,
      sin(ang) * aRadius
    );

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    float dist=max(1.,-mvPos.z);
    vSpan=1.+2.*step(1.52,aSize)*step(.65,12.*uPixelRatio/dist);
    gl_PointSize=vSpan*2.;
    gl_Position=alignPolarPoint(projectionMatrix*mvPos,uGrid,vSpan);
    vec3 cUnvisited = mix(vec3(0.45, 0.96, 0.92), vec3(0.98, 0.62, 0.88), 0.5 + 0.5 * sin(aAngle + uPhase));
    vec3 cVisited = mix(vec3(1.0, 0.92, 0.64), vec3(1.0, 0.80, 0.88), 0.5 + 0.5 * cos(aAngle));
    vColor = mix(cUnvisited, cVisited, uVisited) * (1.18 + uHover * 0.42);
    vAlpha = 0.80 + 0.20 * sin(uTime * 3.4 + aAngle * 4.0);
  }
`,$y=`
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;

  varying float vSpan;
  void main(){
    vec2 p=abs(floor(gl_PointCoord*vSpan)-floor(vSpan*.5));
    if(min(p.x,p.y)>.5)discard;
    gl_FragColor=vec4(vColor,vAlpha*uOpacity*(vSpan>2. ? .19 : .061));
  }
`;class Ky{group=new ae;nodes=[];hitMeshes=[];pluckedOrbId=null;constructor(t,e,i){const n=new mt(1,1),r=Iu(.238),o=Iu(.242),a=Vy(),l=Wy(),c=new je(.76,.76),h=new zn(.5,14,14),u=t.length;t.forEach((d,m)=>{const v=(m+.55)/(u+.55),g=1.45+v*6.9,f=3.44*Math.pow(1-(g-.5)/9.1,.92),p=Math.max(.74,f+.2),y=m*2.34+.55,x=new I(Math.cos(y)*p,g,Math.sin(y)*p),_=new ae;_.position.copy(x);const S=new Lh({color:["#84e4ff","#cc9fff","#ff99cb"][m%3],emissive:"#293564",emissiveIntensity:.14,transparent:!0,opacity:0,depthWrite:!1}),E=new dd({color:"#f3d79b",emissive:"#804621",emissiveIntensity:.34,transparent:!0,opacity:0,depthWrite:!0}),w=new Lh({color:"#c8f6ff",emissive:"#80d4f8",emissiveIntensity:.48,transparent:!0,opacity:0,depthWrite:!0});rl(S,"glass"),rl(E,"frame"),rl(w,"core"),_.renderOrder=3;const P=new bt(r,S);S.side=Ke,P.renderOrder=-1,_.add(P);const M=new ae,b=new ae;M.renderOrder=b.renderOrder=3;const C=new bt(a,E);C.renderOrder=1,M.add(C),b.add(new bt(l,w)),_.add(M,b);const L=new Dt({name:"rimMaterial",vertexShader:wf,fragmentShader:Xy,transparent:!0,depthWrite:!1,blending:pe,uniforms:{uTime:{value:0},uVisited:{value:0},uHover:{value:0},uOpacity:{value:0},uPhase:{value:m*1.25}}}),D=new bt(o,L);D.renderOrder=4,D.frustumCulled=!1,_.add(D);const U=64,N=new Float32Array(U*3),B=new Float32Array(U),G=new Float32Array(U),F=new Float32Array(U),Z=new Float32Array(U),J=new Float32Array(U);for(let it=0;it<U;it++){const rt=it%2===0?0:Math.PI,lt=it/U,xt=.042+Math.sin(lt*Math.PI)*.135,Vt=lt*Math.PI*4+rt+(Math.random()-.5)*.45,Yt=(lt-.5)*.25+(Math.random()-.5)*.03;N[it*3]=Math.cos(Vt)*xt,N[it*3+1]=Yt,N[it*3+2]=Math.sin(Vt)*xt,B[it]=xt,G[it]=Vt,F[it]=Yt,Z[it]=(.42+Math.random()*.65)*(it%2===0?1:-1),J[it]=.55+Math.random()*1.05}const et=new ne;et.setAttribute("position",new Ct(N,3)),et.setAttribute("aRadius",new Ct(B,1)),et.setAttribute("aAngle",new Ct(G,1)),et.setAttribute("aY",new Ct(F,1)),et.setAttribute("aSpeed",new Ct(Z,1)),et.setAttribute("aSize",new Ct(J,1));const vt=new Dt({name:"nebulaMaterial",vertexShader:jy,fragmentShader:$y,transparent:!0,depthWrite:!1,blending:pe,uniforms:{uTime:{value:0},uGrid:{value:n},uPixelRatio:{value:i},uVisited:{value:0},uHover:{value:0},uOpacity:{value:0},uPhase:{value:m*1.37}}}),Lt=new Ai(et,vt);Lt.onBeforeRender=it=>mi(it,n),Lt.renderOrder=2,_.add(Lt);const q=new Dt({name:"glintMaterial",vertexShader:qy,fragmentShader:Yy,transparent:!0,depthWrite:!1,blending:pe,uniforms:{uTime:{value:0},uOpacity:{value:0},uVisited:{value:0},uHover:{value:0},uPhase:{value:m*1.25}}}),tt=new bt(c,q);tt.position.set(.085,.105,.105),tt.renderOrder=5,_.add(tt);const ht=new bt(h,new Yi({visible:!1}));ht.userData={memoryId:d.id},_.add(ht),this.group.add(_),this.hitMeshes.push(ht),this.nodes.push({item:d,pivot:_,hitMesh:ht,glassMaterial:S,rimMaterial:L,coreMaterial:w,nebulaMaterial:vt,glintMesh:tt,glintMaterial:q,goldMaterial:E,filigreeGroup:M,innerStarGroup:b,basePos:x,tierNorm:v,phase:m*1.25,visited:!1,hoverAmount:0})})}setPixelRatio(t){this.nodes.forEach(e=>{e.nebulaMaterial.uniforms.uPixelRatio.value=t})}setPluckedOrbId(t){this.pluckedOrbId=t}markVisited(t){const e=this.nodes.find(r=>r.item.id===t);let i=!1;e&&!e.visited&&(e.visited=!0,i=!0,e.glassMaterial.color.set("#ffe8b8"),e.glassMaterial.emissive.set("#8a5a1e"),e.coreMaterial.color.set("#fff3cc"),e.coreMaterial.emissive.set("#f2be68"));const n=this.nodes.filter(r=>r.visited).length;return{newlyVisited:i,visitedCount:n}}getNodeById(t){return this.nodes.find(e=>e.item.id===t)}getOrbScreenPosition(t,e){const i=this.getNodeById(t);if(!i||!i.pivot.visible)return null;const n=new I;return i.pivot.getWorldPosition(n),n.project(e),n.z>1?null:{x:(n.x*.5+.5)*window.innerWidth,y:(-n.y*.5+.5)*window.innerHeight}}update(t,e,i,n,r,o,a){this.group.rotation.y+=e*(o>.5?.12:.064);const l=pt.smoothstep(r,.66,.98),c=1-pt.smoothstep(o,.02,.34);this.nodes.forEach(h=>{const u=1-h.tierNorm,d=pt.smoothstep(l,u*.72,u*.72+.28),m=d*c,v=this.pluckedOrbId===h.item.id;if(h.pivot.visible=!v&&m>.01,!h.pivot.visible)return;const g=a===h.item.id;h.hoverAmount+=((g?1:0)-h.hoverAmount)*.14,h.pivot.position.y=h.basePos.y+Math.sin(t*1.45+h.phase)*.028+h.hoverAmount*.065,h.pivot.rotation.z=Math.sin(t*1.15+h.phase)*.035,h.filigreeGroup.rotation.y=t*.22+h.phase,h.innerStarGroup.rotation.y=-t*1.15+h.phase,h.innerStarGroup.rotation.x=Math.sin(t*.85+h.phase)*.32;const f=(.72+.28*d)*(1+h.hoverAmount*.26);h.pivot.scale.setScalar(f);const p=h.nebulaMaterial.uniforms.uVisited.value,y=p+((h.visited?1:0)-p)*.08;h.glassMaterial.opacity=m*(.2+h.hoverAmount*.1),h.glassMaterial.emissiveIntensity=(h.visited?.28:.14)+h.hoverAmount*.28+n.mid*.12,h.rimMaterial.uniforms.uTime.value=t,h.rimMaterial.uniforms.uVisited.value=y,h.rimMaterial.uniforms.uHover.value=h.hoverAmount,h.rimMaterial.uniforms.uOpacity.value=m,h.goldMaterial.opacity=m*.98,h.coreMaterial.opacity=m*(.86+h.hoverAmount*.14),h.nebulaMaterial.uniforms.uTime.value=t,h.nebulaMaterial.uniforms.uVisited.value=y,h.nebulaMaterial.uniforms.uHover.value=h.hoverAmount,h.nebulaMaterial.uniforms.uOpacity.value=m,h.glintMesh.lookAt(i.position),h.glintMaterial.uniforms.uTime.value=t,h.glintMaterial.uniforms.uOpacity.value=m*(.68+h.hoverAmount*.3),h.glintMaterial.uniforms.uVisited.value=y,h.glintMaterial.uniforms.uHover.value=h.hoverAmount})}}const Ra=new I(-.91,-.56,-.18).normalize(),Zy=`
  uniform vec3 uHead,uTail;
  uniform vec2 uGrid;
  varying vec2 vHead,vTail;
  void main(){
    vec4 h=projectionMatrix*modelViewMatrix*vec4(uHead,1.);
    vec4 t=projectionMatrix*modelViewMatrix*vec4(uTail,1.);
    vec2 grid=max(uGrid,vec2(1.));
    vHead=floor((h.xy/max(h.w,.01)*.5+.5)*grid)+.5;
    vTail=floor((t.xy/max(t.w,.01)*.5+.5)*grid)+.5;
    vec2 along=vHead-vTail;
    along*=inversesqrt(max(dot(along,along),.0001));
    vec2 across=vec2(-along.y,along.x);
    vec2 cell=mix(vTail,vHead,uv.x)+(uv.x-.5)*10.*along+(uv.y-.5)*14.*across;
    vec4 clip=mix(t,h,uv.x);
    clip.xy=(cell*2./grid-1.)*clip.w;
    gl_Position=clip;
  }
`,Jy=`
  uniform vec3 uColorHead,uColorTail;
  uniform float uOpacity,uAge,uSeed,uWidth;
  varying vec2 vHead,vTail;
  void main(){
    vec2 p=floor(gl_FragCoord.xy*.5)+.5-vHead;
    vec2 motion=vTail-vHead;
    float len=max(length(motion),.001);
    vec2 dir=motion/len;
    float s=dot(p,dir), across=dot(p,vec2(-dir.y,dir.x));
    float t=1.-clamp(s/len,0.,1.);
    float level=floor(10.*t+.5)*.10;
    float line=step(0.,s)*step(abs(across),.52+step(.79,t)*uWidth*1.8);
    vec2 a=abs(p);
    float tip=step(min(a.x,a.y),.1)*max(0.,1.-max(a.x,a.y)*.29);
    float band=s+uAge*9.;
    float seed=fract((floor(band/8.)+uSeed)*.618034);
    float dy=sign(seed-.5)*(1.6+floor(6.*abs(seed-.5)));
    float dust=step(3.,s)*step(abs(across-dy),.54)*step(mod(band,8.),1.25);
    float alpha=max(tip,line*level*level*.88+level*dust*.71)*uOpacity;
    if(alpha<.006)discard;
    vec3 c=mix(uColorTail,uColorHead,t*t);
    c=mix(c,vec3(1.18,1.09,.86),tip*.9);
    gl_FragColor=vec4(c,min(alpha,1.));
  }
`;class Qy{group=new ae;meteors=[];showerIntensity=0;showerTimer=0;finaleDirectedMode=!1;ambientTimer=1.6;windowScenicMode=!1;grid=new mt(1,1);constructor(t=24){const e=[["#fff9ed","#5eead4"],["#fff5f8","#f472b6"],["#f5f3ff","#c084fc"],["#fef3c7","#60a5fa"]];for(let i=0;i<t;i++){const n=new je(1,1),[r,o]=e[i%e.length],a=new Dt({name:"IceMeteor",vertexShader:Zy,fragmentShader:Jy,transparent:!0,depthWrite:!1,side:Ne,blending:pe,uniforms:{uHead:{value:new I},uTail:{value:new I},uGrid:{value:this.grid},uSeed:{value:i*.81},uAge:{value:0},uWidth:{value:.2},uColorHead:{value:new ft(r)},uColorTail:{value:new ft(o).convertLinearToSRGB()},uOpacity:{value:0}}}),l=new bt(n,a);a.forceSinglePass=!0,l.visible=!1,l.onBeforeRender=c=>mi(c,this.grid),l.frustumCulled=!1,this.group.add(l),this.meteors.push({mesh:l,material:a,head:new I(0,-100,0),velocity:new I(-1,-.5,0),tailLength:5.5,width:.14,age:0,life:1.2,active:!1})}}setWindowScenicMode(t){this.windowScenicMode=t,t&&(this.ambientTimer=.45,this.spawnMeteor("window"))}triggerGrandShower(t=18,e=!1){this.showerIntensity=t,this.finaleDirectedMode=e;for(let i=0;i<6;i++)this.spawnMeteor("shower")}spawnMeteor(t){const e=this.meteors.find(i=>!i.active);if(e){if(t==="window"){const i=4.5+Math.random()*8.5,n=12.5+Math.random()*7.5,r=-18-Math.random()*14;e.head.set(i,n,r);const o=11.5+Math.random()*5;e.velocity.copy(Ra).multiplyScalar(o),e.tailLength=5.6+Math.random()*3.2,e.width=.15+Math.random()*.05,e.life=1.15+Math.random()*.65}else if(t==="shower"&&this.finaleDirectedMode){const i=-4+Math.random()*28,n=14.5+Math.random()*11.5,r=-22-Math.random()*16;e.head.set(i,n,r);const o=15.5+Math.random()*7.5;e.velocity.copy(Ra).multiplyScalar(o),e.tailLength=6.8+Math.random()*4.4,e.width=.17+Math.random()*.07,e.life=1.15+Math.random()*.75}else{const i=t==="shower",n=-2+Math.random()*34,r=14.5+Math.random()*13.5,o=-14-Math.random()*22;e.head.set(n,r,o);const a=i?17+Math.random()*9:14+Math.random()*6;e.velocity.copy(Ra).multiplyScalar(a),e.tailLength=i?6.4+Math.random()*4.2:4.8+Math.random()*2.6,e.width=i?.16+Math.random()*.07:.13+Math.random()*.05,e.life=1+Math.random()*.85}e.age=0,e.active=!0,e.mesh.visible=!0}}update(t,e,i){this.showerIntensity>0?(this.showerIntensity=Math.max(0,this.showerIntensity-t),this.showerTimer-=t,this.showerTimer<=0&&(this.spawnMeteor("shower"),this.showerTimer=.16+Math.random()*.22)):this.windowScenicMode?(this.ambientTimer-=t,this.ambientTimer<=0&&(this.spawnMeteor("window"),this.ambientTimer=1.15+Math.random()*1.15)):i&&(this.ambientTimer-=t,this.ambientTimer<=0&&(this.spawnMeteor("ambient"),this.ambientTimer=5.5+Math.random()*5));for(const n of this.meteors){if(!n.active){n.material.uniforms.uOpacity.value!==0&&(n.material.uniforms.uOpacity.value=0);continue}if(n.age+=t,n.age>=n.life){n.active=!1,n.mesh.visible=!1,n.material.uniforms.uOpacity.value=0;continue}n.head.addScaledVector(n.velocity,t);const r=n.material.uniforms;r.uHead.value.copy(n.head),r.uTail.value.copy(n.head).addScaledVector(Ra,-n.tailLength),r.uWidth.value=n.width,r.uAge.value=n.age;const o=n.age/n.life,a=pt.smoothstep(o,0,.14),l=1-pt.smoothstep(o,.56,1);n.material.uniforms.uOpacity.value=a*l}}}function tM(s){const t=new $l(s),e=new hd;e.background=new ft("#020104"),[{pos:[12,9,10],scale:[14,1.1,.2],color:"#ffffff"},{pos:[-11,7,9],scale:[12,.9,.2],color:"#ffd6ee"},{pos:[0,13,4],scale:[18,.8,.2],color:"#ff9fd2"},{pos:[11,-8,9],scale:[11,1,.2],color:"#f472b6"},{pos:[-10,-7,6],scale:[10,.9,.2],color:"#a5f3fc"},{pos:[0,4,-14],scale:[16,1.2,.2],color:"#e9d5ff"},{pos:[7,11,-8],scale:[9,.8,.2],color:"#fde68a"}].forEach(({pos:r,scale:o,color:a})=>{const l=new bt(new Xn(1,1,1),new Yi({color:a}));l.position.set(...r),l.scale.set(...o),l.lookAt(0,0,0),e.add(l)});const n=t.fromScene(e,.015);return t.dispose(),n.texture}function eM(){const s=[["34142f","692348","9f355f","cf5282","f472b6","ffafd0","ffe2dc","fff6d5"],["1c173a","3e225c","66398a","9452ba","c084fc","d6a6ff","f1d5ff","fff1fa"],["102141","183d5d","286c86","3fa6b7","5eead4","9df6e9","d2fff4","fffde1"],["402036","773947","b56553","d6a169","f3d79b","ffe5b0","fff4d4","fffef5"],["311630","562040","85305f","ba4474","ec769c","ffbc9f","ffdfac","fff7dc"]],t=new Uint8Array(8*s.length*4);s.forEach((i,n)=>i.forEach((r,o)=>{const a=parseInt(r,16);t.set([a>>16,a>>8&255,a&255,255],(8*n+o)*4)}));const e=new ho(t,8,s.length);return e.minFilter=e.magFilter=Ze,e.generateMipmaps=!1,e.needsUpdate=!0,e}const iM=`
  attribute vec3 aCut;
  varying vec3 vCut;
  varying float vLight;
  void main() {
    vec3 n = normalMatrix * normal;
    n *= inversesqrt(max(dot(n, n), 1e-8));
    vLight = dot(n, vec3(-0.49, 0.71, 0.501));
    vCut = aCut;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,nM=`
  uniform sampler2D uPalette;
  uniform float uTime, uOpacity, uEnergy, uCore;
  varying vec3 vCut;
  varying float vLight;
  ${Ut.palette}
  ${Ut.bayer}
  void main() {
    float t = uTime * 1.75;
    float pulse = 0.88 + 0.12 * sin(t);
    float phase = 0.5 + 0.5 * cos(vCut.z - t * 0.66);
    float d = bayer4(floor(gl_FragCoord.xy * 0.5));
    float light = step(-0.03, vLight) + step(0.35, vLight) + step(0.72, vLight) - 2.0;
    float shine = step(0.925, phase + 0.024 * d) * step(2.0, vCut.y);
    float shade = clamp(floor(vCut.y + light + shine + 0.5), 0.0, 7.0);
    vec3 col = texture2D(uPalette, (vec2(shade, vCut.x) + 0.5) / vec2(8., 5.)).rgb;
    float flash = step(5.5, shade) * (0.16 + 0.28 * shine);
    col = mix(col, mix(GOLD, JADE, step(0.72, fract(vCut.z))), flash * 0.40);
    col *= mix(0.85 + 0.09 * phase, pulse * 1.12, uCore);
    col += (0.12 * uEnergy + 0.035) * col + flash * vec3(0.21, 0.18, 0.13);
    float alpha = mix(0.78 + 0.20 * step(3.0, shade), 1.0, uCore);
    gl_FragColor = vec4(min(col, vec3(1.24, 1.17, 1.12)), clamp(alpha * uOpacity, 0.0, 1.0));
  }
`,Tf=(s,t)=>t*1024+s;function Qs(s,t,e,i,n,r,o){s.set(Tf(t,e),{x:t,y:e,half:i,row:n,tone:r,phase:o})}class Ef{xyz=[];normals=[];cuts=[];indices=[];p=new I;n=new I;add(t,e,i){const n=new Gt().getNormalMatrix(i),r=(o,a,l,c,h,u,d,m,v,g)=>{const f=this.xyz.length/3,p=this.n.set(u*g-d*v,d*m-h*g,h*v-u*m).applyMatrix3(n).normalize();for(let y=0;y<4;++y){const x=y===1||y===2?1:0,_=y>=2?1:0,S=this.p.set((a+x*h+_*m)*e,(l+x*u+_*v)*e,(c+x*d+_*g)*e).applyMatrix4(i);this.xyz.push(S.x,S.y,S.z),this.normals.push(p.x,p.y,p.z),this.cuts.push(o.row,o.tone,o.phase)}this.indices.push(f,f+1,f+2,f,f+2,f+3)};for(const o of t.values()){const{x:a,y:l,half:c}=o;r(o,a-.5,l-.5,c,1,0,0,0,1,0),r(o,a-.5,l+.5,-c,1,0,0,0,-1,0);for(let h=0;h<4;++h){const u=[1,0,-1,0][h],d=[0,1,0,-1][h],m=t.get(Tf(a+u,l+d))?.half??0;if(m>=c)continue;const v=a+(u+d)*.5,g=l+(d-u)*.5;m===0?r(o,v,g,-c,-d,u,0,0,0,2*c):(r(o,v,g,-c,-d,u,0,0,0,c-m),r(o,v,g,m,-d,u,0,0,0,c-m))}}}geometry(){const t=new ne;return t.setAttribute("position",new kt(this.xyz,3)),t.setAttribute("normal",new kt(this.normals,3)),t.setAttribute("aCut",new kt(this.cuts,3)),t.setIndex(this.indices),t.computeBoundingSphere(),t}}function sM(s,t,e,i,n,r,o,a){const l=e+i*.5,c=Math.cos(l),h=Math.sin(l),u=n/5.7,d=Math.ceil((t*i*.52+n)/u),m=Math.round(t*c/u),v=Math.round(t*h/u),g=new Map,f=[0,1,4,0,1,4,0,4][(o+a*3)%8],p=o%2?-1:1;for(let y=v-d;y<=v+d;++y)for(let x=m-d;x<=m+d;++x){const _=Math.hypot(x,y)*u,S=(_-t)*2/n;if(Math.abs(S)>1.1||_<.001)continue;const w=.5+(y*c-x*h)*u/(2*_*Math.sin(i*.5))+p*S*.062;if(w<0||w>1)continue;const P=Math.min(w,1-w),M=.35+.68*Math.min(1,P*5.8),b=S/M;if(Math.abs(b)>1)continue;const C=b>.49,L=w+b*.12;let D=f,U=b<-.52?1:C?5:b>.06?4:2;L>.38&&L<.68&&(U+=b<0?1:-1),P<.06||C&&w>.78?(D=3,U=C?6:4):b<-.46&&w<.33?(D=2,U=3):b>.62&&w<.41&&(U=6),Math.abs(b)<.23&&Math.abs(w-.54)<.042&&(D=3,U=6);const N=Math.abs(b)>.64?.7:Math.abs(b)>.24?1.18:1.65;Qs(g,x,y,N,D,U,o*2.4+a*.71+Math.floor(w*18)*.19)}s.add(g,u,new le().makeRotationX(p*.08).setPosition(0,0,r))}function rM(s,t,e){const i=new Map,n=s===0?6:s===1?5:4;for(let r=-n;r<=n;++r){const o=Math.abs(r)/n,a=Math.round((1-o)*(s%2?1.48:2.34));for(let l=-a;l<=a;++l){const c=l===a&&r<0?6:l>0?5:l<0?1:r<0?4:3;Qs(i,r,l,l===0&&o<.58?1.29:.62,t,c,e+r*.18)}}return i}function aM(){const s=new Map;for(let e=-24;e<=24;++e)for(let i=-23;i<=23;++i){const n=Math.abs(i),r=Math.abs(e),o=Math.max(n,r),a=Math.min(n,r),l=n+r,c=(i-e)*.16;let h=1,u=3,d=5;if(l<=7)h=3+(7-l)*.65,u=l===7?3:4,d=l===7?5:e>0?i<=0?6:4:i<=0?3:2,(l<=2||a===0&&o<=4)&&(u=3,d=7);else if(o<=10&&a<=3||o<=14&&a<=1||a===0&&o<=(r>n?21:18))h=a===0?2.3:1.25,d=a===0?6:i+e>0?4:2;else if(l===14&&a>=3)u=4,d=i*e>0?4:3;else if(Math.abs(n-10)+Math.abs(r-10)<=1)u=i*e>0?2:3,d=5;else if(a===0&&o===(r>n?24:21))d=6;else continue;Qs(s,i,e,h,u,d,c)}const t=new Ef;return t.add(s,.038,new le),t.geometry()}const oM=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`,lM=`
  uniform float uTime, uOpacity, uEnergy, uSpeed, uPhase;
  varying vec2 vUv;
  ${Ut.palette}
  ${Ut.bayer}
  void main() {
    vec2 dx = dFdx(vUv), dy = dFdy(vUv);
    vec2 offset = 1.0 - mod(gl_FragCoord.xy, 2.0);
    vec2 st = vUv + dx*offset.x + dy*offset.y;
    float px = max(2.0 * length(vec2(dx.y, dy.y)), 0.00001);
    float a = st.x * 6.2831853;
    float travel = a*2.0 - uTime*uSpeed + uPhase;
    float wave = 0.72*sin(a*2.0+uPhase) + 0.43*cos(a*5.0-uPhase*1.6);
    float d = abs(st.y - 0.5)/px;
    float line = (1.0-step(0.53,d)) * smoothstep(-0.54,0.32,wave);
    float dash = step(0.65,fract(st.x*84.0)) * (1.0-step(0.46,abs(d-2.7)));
    float pulse = polarBands(0.5+0.5*sin(travel),6.0,0.0,0.9);
    float ink = line * (0.35+0.48*pulse) + dash*0.25*step(0.14,wave);
    if (ink < 0.01) discard;
    vec3 hue = mix(ROSE, LILAC, 0.5+0.5*cos(a+uPhase));
    hue = mix(hue, GOLD, 0.44*step(0.78,pulse));
    gl_FragColor = vec4(hue, clamp(ink*uOpacity*(0.77+0.25*uEnergy),0.0,0.85));
  }
`,cM=`
  uniform vec2 uGrid;
  uniform float uTime, uPixelRatio, uOpacity;
  attribute float aSize, aPhase;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha, vSpan;
  ${Ut.grid}
  void main() {
    vec4 mv = modelViewMatrix * vec4(position,1.0);
    float t = 0.5 + 0.5*sin(uTime*(2.0+fract(aPhase)*2.6) + aPhase*6.283);
    float pulse = t*t;
    float width = aSize * uPixelRatio * (46.0/max(2.0,-mv.z)) * (0.55 + 0.45*pulse);
    vSpan = width > 2.18 && pulse > 0.48 ? 3.0 : 1.0;
    gl_Position = alignPolarPoint(projectionMatrix * mv, uGrid, vSpan);
    gl_PointSize = vSpan*2.0;
    vColor = aColor;
    vAlpha = (0.18 + 0.82*pulse)*uOpacity;
  }
`,hM=`
  varying vec3 vColor;
  varying float vAlpha, vSpan;
  void main() {
    vec2 p = abs(floor(gl_PointCoord*vSpan)-floor(0.5*vSpan));
    if (min(p.x,p.y)>0.0) discard;
    float axis = max(p.x,p.y);
    gl_FragColor = vec4(mix(vColor,vec3(1.0,0.96,0.90),0.4*(1.0-axis)),vAlpha*(1.0-0.58*axis));
  }
`;function uM(s,t,e){const i=[],n=[],r=[];for(let a=0;a<=e;a++){const l=a/e,c=l*Math.PI*2,h=Math.cos(c),u=Math.sin(c),d=Math.sin(c*2)*.14;if(i.push(h*s,u*s,d),n.push(l,0),i.push(h*t,u*t,-d),n.push(l,1),a<e){const m=a*2;r.push(m,m+1,m+2,m+1,m+3,m+2)}}const o=new ne;return o.setAttribute("position",new kt(i,3)),o.setAttribute("uv",new kt(n,2)),o.setIndex(r),o}class dM{group=new ae;hitTarget;orbits=[];crystalMaterials=[];glintMaterial;coreStarMaterial;coreStar;palette=eM();lastElapsed=0;state={opacity:1,coreOpacity:1,energy:0,alignFlat:0,expand:0};constructor(t,e){this.group.position.set(0,5.2,22);const i=g=>new Dt({name:g?"NorthJewel":"RoseQuartz",vertexShader:iM,fragmentShader:nM,transparent:!0,depthWrite:!0,side:nn,uniforms:{uPalette:{value:this.palette},uCore:{value:g?1:0},uTime:{value:0},uEnergy:{value:0},uOpacity:{value:1}}}),n=i(!1);this.crystalMaterials.push(n),this.coreStarMaterial=i(!0),this.coreStar=new bt(aM(),this.coreStarMaterial),this.coreStar.position.set(0,0,-.32),this.coreStar.renderOrder=3,this.group.add(this.coreStar);const r=new mt(1,1);this.glintMaterial=new Dt({name:"PortalFire",vertexShader:cM,fragmentShader:hM,transparent:!0,depthWrite:!1,blending:pe,uniforms:{uTime:{value:0},uGrid:{value:r},uPixelRatio:{value:t},uOpacity:{value:.9}}});const o=(g,f,p,y,x)=>{const _=new ne;_.setAttribute("position",new kt(f,3)),_.setAttribute("aSize",new kt(p,1)),_.setAttribute("aPhase",new kt(y,1)),_.setAttribute("aColor",new kt(x,3));const S=new Ai(_,this.glintMaterial);S.renderOrder=2,S.frustumCulled=!1,S.onBeforeRender=E=>mi(E,r),g.add(S)},a=[{r:4.55,aspectX:1.44,offset:new I(-.18,.04,2.15),tilt:new Ti(.22,-.09,.06),speed:.12,trailHalfW:.26,shards:[[.15,.3,.04,.07,.22],[.72,.22,-.07,-.05,.19],[1.52,.32,.06,.08,.23],[2.12,.2,-.05,-.04,.18],[2.88,.28,.05,.06,.21],[3.62,.24,-.08,-.06,.19],[4.38,.34,.03,.05,.22],[5.18,.22,-.06,-.04,.18]],crystalCount:28,chipCount:58},{r:3.74,aspectX:1.4,offset:new I(.16,.06,0),tilt:new Ti(.18,.08,-.05),speed:-.16,trailHalfW:.22,shards:[[.42,.3,.05,.07,.2],[1.18,.22,-.06,-.05,.17],[1.98,.28,.04,.06,.19],[2.78,.24,-.05,-.04,.18],[3.56,.32,.05,.05,.2],[4.48,.2,-.07,-.05,.16],[5.32,.28,.04,.04,.18]],crystalCount:24,chipCount:54},{r:2.94,aspectX:1.36,offset:new I(-.08,-.02,-2.35),tilt:new Ti(.25,-.05,.03),speed:.2,trailHalfW:.19,shards:[[.12,.28,.04,.05,.17],[1.15,.26,-.05,-.04,.16],[2.28,.3,.05,.05,.18],[3.42,.24,-.04,-.05,.16],[4.62,.28,.04,.04,.17]],crystalCount:20,chipCount:48}],l=[],c=[],h=[],u=[],d=[new ft("#ffffff"),new ft("#ffe0f2"),new ft("#e0f2fe"),new ft("#f5d0fe")];let m=7919;const v=()=>(m=m*16807%2147483647,(m-1)/2147483646);a.forEach((g,f)=>{const p=new ae;p.position.copy(g.offset),p.rotation.copy(g.tilt),p.scale.set(g.aspectX,1,1);const y=new Dt({name:"OrbitFilament",forceSinglePass:!0,vertexShader:oM,fragmentShader:lM,transparent:!0,depthWrite:!1,side:Ne,blending:pe,uniforms:{uTime:{value:0},uOpacity:{value:1},uEnergy:{value:0},uSpeed:{value:g.speed*2.2},uPhase:{value:f*2.25}}}),x=uM(g.r-g.trailHalfW,g.r+g.trailHalfW,144);p.add(new bt(x,y));const _=new Ef,S=[],E=[],w=[],P=[],M=[];g.shards.forEach(([D,U,N,B,G],F)=>{const Z=g.r+N;sM(_,Z,D,U,G,B,F,f);for(const J of[D,D+U]){S.push(J);const et=new I(Math.cos(J)*Z,Math.sin(J)*Z,.07).applyAxisAngle(new I(1,0,0),(F%2?-1:1)*.08);E.push(et.x,et.y,et.z+B),w.push(.58+v()*.42),P.push(v()*Math.PI*2);const vt=d[Math.floor(v()*d.length)];M.push(vt.r,vt.g,vt.b)}}),o(p,E,w,P,M);const b=new ze,C=[0,1,2,3,4,1,0,3];for(let D=0;D<g.crystalCount;++D){const U=D<Math.floor(g.crystalCount*.74)?S[D%S.length]+(v()-.5)*.24:v()*Math.PI*2,N=g.r+(v()-.5)*.58;b.position.set(Math.cos(U)*N,Math.sin(U)*N,(v()-.5)*.54),b.rotation.set((v()-.5)*.9,(v()-.5)*.9,U+Math.PI*.5+(v()-.5)*.68),b.updateMatrix();const B=D%4,G=rM(B,C[(D+2*f)%C.length],U*3);_.add(G,[.043,.045,.042,.038][B],b.matrix)}for(let D=0;D<g.chipCount;++D){const U=D<Math.floor(g.chipCount*.7)?S[D%S.length]+(v()-.5)*.44:v()*Math.PI*2,N=g.r+(v()-.5)*1.15;b.position.set(Math.cos(U)*N,Math.sin(U)*N,(v()-.5)*.92),b.rotation.set(v()*Math.PI,v()*Math.PI,v()*Math.PI);const B=(D%5===0?1.35:D%2===0?1:.72)*(.68+v()*.88);b.scale.set(B,B*.85,B*.75),b.updateMatrix();const G=new Map,F=C[(D+f)%C.length];Qs(G,0,0,.55,F,4,U),D%3!==0&&Qs(G,1,0,.38,F,2,U),D%5===0&&Qs(G,0,1,.36,F,6,U),_.add(G,.072,b.matrix)}const L=new bt(_.geometry(),n);L.renderOrder=1,p.add(L),this.group.add(p),this.orbits.push({group:p,baseTilt:g.tilt.clone(),baseOffset:g.offset.clone(),aspectX:g.aspectX,spinSpeed:g.speed*.45,spinAngle:g.tilt.z,trailMat:y})});for(let g=0;g<190;g++){const f=2+v()*4,p=v()*Math.PI*2;l.push(Math.cos(p)*f*1.42,Math.sin(p)*f,(v()-.5)*5.2),c.push(.4+v()*.62),h.push(v()*Math.PI*2);const y=d[g%d.length];u.push(y.r,y.g,y.b)}o(this.group,l,c,h,u),this.hitTarget=new bt(new Ec(6.6,32),new Yi({visible:!1,side:Ne})),this.hitTarget.position.z=2.2,this.group.add(this.hitTarget)}setPixelRatio(t){this.glintMaterial.uniforms.uPixelRatio.value=t}update(t,e){const i=Math.min(Math.max(t-this.lastElapsed,0),.05);this.lastElapsed=t;const n=this.state.opacity>.004;if(this.group.visible=n,!n)return;this.crystalMaterials.forEach(a=>{a.uniforms.uTime.value=t,a.uniforms.uOpacity.value=this.state.opacity,a.uniforms.uEnergy.value=this.state.energy+e.mid*.2}),this.coreStar.visible=this.state.coreOpacity>.005,this.coreStar.visible&&(this.coreStarMaterial.uniforms.uTime.value=t,this.coreStarMaterial.uniforms.uOpacity.value=this.state.opacity*this.state.coreOpacity,this.coreStarMaterial.uniforms.uEnergy.value=this.state.energy+e.mid*.25);const r=1+this.state.energy*.75,o=1+this.state.expand*1.08;this.orbits.forEach((a,l)=>{const c=Math.sin(t*.36+l*1.6)*.016;a.spinAngle+=i*a.spinSpeed*r,a.group.rotation.x=pt.lerp(a.baseTilt.x+c,0,this.state.alignFlat),a.group.rotation.y=pt.lerp(a.baseTilt.y-c,0,this.state.alignFlat),a.group.rotation.z=a.spinAngle,a.group.position.set(pt.lerp(a.baseOffset.x,0,this.state.alignFlat),pt.lerp(a.baseOffset.y,0,this.state.alignFlat),a.baseOffset.z),a.group.scale.set(a.aspectX*o,o,o),a.trailMat.uniforms.uTime.value=t,a.trailMat.uniforms.uOpacity.value=this.state.opacity,a.trailMat.uniforms.uEnergy.value=this.state.energy+e.mid*.2}),this.glintMaterial.uniforms.uTime.value=t,this.glintMaterial.uniforms.uOpacity.value=this.state.opacity*.88}}function fM(s,t=1,e=76,i=14){const n=[],r=[],o=[];for(let c=0;c<=e;c++){const h=c/e,u=pt.lerp(-5,25.5,h),d=1.4+Math.pow(h,1.44)*11.4,m=Math.pow(h,.72),v=(Math.sin(h*Math.PI*3.1+s)*.95+Math.cos(h*Math.PI*5.2-s*.65)*.44)*m,g=(Math.sin(h*Math.PI*2.7-s*.5)*.25+Math.cos(h*Math.PI*4.8+s*.8)*.11)*m,f=s+h*3.05+g,p=pt.lerp(.84,1.92*t,Math.pow(h,.8));for(let y=0;y<=i;y++){const x=y/i,_=(x-.5)*2,S=f+_*p*.5,E=Math.sin(h*Math.PI*4+x*Math.PI*2+s)*(.24+h*.78),w=d+v+Math.sin(x*Math.PI)*(.44+h*1.35)+E,P=u+_*(.38+h*1.42)+Math.cos(h*Math.PI*3.4+x*2.2)*.36*h,M=Math.cos(S)*w*1.2,b=Math.sin(S)*w*.94;n.push(M,b,P),r.push(h,x)}}const a=i+1;for(let c=0;c<e;c++)for(let h=0;h<i;h++){const u=c*a+h,d=(c+1)*a+h,m=(c+1)*a+(h+1),v=c*a+(h+1);o.push(u,d,m,u,m,v)}const l=new ne;return l.setAttribute("position",new kt(n,3)),l.setAttribute("uv",new kt(r,2)),l.setIndex(o),l}const pM=`
  uniform float uTime;
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vUv = uv;
    vec3 p = position;
    // Subtle living silk undulation along the 3D ribbon surface
    float wave = sin(uv.x * 8.0 - uTime * 1.6 + uv.y * 4.0) * 0.18 * uv.x;
    p.x += wave;
    p.y += cos(uv.x * 7.0 - uTime * 1.3 + uv.y * 3.0) * 0.14 * uv.x;

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`,Kc=`
  vec2 polarUV(vec2 uv0) {
    vec2 delta = 1.0 - mod(gl_FragCoord.xy, 2.0);
    return uv0 + dFdx(uv0)*delta.x + dFdy(uv0)*delta.y;
  }
`,mM=`
  uniform float uTime, uIntensity, uAuroraShift, uPhase;
  varying vec2 vUv;
  varying float vDepth;
  ${Ut.palette}
  ${Ut.bayer}
  ${Kc}
  void main() {
    vec2 st = clamp(polarUV(vUv), 0.0, 1.0);
    float d = bayer4(floor(gl_FragCoord.xy*0.5));
    float edgeV = smoothstep(0.0,0.22,st.y)*(1.0-smoothstep(0.78,1.0,st.y));
    float edgeU = smoothstep(0.02,0.22,st.x)*(1.0-smoothstep(0.86,1.0,st.x));
    float nearFade = smoothstep(0.8,3.8,vDepth);
    float flow1 = 0.5 + 0.5*sin(st.x*9.5 - uTime*1.35 + st.y*5.2 + uPhase);
    float flow2 = 0.5 + 0.5*cos(st.x*16.0 - uTime*2.10 - st.y*9.0 - uPhase);
    float coord = st.y*6.0 + (flow1-0.5)*0.72 + sin(st.x*4.5-uTime*0.85)*0.34;
    float wave = sin(coord*3.14159265);
    float body = polarBands(smoothstep(-0.68,0.76,wave), 6.0, d, 0.88);
    float fold = abs(fract(coord+0.25)-0.5);
    // Attenuate fine threads near the vanishing point, where many occupy one cell.
    float footprint = 2.0*fwidth(vUv.y)*6.0;
    float thread = (1.0-smoothstep(0.06,0.31,footprint));
    float filament = (1.0-step(0.041 + 0.015*d,fold))*thread;
    float shoulder = (1.0-smoothstep(0.028,0.16,fold));
    float edge1 = 1.0-smoothstep(0.006,0.088,abs(st.y-0.20));
    float edge2 = 1.0-smoothstep(0.004,0.078,abs(st.y-0.80));
    float satin = 0.68 + 0.32*sin(st.x*7.0-uTime*1.35+flow2*2.0);
    float detail = shoulder*0.27 + filament*0.19 + edge1*0.54 + edge2*0.41;
    float light = polarBands(0.13 + 0.45*body + 0.15*flow2 + detail*satin, 12.0,d,0.88);
    // Distinct lilac shadows, rose folds and champagne threads shift into jade.
    vec3 dark = mix(vec3(0.27,0.054,0.26),vec3(0.069,0.18,0.37),uAuroraShift);
    vec3 rose = mix(LILAC,ROSE,0.45+0.55*flow1);
    vec3 ice = mix(GLACIER,JADE,0.35+0.65*flow2);
    vec3 mid = mix(rose,ice,uAuroraShift);
    vec3 bright = mix(mix(vec3(1.0,0.78,0.86),GOLD,edge1*0.54),
                      mix(vec3(0.78,1.0,0.95),vec3(0.9,0.81,1.0),edge2),uAuroraShift);
    vec3 col = mix(dark,mid,clamp(light*1.22,0.0,1.0));
    col = mix(col,bright,clamp(0.62*detail*satin + 0.48*filament,0.0,0.86));
    float fade = edgeU*edgeV*nearFade;
    float silk = polarBands(fade*(0.32+light*0.54+filament*0.10),15.0,d,0.73);
    float alpha = clamp(silk*uIntensity,0.0,0.85);
    gl_FragColor = vec4(col,alpha);
  }
`;function gM(s=160){const t=[],e=[],i=[];for(let r=0;r<=s;r++){const o=r/s,a=o*Math.PI*2,l=Math.cos(a),c=Math.sin(a);if(t.push(l*.9,c*.9,0),e.push(o,0),t.push(l*1.1,c*1.1,0),e.push(o,1),r<s){const h=r*2;i.push(h,h+1,h+2,h+1,h+3,h+2)}}const n=new ne;return n.setAttribute("position",new kt(t,3)),n.setAttribute("uv",new kt(e,2)),n.setIndex(i),n}const vM=`
  uniform float uTime;
  uniform float uProgress;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 p = position;
    float ang = uv.x * 6.2831853;

    // Pronounced asymmetric convex/concave organic ripple ("有凹凸的圆环", NOT a uniform circle!)
    float ripple = 0.115 * sin(ang * 2.0 + 0.75 + uTime * 1.45 + uProgress * 2.1)
                 + 0.088 * cos(ang * 3.0 - 1.15 - uTime * 1.15)
                 + 0.056 * sin(ang * 5.0 + 2.10 + uTime * 1.85)
                 + 0.032 * cos(ang * 7.0 - 0.55 - uTime * 1.40);
    float radScale = 1.0 + ripple;
    p.xy *= radScale;
    p.z += (sin(ang * 3.0 - uTime * 1.5) * 0.12 + cos(ang * 4.0 + uTime * 1.2) * 0.06);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`,_M=`
  uniform float uTime, uOpacity, uAuroraShift;
  varying vec2 vUv;
  ${Ut.palette}
  ${Ut.bayer}
  ${Kc}
  void main() {
    vec2 st = polarUV(vUv);
    vec2 grad = vec2(dFdx(vUv.y),dFdy(vUv.y));
    float px = max(2.0*length(grad),0.00001);
    float offset = (st.y-0.5)/px;
    float a = st.x*6.2831853;
    float w1 = 0.5+0.5*sin(2.0*a-uTime*1.25+0.8);
    float w2 = 0.5+0.5*cos(3.0*a+uTime*0.90-1.3);
    float hot = 0.5+0.5*sin(a+uTime*0.7-0.4);
    float lum = polarBands(0.28+0.45*w1+0.23*w2+0.16*hot*hot,7.0,0.0,1.0);
    // An integer number of beads per revolution keeps the UV seam closed.
    float dots = abs(fract(st.x*88.0-uTime*.95)-.5);
    float bead = 1.0-step(.18,dots);
    float pulse = (1.0-step(.55,abs(offset))) * (0.57+0.43*bead);
    float fleck = (1.0-step(.48,abs(offset-2.55))) * bead * step(.54,lum);
    float alpha = (pulse + 0.52*fleck) * uOpacity * (0.46+0.54*lum);
    if (alpha < 0.002) discard;
    vec3 hue = mix(mix(ROSE,LILAC,w2*.54),JADE,uAuroraShift);
    hue = mix(hue,mix(GOLD,vec3(1.0,0.97,1.0),w1),0.26+0.56*bead);
    gl_FragColor = vec4(hue,clamp(alpha,0.0,0.94));
  }
`,xM=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
  }
`,yM=`
  uniform float uOpacity, uAuroraShift;
  varying vec2 vUv;
  ${Ut.palette}
  ${Kc}
  void main() {
    vec2 center = polarUV(vUv) - 0.5;
    vec2 dx = dFdx(vUv), dy = dFdy(vUv);
    float du = max(length(vec2(dx.x,dy.x))*2.0,0.00001);
    float dv = max(length(vec2(dx.y,dy.y))*2.0,0.00001);
    vec2 p = abs(floor(center / vec2(du,dv) + .5));
    float span = clamp(floor(.082/dv+.5),3.0,9.0);
    float arm = max(p.x,p.y), side = min(p.x,p.y);
    float jewel = step(p.x+p.y,floor(0.43*span));
    if (jewel<0.5 && (side>0.0 || arm>span)) discard;
    vec3 face = mix(ROSE,JADE,uAuroraShift);
    vec3 col = mix(face,GOLD,0.42*jewel);
    if (side == 0.0 && arm < 0.68*span) col = vec3(1.17,1.08,0.93);
    gl_FragColor = vec4(col,clamp(uOpacity*(1.0-0.55*arm/span),0.0,1.0));
  }
`,MM=`
  uniform float uTime, uProgress;
  uniform vec2 uGrid;
  attribute float aZOffset, aSpeed, aEnd, aSide;
  varying float vEnd, vFade;
  ${Ut.grid}
  void main() {
    float cycle = fract(aZOffset + uProgress*aSpeed*1.4 + uTime*aSpeed*0.18);
    float z = mix(-4.0,25.0,cycle);
    vec4 head = modelViewMatrix * vec4(position.xy,z,1.0);
    vec4 tail = modelViewMatrix * vec4(position.xy,z-(1.6+aSpeed*1.8),1.0);
    float nearZ = -0.105;
    float amount = clamp((head.z-nearZ)/max(head.z-tail.z,0.0001),0.0,1.0);
    vec4 h = projectionMatrix * mix(head,tail,amount);
    vec4 t = projectionMatrix * tail;
    vec2 grid = max(uGrid,vec2(1.0));
    vec2 delta = (h.xy/max(h.w,0.1)-t.xy/max(t.w,0.1))*grid;
    vec2 n = vec2(-delta.y,delta.x)*inversesqrt(max(dot(delta,delta),0.000001));
    vec4 clip = alignPolarPoint(mix(h,t,aEnd),grid,1.0);
    clip.xy += n*aSide*clip.w/grid;
    gl_Position = clip;
    vEnd = mix(amount,1.0,aEnd);
    vFade = smoothstep(0.0,0.18,cycle)*(1.0-smoothstep(0.80,1.0,cycle));
  }
`,bM=`
  uniform float uOpacity, uAuroraShift;
  varying float vEnd, vFade;
  ${Ut.palette}
  void main() {
    float section = floor(clamp(vEnd,0.0,1.0)*8.0)/8.0;
    float taper = 1.0-section;
    vec3 col = mix(mix(vec3(1.0,0.88,0.96),ROSE,section),mix(GOLD,JADE,section),uAuroraShift);
    gl_FragColor = vec4(col,taper*taper*vFade*uOpacity*0.64);
  }
`,SM=`
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uProgress;
  uniform float uOpacity;
  uniform float uAuroraShift;

  attribute vec3 aBurstPos;
  attribute vec3 aTreeGatherPos;
  attribute float aSize;
  attribute float aPhase;
  attribute float aTier;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vSpan;
  uniform vec2 uGrid;
  ${Ut.grid}
  ${Ut.palette}

  mat2 rot2(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    float expand = 1.0 - pow(max(1.0 - min(1.0, uProgress * 2.2), 0.0001), 2.1);
    float gather = smoothstep(0.48, 0.98, uProgress);

    vec3 center = vec3(0.0, 4.9, 2.0);
    vec3 outPos = center + aBurstPos * (0.28 + 0.72 * expand);
    vec3 pos = mix(outPos, aTreeGatherPos, gather);

    vec3 rel = pos - center;
    float spinAmt = (uProgress * 1.1 + uTime * 0.12) * (aTier > 1.5 ? 1.0 : 0.62);
    rel.xz = rot2(spinAmt) * rel.xz;
    pos = center + rel;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float dist = max(2.2, -mvPos.z);
    float twinkle = 0.56 + 0.44 * sin(uTime * (2.4 + fract(aPhase) * 3.2) + aPhase * 6.283);


    float projected = aSize * uPixelRatio * (84.0 / dist) * (0.60+0.40*expand);
    float span = 1.0;
    if (aTier < 0.5) span = projected > 8.2 ? 5.0 : 3.0;
    else if (aTier < 1.5) span = 2.0;
    else if (projected > 6.0 && twinkle > 0.78) span = 3.0;
    vSpan = span;
    gl_Position = alignPolarPoint(gl_Position,uGrid,span);
    gl_PointSize = 2.0*span;
    vec3 first = mix(vec3(1.0,0.94,0.98),mix(ROSE,LILAC,0.32),fract(aPhase*3.7));
    vec3 last = mix(JADE,LILAC,fract(aPhase*5.3));
    if (fract(aPhase*9.1)>0.78) last = GOLD;
    vColor = mix(first,last,uAuroraShift);
    float tierAlpha = aTier < 0.5 ? 0.96 : (aTier < 1.5 ? 0.42 : 0.86);
    float ndcR = length(gl_Position.xy/max(gl_Position.w,0.001));
    float centerSafe = mix(0.38,1.0,smoothstep(0.02,0.16,ndcR));
    vAlpha = twinkle*uOpacity*tierAlpha*centerSafe*smoothstep(0.0,0.12,uProgress)
           * (1.0-smoothstep(0.78,1.0,uProgress));
  }
`,wM=`
  varying vec3 vColor;
  varying float vAlpha, vSpan;
  void main() {
    vec2 p = abs(floor(gl_PointCoord*vSpan)-floor(vSpan*0.5));
    if (vSpan > 2.0 && min(p.x,p.y)>0.0) discard;
    float arm = vSpan > 2.0 ? max(p.x,p.y) : 0.0;
    float shape = 1.0-0.39*step(0.5,arm)-0.25*step(1.5,arm);
    vec3 col = mix(vColor,vec3(1.0,0.98,0.94),step(2.5,vSpan)*step(arm,0.1)*0.54);
    gl_FragColor = vec4(col,clamp(vAlpha*shape,0.0,0.93));
  }
`;class TM{group=new ae;vortexGroup=new ae;ribbonMaterials=[];energyRingMesh;energyRingMat;corePearlMesh;corePearlMat;streaksLines;streaksMat;bokehPoints;bokehMaterial;state={curtainIntensity:0,bokehProgress:0,bokehOpacity:0,auroraShift:0};constructor(t){const e=new mt(1,1);this.vortexGroup.position.set(0,4.9,0),this.group.add(this.vortexGroup),[{phase:0,widthBias:.88},{phase:Math.PI,widthBias:1.18}].forEach(({phase:_,widthBias:S},E)=>{const w=new Dt({name:"PolarSilk",vertexShader:pM,fragmentShader:mM,transparent:!0,depthTest:!1,depthWrite:!1,side:Ne,forceSinglePass:!0,blending:pe,uniforms:{uTime:{value:0},uIntensity:{value:0},uAuroraShift:{value:0},uPhase:{value:E*3.14159}}});this.ribbonMaterials.push(w);const P=fM(_,S,76,14),M=new bt(P,w);M.frustumCulled=!1,M.renderOrder=1,this.vortexGroup.add(M)}),this.energyRingMat=new Dt({name:"RippleBeads",vertexShader:vM,fragmentShader:_M,transparent:!0,depthTest:!1,depthWrite:!1,side:Ne,forceSinglePass:!0,blending:pe,uniforms:{uTime:{value:0},uProgress:{value:0},uOpacity:{value:0},uAuroraShift:{value:0}}}),this.energyRingMesh=new bt(gM(160),this.energyRingMat),this.energyRingMesh.position.set(0,4.9,7.8),this.energyRingMesh.frustumCulled=!1,this.energyRingMesh.renderOrder=2,this.group.add(this.energyRingMesh),this.corePearlMat=new Dt({name:"PearlGuide",vertexShader:xM,fragmentShader:yM,transparent:!0,depthTest:!1,depthWrite:!1,side:Ne,forceSinglePass:!0,blending:pe,uniforms:{uOpacity:{value:0},uAuroraShift:{value:0}}}),this.corePearlMesh=new bt(new je(2.6,2.6),this.corePearlMat),this.corePearlMesh.position.set(0,4.9,4.2),this.corePearlMesh.renderOrder=2,this.group.add(this.corePearlMesh);const n=86,r=new Float32Array(n*4*3),o=new Float32Array(n*4),a=new Float32Array(n*4),l=new Float32Array(n*4),c=new Float32Array(n*4),h=new Uint16Array(n*6);for(let _=0;_<n;_++){const S=Math.random()*Math.PI*2,E=1.3+Math.pow(Math.random(),.7)*8.2,w=Math.cos(S)*E*1.25,P=4.9+Math.sin(S)*E*.92,M=Math.random(),b=.55+Math.random()*.85,C=_*4;for(let L=0;L<4;++L){const D=C+L;r[D*3]=w,r[D*3+1]=P,o[D]=M,a[D]=b,l[D]=L<2?0:1,c[D]=L%2?1:-1}h.set([C,C+1,C+2,C+2,C+1,C+3],_*6)}const u=new ne;u.setAttribute("position",new Ct(r,3)),u.setAttribute("aZOffset",new Ct(o,1)),u.setAttribute("aSpeed",new Ct(a,1)),u.setAttribute("aEnd",new Ct(l,1)),u.setAttribute("aSide",new Ct(c,1)),u.setIndex(new Ct(h,1)),this.streaksMat=new Dt({name:"WarpFilaments",vertexShader:MM,fragmentShader:bM,side:Ne,forceSinglePass:!0,transparent:!0,depthTest:!1,depthWrite:!1,blending:pe,uniforms:{uGrid:{value:e},uTime:{value:0},uProgress:{value:0},uOpacity:{value:0},uAuroraShift:{value:0}}}),this.streaksLines=new bt(u,this.streaksMat),this.streaksLines.onBeforeRender=_=>mi(_,e),this.streaksLines.frustumCulled=!1,this.streaksLines.renderOrder=2,this.group.add(this.streaksLines);const d=480,m=new Float32Array(d*3),v=new Float32Array(d*3),g=new Float32Array(d*3),f=new Float32Array(d),p=new Float32Array(d),y=new Float32Array(d);for(let _=0;_<d;_++){const S=_*3,E=Math.random(),w=E<.18?0:E<.44?1:2;y[_]=w;const P=Math.random()*Math.PI*2,M=Math.acos(2*Math.random()-1),b=w<1.5?1.8:.9,C=w<1.5?9.4:8.2,L=b+Math.pow(Math.random(),.65)*C;v[S]=Math.sin(M)*Math.cos(P)*L*1.38,v[S+1]=Math.cos(M)*L*.86,v[S+2]=Math.sin(M)*Math.sin(P)*L*1.15;const D=Math.random(),U=3.55*Math.pow(1-D,.9)*(.35+.72*Math.random()),N=Math.random()*Math.PI*2;g[S]=Math.cos(N)*U,g[S+1]=.4+D*9,g[S+2]=Math.sin(N)*U,w<.5?f[_]=1.15+Math.random()*1:w<1.5?f[_]=1.05+Math.random()*1.2:f[_]=.56+Math.random()*.86,p[_]=Math.random()*Math.PI*2}const x=new ne;x.setAttribute("position",new Ct(m,3)),x.setAttribute("aBurstPos",new Ct(v,3)),x.setAttribute("aTreeGatherPos",new Ct(g,3)),x.setAttribute("aSize",new Ct(f,1)),x.setAttribute("aPhase",new Ct(p,1)),x.setAttribute("aTier",new Ct(y,1)),this.bokehMaterial=new Dt({name:"WarpSparks",vertexShader:SM,fragmentShader:wM,transparent:!0,depthTest:!1,depthWrite:!1,blending:pe,uniforms:{uGrid:{value:e},uTime:{value:0},uPixelRatio:{value:t},uProgress:{value:0},uOpacity:{value:0},uAuroraShift:{value:0}}}),this.bokehPoints=new Ai(x,this.bokehMaterial),this.bokehPoints.onBeforeRender=_=>mi(_,e),this.bokehPoints.frustumCulled=!1,this.bokehPoints.renderOrder=3,this.group.add(this.bokehPoints)}setAspect(t){}setPixelRatio(t){this.bokehMaterial.uniforms.uPixelRatio.value=t}update(t){const e=this.state.curtainIntensity>.003,i=this.state.bokehOpacity>.003&&this.state.bokehProgress>.001&&this.state.bokehProgress<.999;if(this.vortexGroup.visible=e,this.energyRingMesh.visible=e,this.corePearlMesh.visible=e,this.streaksLines.visible=e,e){const n=this.state.bokehProgress;this.vortexGroup.rotation.x=.08-n*.04,this.vortexGroup.rotation.y=-.14+n*.08,this.vortexGroup.rotation.z=-.25+n*1.65;const r=.85+Math.pow(n,1.35)*1.15;this.vortexGroup.scale.set(r,r,1),this.ribbonMaterials.forEach(c=>{c.uniforms.uTime.value=t,c.uniforms.uIntensity.value=this.state.curtainIntensity,c.uniforms.uAuroraShift.value=this.state.auroraShift});const o=.65+pt.smoothstep(n,0,.85)*3.2;this.energyRingMesh.scale.set(o*1.12,o,1),this.energyRingMesh.rotation.z=-n*.45;const a=pt.smoothstep(n,0,.12)*(1-pt.smoothstep(n,.62,.94));this.energyRingMat.uniforms.uTime.value=t,this.energyRingMat.uniforms.uProgress.value=n,this.energyRingMat.uniforms.uOpacity.value=this.state.curtainIntensity*a,this.energyRingMat.uniforms.uAuroraShift.value=this.state.auroraShift;const l=1-pt.smoothstep(n,.5,.88);this.corePearlMat.uniforms.uOpacity.value=this.state.curtainIntensity*l,this.corePearlMat.uniforms.uAuroraShift.value=this.state.auroraShift,this.streaksMat.uniforms.uTime.value=t,this.streaksMat.uniforms.uProgress.value=n,this.streaksMat.uniforms.uOpacity.value=this.state.curtainIntensity*(1-pt.smoothstep(n,.6,.95)),this.streaksMat.uniforms.uAuroraShift.value=this.state.auroraShift}this.bokehPoints.visible=i,i&&(this.bokehMaterial.uniforms.uTime.value=t,this.bokehMaterial.uniforms.uProgress.value=this.state.bokehProgress,this.bokehMaterial.uniforms.uOpacity.value=this.state.bokehOpacity,this.bokehMaterial.uniforms.uAuroraShift.value=this.state.auroraShift)}}const Zc=`
 uniform float uTime,uReveal,uDissolve,uPose,uHandReach,uStride;
 mat2 bend(float a){
   float c=cos(a),s=sin(a);
   return mat2(c,s,-s,c);
 }
 vec3 ride(vec3 p,float part){
    float w=clamp(uStride,0.,1.)*smoothstep(0.,.42,uPose);
    float slide=smoothstep(1.,1.72,uPose);
    // A slightly elastic four-beat canter. One clock for the body,
    // hinged legs, surface flecks and the eventual firefly release.
    float tau=6.2831853;
    float cycle=uTime*2.14+.024*sin(2.6*uTime);
    float beat=cycle*tau;
    float lift=.5+.5*cos(beat+.84);
    float bounce=(.023+.074*lift*lift+.014*sin(2.*beat))*(1.-.33*slide);
    float pitch=(.068*sin(beat-.32)+.018*sin(2.*beat))*(1.-.33*slide);
    bool lower=part>6.5;
    if(lower || (part>.5 && part<4.5)){
      float leg=part-(lower?6.:0.);
      bool front=leg<2.5;
      // Hind pair pushes off before the leading and trailing forefeet.
      float delay=leg<1.5?.43:(leg<2.5?.558:(leg<3.5?.0:.143));
      float ph=fract(cycle-delay);
      float swing=-cos(tau*ph)*(front?.55:.53);
      float fold=smoothstep(.38,.64,ph)*(1.-smoothstep(.67,.94,ph));
      // Bias the fore and hind arcs outward. In the gathered phase,
      // the two folded hooves on the same side still clear each other.
      float stride=swing+(front?-.21:.21)+(front?-.61:.44)*fold;
      float upperAngle=mix(stride,.50*stride+(front?-.32:.28),slide);
      float kneeAngle=(front?1.03:-.89)*fold*(1.-.32*slide);
      vec2 hip=vec2(.39,front?.23:-.24);
      vec2 knee=vec2(.235,hip.y);
      if(lower)p.yz=knee+bend(w*kneeAngle)*(p.yz-knee);
      p.yz=hip+bend(w*upperAngle)*(p.yz-hip);
    }else if(part>5.5){
      float reach=clamp(uHandReach,0.,1.);
      p.yz+=vec2(.034,.083)*reach*smoothstep(.91,1.15,p.y);
    }else if(part>4.5){
      p.x+=sin(10.*uTime-8.*p.z)*(.009+.012*w);
    }
    // The parent tracks the true slope of the spiral. Add only the stride
    // pitch locally. Ease out at the raised hand to keep the orb anchored.
    float follow=w*(1.-smoothstep(.87,1.18,p.y)*step(5.5,part)*(1.-step(6.5,part)));
    vec2 centre=vec2(.46,0.);
    p.yz=centre+bend(pitch*follow)*(p.yz-centre);
    p.y+=bounce*follow;
    return p;
 }

 float releaseAt(float y,float seed){
    float delay=clamp(y/1.25,0.,1.)*.38+seed*.22;
    return smoothstep(delay,min(.99,delay+.44),clamp(uDissolve,0.,1.));
 }
`,EM=`
  ${Zc}
  attribute vec3 aTint;
  attribute float aPiece;
  varying vec3 vTint;
  varying float vHeight;
  void main(){
    vec3 p=ride(position,aPiece);
    float light=dot(normalMatrix*normal,vec3(-.54,.72,.43));
    vTint=aTint*(.70+.17*step(-.2,light)+.14*step(.25,light)+.10*step(.61,light));
    vHeight=position.y;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`,AM=`
  ${Zc}
  ${Ut.bayer}
  varying vec3 vTint;
  varying float vHeight;
  void main(){
    float threshold=.5+bayer4(floor(gl_FragCoord.xy*.5));
    float vis=smoothstep(.52,.97,uReveal)*(1.-smoothstep(.0,.16,releaseAt(vHeight,threshold)));
    if(vis<threshold)discard;
    gl_FragColor=vec4(vTint,1.);
  }
`,CM=`
  ${Zc}
  ${Ut.grid}
  ${Ut.palette}
  uniform vec2 uGrid;
  uniform float uPixelRatio;
  attribute float aPart,aSeed;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha,vSpan;
  void main(){
    vec3 pos=ride(position,aPart);
    float rev=clamp(uReveal,0.,1.);
    float disperse=1.-rev;
    float scatter=disperse*disperse;
    float a=disperse*(4.2+aSeed*3.5);
    pos.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*pos.xz*(1.+scatter*(1.4+aSeed*1.1));
    pos.xz+=vec2(sin(aSeed*25.+uTime*3.),cos(aSeed*19.+uTime*2.6))*scatter*.35;
    pos.y+=scatter*(.45+aSeed*.95);
    float t=releaseAt(position.y,aSeed);
    float spiral=t*(2.6+aSeed*2.8)+aSeed*6.2831;
    float wind=t*(.18+aSeed*.48)+t*t*.55;
    pos.x+=cos(spiral)*wind+sin(uTime*2.8+aSeed*14.)*t*.14;
    pos.z+=sin(spiral)*wind*.72-t*t*.42;
    pos.y+=t*(.55+aSeed*.75)+t*t*(1.25+aSeed*1.15);
    vec4 mv=modelViewMatrix*vec4(pos,1.);
    float blink=.65+.35*sin(uTime*13.+aSeed*40.);
    float glitter=step(.975,aSeed)*step(.7,blink);
    vSpan=1.+2.*glitter*step(.5,uPixelRatio);
    gl_PointSize=2.*vSpan;
    gl_Position=alignPolarPoint(projectionMatrix*mv,uGrid,vSpan);
    vec3 magic=aSeed<.40?GOLD:(aSeed<.74?JADE:ROSE);
    float loose=max(1.-smoothstep(.40,.94,rev),smoothstep(.005,.21,t));
    vColor=mix(aColor,magic,loose);
    vAlpha=(.48*loose+.31*glitter)*blink*smoothstep(0.,.35,rev)*(1.-smoothstep(.36,1.,t));
  }
`,PM=`
  varying vec3 vColor;
  varying float vAlpha,vSpan;
  void main(){
    vec2 p=abs(floor(gl_PointCoord*vSpan)-floor(vSpan*.5));
    if(vAlpha<.004 || min(p.x,p.y)>.5)discard;
    gl_FragColor=vec4(vColor,vAlpha);
  }
`;function RM(){const s=new ji,t=[],e=[],i=[],n=[];let r=427;const o=()=>(r=Math.imul(r,1664525)+1013904223>>>0)/4294967296,a=(x,_,S,E,w,P,M,b=0)=>{s.box(x*.01,_*.01,S*.01,E*.01,w*.01,P*.01,M,b);const C=new ft(M).convertLinearToSRGB(),L=[E,w,P];for(let D=0;D<3;D++){const U=(D+1)%3,N=(D+2)%3,B=Math.max(1,Math.round(L[U]*L[N]/21));for(let G=0;G<B*2;G++){const F=[x,_,S];F[D]+=(G%2===0?.501:-.501)*L[D],F[U]+=(o()-.5)*L[U],F[N]+=(o()-.5)*L[N],t.push(F[0]*.01,F[1]*.01,F[2]*.01),e.push(C.r,C.g,C.b),i.push(b),n.push(o())}}},l="#ae5537",c="#d77a47",h="#ffe3b3",u="#fff2d7",d="#f6b748",m="#fff2a0",v="#332339",g="#d72e4a",f="#8d1c43",p="#48bbb1";a(0,42,-1,32,24,66,l),a(0,46,-2,30,21,57,c),a(0,32,-1,24,10,52,h),a(0,45,-31,26,19,13,c),a(0,51,-39,12,10,10,h),a(0,56,-44,8,6,7,u),a(0,55,-5,35,9,35,f),a(0,51,-6,36,3,33,d),a(0,64,25,22,32,19,c),a(0,59,34,14,21,6,h),a(0,65,27,26,7,24,g),a(0,61,40,7,7,5,d),a(0,59,43,3,2,2,v),a(0,81,36,29,23,29,c),a(0,87,34,24,15,25,l),a(0,76,51,22,12,16,h),a(0,80,59,12,9,8,"#ff3659"),a(-2,82,63,5,3,1,"#ffb593");for(const x of[-1,1]){a(x*14.5,83,43,2,8,5,v),a(x*15.6,85,44,1,2,2,u),a(x*9,83,51,4,7,2,v),a(x*9,85,52,2,2,1,u),a(x*15,78,42,1,3,7,"#ff9976"),a(x*16,91,29,10,9,8,c),a(x*21,95,28,7,7,7,l),a(x*17,92,33,7,4,2,"#ffb899");for(let _=0;_<3;_++)a(x*16,44+_%2*4,-29+_*5,2,2,3,h);a(x*9,97,37,4,13,4,d),a(x*14,102,37,13,4,4,d),a(x*20,107,37,4,13,4,d),a(x*25,110,37,12,4,4,d),a(x*30,116,37,4,14,4,d),a(x*30,124,37,4,4,4,m),a(x*20,115,37,4,5,4,m),a(x*12,107,37,3,8,3,m),a(x*20,104,43,3,4,11,d),a(x*20,108,48,3,7,3,m);for(const _ of[!0,!1]){const S=_?23:-24,E=(_?1:3)+(x>0?1:0);a(x*11,32,S,10,21,11,l,E),a(x*11,16,S,7,21,8,c,E+6),a(x*11,6,S,8,8,9,h,E+6),a(x*11,4-6/1.22,S+1,10,8,13,v,E+6)}}a(0,73,-8,31,30,26,g),a(0,62,-8,33,6,28,u),a(0,70,-8,33,5,28,v),a(0,70,7,8,6,3,d),a(0,81,-8,27,17,25,g),a(0,82,-23,25,18,8,f,5),a(0,76,-27,24,6,4,g,5),a(0,90,-8,30,8,27,p),a(0,102,-7,35,28,31,"#ffbf96"),a(0,101,-19,37,24,11,u),a(0,95,-6,38,12,33,u),a(0,92,10,27,13,9,u),a(0,85,11,17,6,7,h),a(0,99,12,8,6,7,"#fa896d");for(const x of[-1,1])a(x*8,104,9,4,6,2,v),a(x*8,105,10,2,2,1,u),a(x*11,109,9,8,2,2,u),a(x*17.6,104,4,2,6,4,v),a(x*18.8,105,5,1,2,2,u),a(x*19.4,98,5,1,3,5,"#f77b75"),a(x*17,106,-11,4,12,9,u),a(x*17,57,-6,10,14,16,g),a(x*20,48,-4,10,9,14,v),a(x*20,52,-5,10,3,14,h);a(0,114,-7,41,8,36,u),a(0,122,-8,35,10,32,g),a(0,129,-12,26,7,23,g),a(0,133,-21,17,6,19,g,5),a(0,129,-30,11,8,10,f,5),a(0,123,-34,12,12,12,u,5),a(-18,80,1,10,11,23,g),a(-17,79,13,11,12,6,u),a(-16,79,20,10,10,10,f),a(-15,75,27,3,4,12,d),a(18,86,4,11,15,21,g,6),a(18,96,15,11,17,12,g,6),a(18,107,20,12,8,12,u,6),a(18,115,23,11,11,10,f,6),a(13,114,25,5,6,5,g,6);const y=new ne;return y.setAttribute("position",new kt(t,3)),y.setAttribute("aColor",new kt(e,3)),y.setAttribute("aPart",new kt(i,1)),y.setAttribute("aSeed",new kt(n,1)),{body:s.geometry(),sparks:y}}class DM{points;material;constructor(t){const{body:e,sparks:i}=RM(),n=new mt(1,1),r={uGrid:{value:n},uTime:{value:0},uPixelRatio:{value:t},uReveal:{value:0},uDissolve:{value:0},uPose:{value:0},uStride:{value:1},uHandReach:{value:0}};this.material=new Dt({name:"FireflyCourier",vertexShader:CM,fragmentShader:PM,uniforms:r,transparent:!0,depthWrite:!1,depthTest:!0,blending:pe}),this.points=new Ai(i,this.material),this.points.frustumCulled=!1,this.points.renderOrder=4,this.points.onBeforeRender=a=>mi(a,n);const o=new bt(e,new Dt({name:"StagAndRider",uniforms:r,vertexShader:EM,fragmentShader:AM,depthWrite:!0,depthTest:!0}));o.frustumCulled=!1,o.renderOrder=4,this.points.add(o)}setPixelRatio(t){this.material.uniforms.uPixelRatio.value=t}setReveal(t){this.material.uniforms.uReveal.value=t}setDissolve(t){this.material.uniforms.uDissolve.value=t}setPose(t){this.material.uniforms.uPose.value=t}setHandReach(t){this.material.uniforms.uHandReach.value=t}update(t){this.material.uniforms.uTime.value=t}}class Nn extends ji{put(t,e,i,n,r,o,a,l=0){this.box(t*.01,e*.01,i*.01,n*.01,r*.01,o*.01,a,l)}}const Af="#243760",Tr="#131b37",Cf="#3f5889",ci="#f7ca75",In="#fff1ce",Wa="#ffd0ab",LM="#ff9687",tr="#ba3057",uc="#8a254d",Pf="#eea29d",Ou="#ffd0b8",Uu="#be6878",Nr="#422538";function Fu(){return new Dt({name:"WinterWool",transparent:!0,depthWrite:!1,uniforms:{uOpacity:{value:0},uTime:{value:0}},vertexShader:`
     ${pr.vertex}
     attribute vec3 aTint;
     attribute float aPiece;
     uniform float uTime;
     varying vec3 vColor;
     varying float vFlame;
     void main(){
       placeLight(position,normal);
       vFlame=step(.5,aPiece);
       vec3 n=normalMatrix*normal;
       float a=dot(n,vec3(-.46,.67,.57));
       float light=.72+.12*step(-.30,a)+.15*step(.11,a)+.09*step(.58,a);
       vec3 edge=vec3(.025,.044,.079)*step(.52,-n.x);
       vColor=aTint*light+edge;
       if(aPiece>.5)vColor=aTint*(1.075+.062*sin(uTime*3.6)+.031*sin(uTime*8.2+.52));
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }
   `,fragmentShader:`
      varying vec3 vColor;
      uniform float uOpacity;
      ${pr.fragment}
      varying float vFlame;
      void main(){
        vec3 c=frostLight(vColor,1.);
        // Preserve the lamp centre without letting it light itself twice.
        c=mix(c,satin(vColor,.86,1.08),vFlame);
        gl_FragColor=vec4(c,clamp(uOpacity,0.,1.));
      }
   `})}function IM(s,t){const e=t?116:121,i=t?"#673338":"#251f32",n=t?"#40202c":"#19182a",r=t?"#924933":"#483449",o=t?"#c27649":"#73505b";s.put(0,e,0,37,29,32,Wa),s.put(0,e-12,0,32,11,30,Wa),s.put(0,e-17,0,23,4,25,Wa);for(const a of[-1,1])s.put(a*19,e-3,-1,5,10,10,"#f3a184"),s.put(a*8,e-3,16.7,4.6,7.5,2,n),s.put(a*8,e-5,17.8,3.8,2.1,.6,"#7d3c39"),s.put(a*8-.6,e-1,18,2,2.3,1,"#fff7d8"),s.put(a*9,e+3.7,16.8,6,1.7,1.3,i),t&&s.put(a*10.6,e+.1,17.3,2,1.8,1.4,n),s.put(a*13,e-8.5,16.45,6.4,3,1.35,LM),s.put(a*14,e-8,17.2,2,1,.5,"#ffc5a8");s.put(0,e-10.5,16.6,4,1.6,1.5,"#a34951");for(const a of[-1,1])s.put(2*a,e-9.6,16.7,1.4,1.3,1.4,"#a34951");s.put(0,e+7,-9,43,29,25,n),s.put(0,e+14,0,44,13,36,i),s.put(0,e+20,-1,36,7,30,i),s.put(0,e+24,-2,25,4,21,r);for(const a of[-1,1])s.put(19*a,e+5,7.6,6,18,18,i),s.put(18*a,e,12,4,13,7,n),s.put(21*a,e+8,10,3,9,9,r);if(t){for(let a=-4;a<=4;a++){const l=[7,9,10,8,13][Math.abs(a)];s.put(a*4,e+14-l/2,18,4,l,4,i),s.put(a*4,e+12-a%2,20.2,3,2,1,r)}s.put(0,e-14,-15,43,45,13,n);for(let a=-4;a<=4;a++){const l=48+Math.cos(a*2.8)*5;s.put(a*4.65,e+10-l/2,-21,4.7,l,5,a%2?i:r),s.put(a*4.65,e-12-a%3,-23.8,2,11,1,a%2?r:o),s.put(a*4.65,e+10-l,-19,4.65,5,8,i)}for(const a of[-1,1])s.put(a*20,e-15,-5,8,44,24,i),s.put(a*22,e-20,0,5,27,16,r),s.put(a*17.7,e-10,15,5.5,29,6,i),s.put(a*16,e-27,15,6,14,7,r),s.put(a*14,e-36,14,6,7,6,i),s.put(a*18,e-17,18.1,2,8,1,o);s.put(0,e+17,-1,44,6,42,uc),s.put(2,e+21,-1,49,7,43,tr),s.put(4,e+26,-2,42,6,38,"#da3e63"),s.put(6,e+30,-2,31,4,30,"#ec5572"),s.put(8,e+33,-4,7,4,7,uc),s.put(8,e+36,-4,5,3,5,tr),s.put(-7,e+27,17.6,14,2,1,"#ff8d8d"),s.put(17,e+20,21,3,10,2,ci),s.put(17,e+20,21,9,3,2,ci),s.put(17,e+20,22.4,3,3,1,In)}else{for(const[a,l,c,h,u]of[[-9,15,24,10,i],[-12,10,17,9,i],[-14,6,10,7,i],[-4,11,10,8,i],[0,8,8,6,i],[2,5,5,5,i],[1,2,5,3,i],[-1,1,3,2,i],[12,14,15,10,n],[14,10,12,7,n],[17,6,6,6,n],[-9,17,12,2,r],[-15,14,7,2,r],[-4,15,5,2,o],[0,11,3,2,r],[13,16,7,2,r],[17,13,5,2,r]])s.put(a,e+l,u===r||u===o?21:18.5,c,h,u===r||u===o?1.4:4,u);s.put(6,e+19,17,3,6,4,n),s.put(0,e-4,-14,36,15,11,n);for(let a=-3;a<=3;a++)s.put(a*5.4,e-6+Math.cos(a*2)*2,-18,5.4,13,5,i),s.put(a*5.4,e+9,-21.6,5,3,1.4,a%2?r:i)}}function Nu(s){const t=new Nn,e=s?Pf:Af,i=s?Ou:Cf,n=s?Uu:Tr,r=s?84:89;for(const o of[-1,1])t.put(8*o,25,0,11,38,13,s?"#76465a":Tr),t.put(8*o,8,1,13,14,17,Nr),t.put(8*o,5,5,13,9,15,Nr),t.put(8*o,1.4,3,14,2.8,21,"#22192e"),t.put(8*o,14,1,13.25,4,17.25,s?In:"#494660"),t.put(8*o,10,10,8,2,1,"#ae6960");t.put(0,42,0,36,14,24,n),t.put(0,(r+40)/2,0,32,r-40,23,e),t.put(0,46,0,36,19,26,e),t.put(0,r-5,0,33,12,23,e),t.put(0,37,0,36,3,26.4,s?Ou:Tr),t.put(0,r+10,0,14,23,14,Wa),t.put(0,r+4,0,22,10,19,In),t.put(0,r+8,0,23,4,20,"#ffe3bb"),t.put(0,r-5,11,15,16,4,In);for(let o=-2;o<=2;o++)t.put(o*3,r-4,13,1.4,14,1.6,"#e5bc9f");for(const o of[-1,1]){for(let a=0;a<4;a++)t.put(o*(11-a*2),r-a*3,13.5,7,5,3,s?In:i);t.put(o*12,51,13,7,3,2,n),t.put(o*12,52,14,7,2,1,i),t.put(o*14,63,-12,2,26,2,i)}if(s){t.put(0,58,0,35,5,25,Uu),t.put(0,58,13.4,8,6,2,ci),t.put(0,58,14.6,4,3,1,tr),t.put(0,60,-14,8,7,4,tr);for(const o of[-1,1])t.put(o*6,60,-14,7,9,4,uc),t.put(o*4,51,-14,4,13,3,tr);for(const o of[45,67,74])t.put(.5,o,13.6,3,3,2,ci);t.put(0,37,0,38,4,27,In)}else{t.put(0,60,13.3,1.2,40,1.4,Tr);for(const o of[-1,1])for(const a of[49,60,71])t.put(o*6,a,14,4,4,2,"#ae7441"),t.put(o*6-.5,a+.6,15,2.5,2,1.3,ci);t.put(0,91,0,30,8,28.6,"#a82c4b"),t.put(0,94,0,28,4,29,"#e15555"),t.put(-10,82,15,7,18,4,"#b1354d"),t.put(-10,75,17,7,2,1.1,ci),t.put(0,57,-13,32,4,3,Tr);for(const o of[-1,1])t.put(o*10,57,-15,3,3,1,ci)}return IM(t,s),t}function OM(){const s=new Nn;s.put(0,-20,0,14,4,13,Nr),s.put(0,-18,0,15,2,14,ci),s.put(0,-12,0,11,11,11,"#ffd056",1),s.put(0,-12,0,5,8,12,"#fff1ac",1);for(const t of[-1,1])for(const e of[-1,1])s.put(5.6*t,-12,5.6*e,1.5,12,1.5,"#9e5b34");s.put(0,-6,0,16,2.5,14,Nr),s.put(0,-4,0,11,2,11,ci),s.put(0,-2,0,5,3,6,Nr);for(const t of[-1,1])s.put(5*t,1,0,1.5,8,2,ci);return s.put(0,5,0,11,1.6,2,ci),s}class Da{constructor(t,e,i,n){this.girl=i,this.side=n;const r=i?Pf:Af,o=new Nn,a=new Nn,l=new Nn,c=new Nn;o.put(0,50,0,11,119,12,r),a.put(0,47,0,10,112,11,r),a.put(0,86,0,11,25,12,i?In:Cf),a.put(0,80,5.6,3,13,1,ci),l.put(0,0,0,8.6,9,9,i?tr:"#b6364a"),l.put(-n*4,1.3,3,4,5,5,i?"#e25a6e":"#e46051"),c.put(0,5,0,3.9,11,4,"#e45949"),this.upper=new bt(o.geometry(),e),this.lower=new bt(a.geometry(),e),this.glove=new bt(l.geometry(),e),this.pointer=new bt(c.geometry(),e),this.pointer.visible=!1,t.add(this.upper,this.lower,this.glove),!i&&n<0&&t.add(this.pointer)}upper;lower;glove;pointer;shoulder=new I;elbow=new I;end=new I;axis=new I(0,1,0);dir=new I;segment(t,e,i){this.dir.subVectors(i,e),t.position.copy(e),t.scale.y=Math.max(.001,this.dir.length()),t.quaternion.setFromUnitVectors(this.axis,this.dir.normalize())}solve(t,e,i,n,r,o){const a=this.side,l=this.girl?a<0:a>0,c=this.shoulder.set(a*(this.girl?.148:.168),this.girl?.84:.885,.01);c.applyQuaternion(t.quaternion).add(t.position);const h=this.end;l?h.set(-a*.025,.535+e,.092+this.girlOffset()):this.girl?(h.set(.5,.51+e,.055),h.y+=.327*r,h.x+=.066*r,h.z+=.155*r):(h.set(-.52,.53+e,.071),h.x+=.174*i-.042*n-.265*o-.126*Math.sin(o*Math.PI),h.y+=.548*i+.055*n+.72*o,h.z+=.149*i+.15*n+.134*o),this.elbow.lerpVectors(c,h,.5),this.elbow.x+=a*(l?.011:.032),this.elbow.z+=l?.004:-.035,!l&&this.girl?(this.elbow.y-=.076*r,this.elbow.x+=.024*r):l||(this.elbow.x-=.076*i+.156*o,this.elbow.y-=.112*i,this.elbow.z+=.092*i+.057*o),this.segment(this.upper,c,this.elbow),this.segment(this.lower,this.elbow,h),this.glove.position.copy(h),!l&&!this.girl&&(this.pointer.visible=o>.18,this.pointer.scale.y=o,this.pointer.position.copy(h),this.pointer.quaternion.copy(this.lower.quaternion))}girlOffset(){return this.girl?.009:0}}const UM=`
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`,Qr=`
 varying vec2 vUv;
 vec2 localPixel(){
   vec2 d=1.-mod(gl_FragCoord.xy,2.);
   return (vUv+dFdx(vUv)*d.x+dFdy(vUv)*d.y-.5)*2.;
 }
`,FM=`
  ${Qr}
  ${Ut.bayer}
  uniform float uOpacity,uTime;
  void main(){
    vec2 p=localPixel();
    float r2=dot(p,p);
    float wick=.93+.06*sin(uTime*3.6)+.031*sin(uTime*8.2+.52);
    float light=exp(-4.6*r2)*(1.-smoothstep(.65,1.,r2));
    float a=polarBands(light,14.,bayer4(gl_FragCoord.xy*.5),.53);
    gl_FragColor=vec4(1.,.544,.153,a*.086*wick*uOpacity);
  }
`,NM=`
 ${Qr}
 uniform float uProgress,uOpacity;
 void main(){
    vec2 p=localPixel();
    float r=length(p);
    float width=clamp(2.*length(dFdx(vUv)),.009,.047);
    float w=0.;
    for(int i=0;i<3;i++){
       float t=uProgress*1.28-float(i)*.14;
       float arc=step(abs(r-.09-.83*t),width)*step(.0,t);
       w+=arc*(1.-smoothstep(.35,1.,t));
    }
    float fade=.44+.56*smoothstep(-.18,.25,p.x+p.y);
    if(w*uOpacity<.002)discard;
    gl_FragColor=vec4(mix(vec3(1.,.82,.49),vec3(.47,.98,1.),r),min(1.,w*uOpacity*fade));
 }
`,BM=`
 ${Qr}
 uniform float uTime,uOpacity;
 void main(){
    vec2 p=floor(localPixel()*9.+.5);
    float x=abs(p.x);
    if(p.y>2.||p.y< -2.||x>min(3.,p.y+2.)||(p.y==2.&&x!=1.&&x!=2.))discard;
    gl_FragColor=vec4(1.,.27,.41,uOpacity*(.82+.18*sin(uTime*2.6)));
 }
`,zM=`
 ${Qr}
 ${Ut.bayer}
 uniform float uTime,uOpacity;
 void main(){
   vec2 p=localPixel();
   float r=length(p);
   float k=polarBands(1.-smoothstep(.17,.90,r),7.,bayer4(gl_FragCoord.xy*.5),.82);
   float rim=step(abs(r-.72),.012)*(.73+.27*sin(uTime*2.));
   gl_FragColor=vec4(.95,.73,.53,uOpacity*(.025*k+.023*rim));
 }
`,kM=`
 ${Qr}
 uniform float uOpacity,uTime;
 void main(){
   vec2 p=abs(floor(localPixel()*36.+.5));
   float a=max(p.x,p.y),b=min(p.x,p.y);
   float star=step(b,.1)*max(0.,1.-a/30.);
   float diag=step(abs(p.x-p.y),.1)*max(0.,1.-a/12.);
   float r=length(p);
   float ring=step(abs(r-17.-sin(uTime*3.)*2.),.7);
   float value=max(star,diag)+ring*.52+step(a+b,9.)*.5;
   gl_FragColor=vec4(1.,.88,.61,min(1.,value*uOpacity));
 }
`,GM=`
 ${Ut.grid}
 uniform vec2 uGrid;
 uniform float uPixelRatio;
 attribute float aSize,aFrac;
 varying float vSpan,vFrac;
 void main(){
   vec4 mv=modelViewMatrix*vec4(position,1.);
   vSpan=1.+2.*step(2.58,aSize*uPixelRatio);
   vFrac=aFrac;
   gl_Position=alignPolarPoint(projectionMatrix*mv,uGrid,vSpan);
   gl_PointSize=2.*vSpan;
 }
`,HM=`
 uniform float uOpacity,uSliding;
 varying float vSpan,vFrac;
 void main(){
    vec2 p=abs(floor(gl_PointCoord*vSpan)-floor(vSpan*.5));
    if(min(p.x,p.y)>.5)discard;
    vec3 c=mix(vec3(1.,.82,.44),vec3(.46,.97,.98),uSliding);
    gl_FragColor=vec4(c,uOpacity*(.15+.53*vFrac*vFrac));
 }
`;function Er(s,t){return new Dt({name:"WinterGlow"+t,vertexShader:UM,fragmentShader:s,transparent:!0,depthTest:!1,depthWrite:!1,blending:pe,uniforms:{uTime:{value:0},uOpacity:{value:0},uProgress:{value:0}}})}function fn(s,t,e,i){const a=s*Math.PI*2*5.5+t,l=3.45*Math.pow(Math.max(.04,1-s*.94),.92)+.22,c=-.22*(1-Math.abs(Math.sin(a*3.5)))*(1-s*.65),h=a-e,u=.62+s*(9.05-.55)+c;return i.set(Math.cos(h)*l,u,Math.sin(h)*l),i}class VM{group=new ae;coupleGroup=new ae;boyGroup=new ae;girlGroup=new ae;girlOuterArm=new ae;boyOuterArm=new ae;clearingGlowMat;handHeartMat;handHeartPlane;whistleWaveMat;whistleWavePlane;coupleSpotLight;courierGroup=new ae;particleCourier;carriedOrbGroup=new ae;carriedOrbRimMat;carriedOrbCoreGem;carriedOrbGalaxy;carriedOrbBloomMat;carriedOrbPlane;trailPoints;trailPositions;trailMat;trailHistory=[];trailLen=58;isCoupleUnlocked=!1;isFetching=!1;coupleReveal=0;courierReveal=0;courierDissolve=0;courierPoseVal=0;santaHandReachVal=0;courierPose="idle";girlReceiveAmount=0;boyWhistleAmount=0;boyLookUpAmount=0;finalePointTarget=0;finalePointAmount=0;summonCourierPos=new I(1.42,.08,2.55);girlReceiveWorldPos=new I(.58,.88,2.96);santaLocalHandOffset=new I(.18,1.18,.24);tmpVecA=new I;tmpVecB=new I;tmpVecC=new I;tmpHandWorld=new I;wool=Fu();sleeves;lantern;lampPool;strideWeight=0;grid=new mt(1,1);constructor(t,e){this.coupleGroup.position.set(0,.04,2.75),this.coupleGroup.visible=!1,this.group.add(this.coupleGroup),this.boyGroup.position.set(-.29,0,0),this.girlGroup.position.set(.29,0,0),this.boyOuterArm.position.set(-.168,.885,.01),this.girlOuterArm.position.set(.148,.84,.01),this.boyGroup.add(new bt(Nu(!1).geometry(),this.wool),this.boyOuterArm),this.girlGroup.add(new bt(Nu(!0).geometry(),this.wool),this.girlOuterArm),this.coupleGroup.add(this.boyGroup,this.girlGroup),this.sleeves=[new Da(this.coupleGroup,this.wool,!1,-1),new Da(this.coupleGroup,this.wool,!1,1),new Da(this.coupleGroup,this.wool,!0,-1),new Da(this.coupleGroup,this.wool,!0,1)],this.lantern=new bt(OM().geometry(),this.wool);const i=1.15;this.lantern.scale.setScalar(i),this.lantern.position.set(-.79,-.02+.22*i,2.98),this.lantern.visible=!1,this.group.add(this.lantern);const n=Er(FM,3);n.depthTest=!0,this.lampPool=new bt(new je(1.38,1.38),n),this.lampPool.position.set(this.lantern.position.x,-.014,this.lantern.position.z),this.lampPool.rotation.x=-Math.PI/2,this.lampPool.renderOrder=3,this.lampPool.visible=!1,this.group.add(this.lampPool),this.coupleSpotLight=new pd("#ffdca8",0,6.2,1.6),this.coupleSpotLight.position.set(0,2.35,2.25),this.coupleGroup.add(this.coupleSpotLight),this.handHeartMat=Er(BM,4),this.handHeartPlane=new bt(new je(.29,.29),this.handHeartMat),this.handHeartPlane.position.set(0,.655,.14),this.handHeartPlane.renderOrder=4,this.coupleGroup.add(this.handHeartPlane),this.clearingGlowMat=Er(zM,1);const r=new bt(new je(3.2,3.2),this.clearingGlowMat);r.rotation.x=-Math.PI/2,r.position.set(0,.03,.02),r.renderOrder=1,this.coupleGroup.add(r),this.whistleWaveMat=Er(NM,6),this.whistleWavePlane=new bt(new je(1.75,1.75),this.whistleWaveMat),this.whistleWavePlane.position.set(.018,1.105,.245),this.whistleWavePlane.renderOrder=6,this.boyGroup.add(this.whistleWavePlane),this.particleCourier=new DM(e),this.courierGroup.add(this.particleCourier.points),this.courierGroup.position.copy(this.summonCourierPos),this.courierGroup.scale.setScalar(1.22),this.courierGroup.visible=!1,this.courierGroup.renderOrder=4,this.group.add(this.courierGroup),this.carriedOrbGroup.visible=!1,this.carriedOrbGroup.renderOrder=5;const o=new Ac(.137,.137,.16,8,1,!0);this.carriedOrbRimMat=new Dt({name:"MemoryPrism",transparent:!0,depthWrite:!1,uniforms:{uTime:{value:0}},vertexShader:`
        varying vec3 vN;
        void main(){ vN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
      `,fragmentShader:`
        uniform float uTime;
        varying vec3 vN;
        void main(){
          float rim=1.-abs(vN.z);
          float k=floor((.5+.5*sin(uTime*2.+vN.x*3.))*4.)*.25;
          gl_FragColor=vec4(mix(vec3(.26,.85,.97),vec3(.77,.45,1.),k),.29+.53*rim);
        }
      `});const a=new bt(o,this.carriedOrbRimMat);a.renderOrder=4;const l=new Nn,c=new Nn;for(const f of[-1,1])l.put(0,8*f,0,25,1.5,25,ci),l.put(0,10*f,0,18,3,18,"#429dcf"),l.put(0,12*f,0,11,2,11,ci),l.put(0,14*f,0,5,3,5,In);for(let f=-3;f<=3;f++){const p=f===0?15:Math.abs(f)===1?7:2;c.put(0,2.4*f,0,p,2.4,2.4,"#fff2bb",1),p>2&&c.put(0,2.4*f,0,2.3,2.4,p,"#adfff7",1)}const h=Fu();h.uniforms.uOpacity.value=1,h.transparent=!1,h.depthWrite=!0,this.carriedOrbCoreGem=new bt(c.geometry(),h),this.carriedOrbGroup.add(a,this.carriedOrbCoreGem,new bt(l.geometry(),h));const u=new ne,d=[];for(let f=0;f<40;f++){const p=.032+Math.random()*.078,y=Math.random()*Math.PI*2;d.push(Math.cos(y)*p,(Math.random()-.5)*.14,Math.sin(y)*p)}u.setAttribute("position",new kt(d,3)),this.carriedOrbGalaxy=new Ai(u,new Dt({name:"MemoryDust",transparent:!0,depthWrite:!1,blending:pe,uniforms:{uGrid:{value:this.grid}},vertexShader:`
        ${Ut.grid}
        uniform vec2 uGrid;
        void main(){
          gl_Position=alignPolarPoint(projectionMatrix*modelViewMatrix*vec4(position,1.),uGrid,1.);
          gl_PointSize=2.;
        }
      `,fragmentShader:"void main(){gl_FragColor=vec4(.78,.91,1.,.43);}"})),this.carriedOrbGalaxy.onBeforeRender=f=>mi(f,this.grid),this.carriedOrbGroup.add(this.carriedOrbGalaxy),this.carriedOrbBloomMat=Er(kM,7),this.carriedOrbPlane=new bt(new je(1.75,1.75),this.carriedOrbBloomMat),this.carriedOrbPlane.renderOrder=6,this.carriedOrbGroup.add(this.carriedOrbPlane),this.group.add(this.carriedOrbGroup),this.trailPositions=new Float32Array(this.trailLen*3);const m=new Float32Array(this.trailLen),v=new Float32Array(this.trailLen);for(let f=0;f<this.trailLen;f++){const p=f/(this.trailLen-1);m[f]=p,v[f]=.55+p*p*2.2,this.trailHistory.push(this.summonCourierPos.clone())}const g=new ne;g.setAttribute("position",new Ct(this.trailPositions,3)),g.setAttribute("aFrac",new Ct(m,1)),g.setAttribute("aSize",new Ct(v,1)),this.trailMat=new Dt({name:"RunDust",vertexShader:GM,fragmentShader:HM,transparent:!0,depthWrite:!1,blending:pe,uniforms:{uGrid:{value:this.grid},uPixelRatio:{value:e},uOpacity:{value:0},uSliding:{value:0}}}),this.trailPoints=new Ai(g,this.trailMat),this.trailPoints.onBeforeRender=f=>mi(f,this.grid),this.trailPoints.frustumCulled=!1,this.trailPoints.renderOrder=4,this.trailPoints.visible=!1,this.group.add(this.trailPoints)}setPixelRatio(t){this.trailMat.uniforms.uPixelRatio.value=t,this.particleCourier.setPixelRatio(t)}getSantaHandWorldPos(t){return t.copy(this.santaLocalHandOffset),this.courierGroup.localToWorld(t),t}unlockCouple(){if(this.isCoupleUnlocked)return;this.isCoupleUnlocked=!0;const t={v:0};Re.to(t,{v:1,duration:1.5,ease:"back.out(1.22)",onUpdate:()=>{this.coupleReveal=t.v}})}dispatchFetchOrb(t,e,i,n){if(this.isFetching)return;this.isFetching=!0,this.courierGroup.position.copy(this.summonCourierPos),this.courierGroup.lookAt(0,this.summonCourierPos.y,0),this.courierGroup.visible=!1,this.courierReveal=0,this.courierDissolve=0,this.particleCourier.setReveal(0),this.particleCourier.setDissolve(0),this.courierPoseVal=0,this.strideWeight=0,this.santaHandReachVal=0,this.trailPoints.visible=!1;for(let B=0;B<this.trailLen;B++)this.trailHistory[B].copy(this.summonCourierPos);const r=e(),o=i(),a=pt.clamp((r.y-.62)/8.5,.1,.9),l=fn(a,0,o,new I),c=fn(a,Math.PI,o,new I),h=l.distanceToSquared(r)<=c.distanceToSquared(r)?0:Math.PI,u=1.18,d=1.65+a*2.85,m=u+d,g=m+.5,f=1.5+a*2.35,p=g+f,x=p+.8,_=1.15,S=x+.84,E=.38,w=S+E,P=new I(1.16,.04,3.42),M=Re.timeline(),b={v:0},C={v:0},L={p:0};M.call(()=>{this.courierPose="whistle",this.whistleWaveMat.uniforms.uOpacity.value=.92,this.whistleWaveMat.uniforms.uProgress.value=0,n.onBoyWhistle()},void 0,0),M.to(L,{p:1,duration:.96,ease:"power1.out",onUpdate:()=>{this.whistleWaveMat.uniforms.uProgress.value=L.p},onComplete:()=>{this.whistleWaveMat.uniforms.uOpacity.value=0}},.08),M.call(()=>{this.courierPose="summon",this.courierGroup.visible=!0,this.trailPoints.visible=!0,this.trailMat.uniforms.uSliding.value=0},void 0,.5),M.to(b,{v:1,duration:.64,ease:"power2.out",onUpdate:()=>{this.courierReveal=b.v}},.5);const D={p:0};M.call(()=>{this.courierPose="run_up"},void 0,u),M.to(this.trailMat.uniforms.uOpacity,{value:.85,duration:.32},u),M.to(D,{p:1,duration:d,ease:"none",onUpdate:()=>{const B=i();if(this.strideWeight=pt.smoothstep(D.p,0,.085)*(1-pt.smoothstep(D.p,.9,1)),D.p<.09){const G=D.p/.09;fn(.02,h,B,this.tmpVecA),this.courierGroup.position.lerpVectors(this.summonCourierPos,this.tmpVecA,G),this.courierGroup.position.y+=Math.sin(G*Math.PI)*.45,this.courierGroup.lookAt(this.tmpVecA.x,this.courierGroup.position.y,this.tmpVecA.z)}else if(D.p<.91){const G=(D.p-.09)/.82,F=pt.lerp(.02,a,G),Z=Math.min(.98,F+.018);fn(F,h,B,this.tmpVecA),fn(Z,h,B,this.tmpVecB),this.courierGroup.position.copy(this.tmpVecA);const J=pt.clamp(this.tmpVecB.y-this.tmpVecA.y,-.14,.14);this.courierGroup.lookAt(this.tmpVecB.x,this.tmpVecA.y+J,this.tmpVecB.z)}else{const G=(D.p-.91)/.09,F=e();fn(a,h,B,this.tmpVecA),this.tmpVecC.copy(F),this.tmpVecC.y-=.78,this.courierGroup.position.lerpVectors(this.tmpVecA,this.tmpVecC,G),this.courierGroup.lookAt(F.x,this.courierGroup.position.y,F.z)}}},u),M.call(()=>{this.strideWeight=0,this.courierPose="pluck";const B=e();this.carriedOrbGroup.position.copy(B),this.carriedOrbGroup.scale.setScalar(1),this.carriedOrbGroup.visible=!0,this.carriedOrbBloomMat.uniforms.uOpacity.value=.32,n.onPlucked()},void 0,m+.08);const U={k:0};M.to(U,{k:1,duration:.36,ease:"power2.out",onUpdate:()=>{this.getSantaHandWorldPos(this.tmpHandWorld),this.carriedOrbGroup.position.lerp(this.tmpHandWorld,U.k)}},m+.1),M.to(this.carriedOrbBloomMat.uniforms.uOpacity,{value:0,duration:.24},m+.18);const N={p:0};M.call(()=>{this.courierPose="slide_down",this.trailMat.uniforms.uSliding.value=1},void 0,g),M.to(N,{p:1,duration:f,ease:"none",onUpdate:()=>{const B=i();if(this.strideWeight=pt.smoothstep(N.p,0,.09)*(1-pt.smoothstep(N.p,.82,.99)),N.p<.84){const G=N.p/.84,F=pt.lerp(a,.02,G),Z=Math.max(0,F-.018);fn(F,h,B,this.tmpVecA),fn(Z,h,B,this.tmpVecB),this.courierGroup.position.copy(this.tmpVecA);const J=pt.clamp(this.tmpVecB.y-this.tmpVecA.y,-.14,.14);this.courierGroup.lookAt(this.tmpVecB.x,this.tmpVecA.y+J,this.tmpVecB.z)}else{const G=(N.p-.84)/.16,F=1-Math.pow(1-G,2);fn(.02,h,B,this.tmpVecA),this.courierGroup.position.lerpVectors(this.tmpVecA,P,F),this.courierGroup.position.y+=Math.sin(G*Math.PI)*.22*(1-G),this.courierGroup.lookAt(this.girlReceiveWorldPos.x,this.courierGroup.position.y,this.girlReceiveWorldPos.z),G>.65&&(this.courierPose="deliver")}this.getSantaHandWorldPos(this.carriedOrbGroup.position)}},g),M.call(()=>{this.courierPose="deliver",this.courierGroup.position.copy(P),this.courierGroup.lookAt(this.girlReceiveWorldPos.x,P.y,this.girlReceiveWorldPos.z),this.strideWeight=0,n.onDelivered()},void 0,p),M.to(this.trailMat.uniforms.uOpacity,{value:0,duration:.35},p-.08),M.to(this.carriedOrbGroup.position,{x:this.girlReceiveWorldPos.x,y:this.girlReceiveWorldPos.y+.04,z:this.girlReceiveWorldPos.z,duration:.56,ease:"power2.inOut"},p+.08),M.call(()=>{this.courierPose="dissolve"},void 0,x),M.to(C,{v:1,duration:_,ease:"power1.inOut",onUpdate:()=>{this.courierDissolve=C.v},onComplete:()=>{this.courierReveal=0,this.courierDissolve=0,this.courierGroup.visible=!1}},x),M.call(()=>{this.courierPose="bloom"},void 0,S),M.to(this.carriedOrbGroup.position,{x:.34,y:1.54,z:4.1,duration:E,ease:"power2.in"},S),M.to(this.carriedOrbGroup.scale,{x:2.35,y:2.35,z:2.35,duration:E,ease:"power2.in"},S),M.to(this.carriedOrbBloomMat.uniforms.uOpacity,{value:.82,duration:.26,ease:"power2.out"},S),M.call(()=>{this.carriedOrbGroup.visible=!1,this.carriedOrbBloomMat.uniforms.uOpacity.value=0,this.trailPoints.visible=!1,n.onOpenReady()},void 0,w)}enterFinaleBackViewPose(){if(!this.isCoupleUnlocked){this.isCoupleUnlocked=!0;const t={v:this.coupleReveal};Re.to(t,{v:1,duration:1.2,ease:"power2.out",onUpdate:()=>{this.coupleReveal=t.v}})}Re.to(this.coupleGroup.rotation,{y:Math.PI,duration:1.5,ease:"power2.inOut"})}setPointingAtMeteors(t){this.finalePointTarget=t?1:0}resetCoupleToFront(){this.finalePointTarget=0,Re.to(this.coupleGroup.rotation,{y:0,duration:1.25,ease:"power2.inOut"})}finishDelivery(){this.isFetching=!1,this.courierPose="idle",this.courierReveal=0,this.courierDissolve=0,this.particleCourier.setReveal(0),this.particleCourier.setDissolve(0),this.courierGroup.visible=!1,this.carriedOrbGroup.visible=!1,this.trailPoints.visible=!1,this.whistleWaveMat.uniforms.uOpacity.value=0}update(t,e,i){const n=1-pt.smoothstep(i,.02,.34),r=this.coupleReveal*n;if(this.coupleGroup.visible=r>.01,this.lantern.visible=this.lampPool.visible=this.coupleGroup.visible,this.lampPool.material.uniforms.uTime.value=t,this.lampPool.material.uniforms.uOpacity.value=pt.clamp(r,0,1),this.coupleSpotLight.intensity=r*.62,this.wool.uniforms.uTime.value=t,this.wool.uniforms.uOpacity.value=r,this.clearingGlowMat.uniforms.uOpacity.value=r,this.clearingGlowMat.uniforms.uTime.value=t,this.handHeartMat.uniforms.uOpacity.value=r*.72,this.handHeartMat.uniforms.uTime.value=t,this.handHeartPlane.lookAt(e.position),this.whistleWavePlane.lookAt(e.position),this.coupleGroup.visible){const a=.35+.65*Math.min(1,this.coupleReveal);this.coupleGroup.scale.setScalar(a*1.15);const l=r<.985;this.wool.transparent!==l&&(this.wool.transparent=l,this.wool.depthWrite=!l,this.wool.needsUpdate=!0);const c=this.courierPose==="whistle"?1:0,h=this.courierPose==="deliver"||this.courierPose==="dissolve"||this.courierPose==="bloom"?1:0,u=this.courierPose==="run_up"||this.courierPose==="pluck"||this.courierPose==="slide_down"?1:0;this.boyWhistleAmount+=(c-this.boyWhistleAmount)*.36,this.girlReceiveAmount+=(h-this.girlReceiveAmount)*.14,this.boyLookUpAmount+=(u-this.boyLookUpAmount)*.12,this.finalePointAmount+=(this.finalePointTarget-this.finalePointAmount)*.07;const d=Math.sin(t*1.45)*.008;this.boyGroup.position.y=d,this.girlGroup.position.y=d;const m=this.finalePointAmount;this.boyOuterArm.rotation.x=-this.boyWhistleAmount*1.72-this.boyLookUpAmount*.48-m*2.22,this.boyOuterArm.rotation.z=-.04+this.boyWhistleAmount*.62-this.boyLookUpAmount*.12+m*.76,this.boyGroup.rotation.y=.09-this.boyWhistleAmount*.12+this.girlReceiveAmount*.2+m*.28,this.girlOuterArm.rotation.x=-this.girlReceiveAmount*1.08,this.girlOuterArm.rotation.z=.04+this.girlReceiveAmount*.16,this.girlGroup.rotation.y=-.09+this.girlReceiveAmount*.28+m*.24;for(const v of this.sleeves)v.solve(v.girl?this.girlGroup:this.boyGroup,d,this.boyWhistleAmount,this.boyLookUpAmount,this.girlReceiveAmount,m);this.handHeartPlane.position.y=.655+d}const o=this.courierReveal*n;if(this.courierGroup.visible=o>.005&&this.courierDissolve<.998,this.courierGroup.visible){const a=this.courierPose==="run_up"?1:this.courierPose==="slide_down"?1.72:0,l=this.courierPose==="pluck"||this.courierPose==="deliver"?1:0,c=this.courierPose==="deliver"?.34:.18;this.courierPoseVal+=(a-this.courierPoseVal)*c,this.santaHandReachVal+=(l-this.santaHandReachVal)*.22,this.particleCourier.setReveal(o),this.particleCourier.setDissolve(this.courierDissolve);const u=this.courierGroup.position.y<=.04001&&(this.courierPose==="deliver"||this.courierPose==="dissolve")?0:this.strideWeight;this.particleCourier.material.uniforms.uStride.value=u,this.particleCourier.setPose(u>0?this.courierPoseVal:0),this.particleCourier.setHandReach(this.santaHandReachVal),this.particleCourier.update(t)}if(this.carriedOrbGroup.visible&&(this.carriedOrbRimMat.uniforms.uTime.value=t,this.carriedOrbCoreGem.rotation.y=t*2.2,this.carriedOrbCoreGem.rotation.x=Math.sin(t*1.4)*.4,this.carriedOrbGalaxy.rotation.y=-t*1.6,this.carriedOrbBloomMat.uniforms.uTime.value=t,this.carriedOrbPlane.lookAt(e.position)),this.trailPoints.visible){for(let a=0;a<this.trailLen-1;a++)this.trailHistory[a].copy(this.trailHistory[a+1]);this.trailHistory[this.trailLen-1].copy(this.courierGroup.position),this.trailHistory[this.trailLen-1].y+=.36;for(let a=0;a<this.trailLen;a++){const l=this.trailHistory[a];this.trailPositions[a*3]=l.x,this.trailPositions[a*3+1]=l.y,this.trailPositions[a*3+2]=l.z}this.trailPoints.geometry.getAttribute("position").needsUpdate=!0}}}const Gs=new I(-16.8,11.65,-34.6);function Ji(s,t){let e=Math.imul(s,374761393)^Math.imul(t,668265263);return e=Math.imul(e^e>>>13,1274126177),((e^e>>>16)>>>0)/4294967296}function Bs(s,t){const e=Math.floor(s),i=Math.floor(t),n=pt.smoothstep(s-e,0,1),r=pt.smoothstep(t-i,0,1),o=pt.lerp;return o(o(Ji(e,i),Ji(e+1,i),n),o(Ji(e,i+1),Ji(e+1,i+1),n),r)}function WM(s){const t=new ae,e=.269,i=.34,n=.17,r=233,o=115,a=Gs.x-142*e,l=Gs.z-68*i,c=[[-44,-47,7.9,12,13,-.31],[-35.1,-45,10.25,12,14,.36],[-29.9,-39,9.12,9,12,-.22],[-23.3,-37.4,8.96,10,12,.3],[Gs.x,Gs.z,Gs.y,12.4,13.7,-.16],[-12.4,-37.5,9.39,8,10,.46],[-7.1,-43,9.2,10.7,14,-.3],[-3.2,-39,5.4,8,11,.23],[-25,-31,5,9,9,-.33],[-11.3,-31,4.6,8,9,.25]],h=new Float32Array(r*o),u=new Float32Array(r*o);for(let C=0;C<o;C++)for(let L=0;L<r;L++){const D=a+L*e,U=l+C*i;let N=-1,B=0;const G=(Bs(.36*D,.28*U)-.5)*1.67,F=Bs(D*.75+4,U*.67)-.5;for(const[et,vt,Lt,q,tt,ht]of c){const it=D-et,rt=U-vt;if(Math.abs(it)>q*1.35||Math.abs(rt)>tt*1.25)continue;const lt=Math.min(1,Math.hypot(it,rt)*.36),xt=(it-ht*rt+lt*G)/q,Vt=rt/tt,Yt=Math.max(Math.abs(xt),Math.abs(Vt))*.48+(Math.abs(xt)+Math.abs(Vt))*.52,It=Math.abs(Math.sin((xt+.33*Vt)*8.8+F*.57)),O=Math.abs(Math.sin((xt-.53*Vt)*13.6+G+.8*F)),ve=Lt*(1-Yt)+lt*(.64*F-.87*It+.65*G+.69*(O-.5));ve>N&&(N=ve,B=xt+.065*G+.055*F)}const Z=pt.smoothstep(Math.min(L,C,r-1-L,o-1-C),0,9),J=L+C*r;h[J]=Math.round(((N+1)*Z-1)/n)*n,u[J]=B}const d=[],m=[],v=[];function g(C,L,D,U,N,B,G,F,Z,J,et){const vt=d.length/3;d.push(C,L,D,C+U,L+N,D+B,C+U+G,L+N+F,D+B+Z,C+G,L+F,D+Z);for(let Lt=0;Lt<4;Lt++)m.push(J.r*et,J.g*et,J.b*et);v.push(vt,vt+1,vt+2,vt,vt+2,vt+3)}const f=C=>new ft(C).convertLinearToSRGB(),p=f("#16254a"),y=f("#344a75"),x=f("#445581"),_=f("#7396bc"),S=f("#c4e4ed"),E=new ft,w=(C,L)=>h[L*r+C];for(let C=1;C<o-1;C++)for(let L=1;L<r-1;L++){const D=a+L*e,U=l+C*i,N=w(L,C);if(N<-.66)continue;const B=D-e*.5,G=U-i*.5,F=(w(L+1,C)-w(L-1,C))/(2*e),Z=pt.smoothstep(.45*F-u[L+C*r],-.32,.42),J=Math.round(3*Z)/3,et=Bs(.82*D+.45*N,U*.24-.31*N),vt=Bs(1.34*D-.42*U,.76*U-.14*N),Lt=Bs(.25*D+.16*N,.12*U),q=Bs(D*.25+6,U*.32),tt=7-1.3*J+1.9*(q-.5)+3.3*(et-.5)+1.54*(vt-.5)+.71*(Ji(L,C)-.5),ht=pt.smoothstep(N-tt,-.32,.31);E.copy(p).lerp(y,J).lerp(x,.48*et);const it=pt.smoothstep(N,2.3,6.1)*pt.smoothstep(Lt+.53*vt,.9,1.17);E.lerp(_,.52*it),ht>0&&E.lerp(_,ht).lerp(S,ht*(.03+.81*J)*(.73+.27*vt)),E.multiplyScalar(.93+.09*q+.055*Ji(L,C)),g(B,N,G,0,0,i,e,0,0,E,1.04);for(const rt of[-1,1]){const lt=w(L+rt,C),xt=w(L,C+rt);lt<N&&g(D+rt*e/2,lt,U-rt*i/2,0,N-lt,0,0,0,rt*i,E,rt<0?.96:.856),xt<N&&g(D-rt*e/2,xt,U+rt*i/2,rt*e,0,0,0,N-xt,0,E,rt>0?.934:.855)}}const P=new ne;P.setAttribute("position",new kt(d,3)),P.setAttribute("aTint",new kt(m,3)),P.setIndex(v),P.computeBoundingSphere();const M=new Dt({name:"SolsticeRidge",depthTest:!0,depthWrite:!0,uniforms:{uValleyReveal:{value:1},uTime:s},vertexShader:`
     attribute vec3 aTint;
     varying vec3 vTint,vP;
     void main(){
       vTint=aTint;vP=position;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }
   `,fragmentShader:`
     ${Ut.bayer}
     uniform float uValleyReveal,uTime;
     varying vec3 vTint,vP;
     void main(){
       if(uValleyReveal<.5+bayer4(gl_FragCoord.xy))discard;
       float ridge=smoothstep(32.,54.,-vP.z);
       float low=1.-smoothstep(.35,5.,vP.y);
       float drift=.53*sin(.26*vP.x+.09*uTime)+.23*sin(.53*vP.x+.32*vP.z-.13*uTime);
       float dy=(vP.y-3.15-drift)*.84;
       float mist=exp(-dy*dy)*(.32+.14*ridge);
       vec3 c=mix(vTint,vec3(.17,.213,.354),.07+.48*ridge);
       c=mix(c,vec3(.075,.114,.21),low*.46);
       c=mix(c,vec3(.335,.408,.56),mist);
       gl_FragColor=vec4(c,1.);
     }
   `});t.add(new bt(P,M));const b=new ji;for(let C=1;C<r-1;C++){let L=o-2;for(;L>1&&w(C,L)<.44;)L--;if(!(L<=1))for(let D=0;D<4;D++){const U=L-3*D-Math.floor(Ji(C,D+13)*4);if(U<1||w(C,U)>3.2||Ji(C,D)<.18)continue;const N=a+C*e,B=l+U*i,G=w(C,U),F=(.67+1.56*Ji(C+7,D))*(1-.11*D),Z=D<2?"#0d1930":"#15294a";b.box(N,G-.04,B,.12,.71,.14,Z);for(let J=0;J<4;J++){const et=F*(.41-.108*J);b.box(N,G+F*(.18+.23*J),B,et,.31*F,et,Z)}Ji(C+11,D)>.63&&b.box(N,G+.83*F,B,.135*F,.082*F,.135*F,"#465e80")}}return t.add(new bt(b.geometry(),M)),t}const XM=`
  uniform float uTime,uReveal,uPixelRatio,uHover;
  uniform vec2 uGrid;
  attribute float aDelay,aPhase,aSize;
  attribute vec3 aColor;
  varying float vOpacity,vSpan;
  varying vec3 vColor;
  ${Ut.grid}
  void main(){
    float vis=smoothstep(aDelay,min(.99,aDelay+.36),uReveal);
    vec3 p=position;
    p.y+=sin(uTime*1.4+aPhase)*.08*vis;
    vec4 mv=modelViewMatrix*vec4(p,1.);
    float blink=.55+.45*sin(uTime*(2.2+fract(aPhase)*2.4)+aPhase*12.);
    vSpan=1.+2.*step(2.46,aSize)*step(.6,blink+uHover*.17)*step(.52,uPixelRatio);
    gl_PointSize=2.*vSpan;
    gl_Position=alignPolarPoint(projectionMatrix*mv,uGrid,vSpan);
    vColor=aColor*(.84+.28*blink+uHover*.22);
    vOpacity=vis*(.19+.56*blink);
  }
`,qM=`
  varying float vOpacity,vSpan;
  varying vec3 vColor;
  void main(){
    vec2 p=abs(floor(gl_PointCoord*vSpan)-floor(vSpan*.5));
    if(min(p.x,p.y)>.5||vOpacity<.003)discard;
    gl_FragColor=vec4(vColor,vOpacity*(1.-max(p.x,p.y)*.6));
  }
`,YM=`
  varying vec2 vUv;
  void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`,jM=`
  varying vec2 vUv;
  uniform float uTime,uHover,uReveal;
  ${Ut.palette}
  void main(){
    vec2 dx=dFdx(vUv),dy=dFdy(vUv);
    vec2 delta=1.-mod(gl_FragCoord.xy,2.);
    vec2 p=vUv+dx*delta.x+dy*delta.y-.5;
    float unit=max(.0001,2.*length(dx));
    vec2 a=abs(floor(p/unit+.5));
    float pulse=.78+.22*sin(uTime*2.1);
    float size=clamp(.118/unit,4.,13.)*(1.+uHover*.45);
    float ray=step(min(a.x,a.y),.1)*max(0.,1.-max(a.x,a.y)/(size*1.65));
    float gem=step(a.x+a.y,max(1.,floor(size*.42)));
    float phase=fract(uTime*.42);
    float ring=step(abs(length(p)-.11-phase*.34),unit*.50)*(1.-smoothstep(.45,1.,phase));
    float light=max(gem,ray)*pulse+ring*(.32+.42*uHover);
    if(light*uReveal<.004)discard;
    gl_FragColor=vec4(mix(mix(GOLD,JADE,uHover*.76),vec3(1.2,1.,.92),gem),min(1.,light*uReveal));
  }
`;class $M{group=new ae;hitTarget;beaconWorldPos=Gs.clone().add(new I(0,.47,.54));ridgeClock={value:0};motesMat;haloMat;haloPlane;reveal=0;hoverAmount=0;isInteractive=!1;constructor(t){const e=new mt(1,1);this.group.add(WM(this.ridgeClock));const i=130,n=new Float32Array(i*3),r=new Float32Array(i*3),o=new Float32Array(i),a=new Float32Array(i),l=new Float32Array(i),c=new ft("#ffe8a6"),h=new ft("#fff4e4"),u=new ft("#ffb0d8"),d=new ft("#7cf5eb"),m=new ft;for(let f=0;f<i;f++){const p=Math.pow(Math.random(),1.35),y=Math.random()*Math.PI*2,x=p*4.8,_=(Math.random()-.52)*2.4*(1-p*.35);n[f*3]=this.beaconWorldPos.x+Math.cos(y)*x,n[f*3+1]=Math.max(1.25,this.beaconWorldPos.y+_-p*2.65),n[f*3+2]=this.beaconWorldPos.z+p*2.7+Math.sin(y)*(x*.26);const S=Math.random();S<.48?m.copy(c):S<.72?m.copy(h):S<.88?m.copy(u):m.copy(d),r[f*3]=m.r,r[f*3+1]=m.g,r[f*3+2]=m.b,o[f]=f<18?2.4+Math.random()*1.8:.95+Math.random()*1.45,a[f]=Math.random()*Math.PI*2,l[f]=p*.58+Math.random()*.14}const v=new ne;v.setAttribute("position",new Ct(n,3)),v.setAttribute("aColor",new Ct(r,3)),v.setAttribute("aSize",new Ct(o,1)),v.setAttribute("aPhase",new Ct(a,1)),v.setAttribute("aDelay",new Ct(l,1)),this.motesMat=new Dt({name:"SummitLights",vertexShader:XM,fragmentShader:qM,transparent:!0,depthWrite:!1,blending:pe,uniforms:{uTime:{value:0},uGrid:{value:e},uPixelRatio:{value:t},uReveal:{value:0},uHover:{value:0}}});const g=new Ai(v,this.motesMat);g.onBeforeRender=f=>mi(f,e),g.frustumCulled=!1,g.renderOrder=3,this.group.add(g),this.haloMat=new Dt({name:"Beacon",vertexShader:YM,fragmentShader:jM,transparent:!0,depthWrite:!1,side:Ne,blending:pe,uniforms:{uTime:{value:0},uReveal:{value:0},uHover:{value:0}}}),this.haloMat.forceSinglePass=!0,this.haloPlane=new bt(new je(5.8,5.8),this.haloMat),this.haloPlane.position.copy(this.beaconWorldPos),this.haloPlane.renderOrder=4,this.group.add(this.haloPlane),this.hitTarget=new bt(new zn(4.4,14,14),new Yi({visible:!1})),this.hitTarget.position.copy(this.beaconWorldPos),this.group.add(this.hitTarget)}setPixelRatio(t){this.motesMat.uniforms.uPixelRatio.value=t}ignite(){this.isInteractive=!0;const t={v:this.reveal};Re.to(t,{v:1,duration:2.4,ease:"power2.out",onUpdate:()=>{this.reveal=t.v}})}getScreenPosition(t){if(!this.isInteractive||this.reveal<.25)return null;const e=this.beaconWorldPos.clone().project(t);return e.z>1?null:{x:(e.x*.5+.5)*window.innerWidth,y:(-e.y*.5+.5)*window.innerHeight}}update(t,e,i){this.ridgeClock.value=t,this.hoverAmount+=((i&&this.isInteractive?1:0)-this.hoverAmount)*.14,this.motesMat.uniforms.uTime.value=t,this.motesMat.uniforms.uReveal.value=this.reveal,this.motesMat.uniforms.uHover.value=this.hoverAmount,this.haloMat.uniforms.uTime.value=t,this.haloMat.uniforms.uReveal.value=this.reveal,this.haloMat.uniforms.uHover.value=this.hoverAmount,this.haloPlane.lookAt(e.position)}}const Br={cellCSS:2,maxSceneSamples:21e5,levels:48,dither:.64,bandMix:.48},Rf=()=>window.matchMedia("(pointer: coarse)").matches||/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||Math.min(window.innerWidth,window.innerHeight)<640;function Bu(s,t){const e=Rf(),i=pt.clamp(window.devicePixelRatio||1,1,e?1.5:2),n=e?92e4:Br.maxSceneSamples,r=Math.min(i,s*t>n||e?1.5:2),o=2*Math.sqrt(s*t/n),a=pt.clamp(Math.max(Br.cellCSS,o),2,3),l=pt.clamp(Math.round(a*r),Math.ceil(2*r),Math.floor(3*r)),c=Math.max(1,Math.ceil(Math.floor(s*r)/l)),h=Math.max(1,Math.ceil(Math.floor(t*r)/l));return{displayRatio:r,cell:l,columns:c,rows:h,sceneWidth:2*c,sceneHeight:2*h,particleRatio:2*h/Math.max(t,1)}}class KM{constructor(t,e,i,n){this.canvas=t,this.audioEngine=i,this.callbacks=n;const r=window.innerWidth,o=window.innerHeight,a=Bu(r,o),l=a.particleRatio;this.renderer=new p1({canvas:this.canvas,antialias:!1,powerPreference:"high-performance"}),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Yf,this.renderer.setPixelRatio(a.displayRatio),this.renderer.setSize(r,o),this.renderer.toneMapping=Vu,this.renderer.toneMappingExposure=1.02,this.scene=new hd,this.scene.fog=new wc("#04050e",.008);const c=new Cm("#b8c8f8",.72),h=new Ar("#fff4f9",2.4);h.position.set(10,16,40);const u=new Ar("#67e8f9",1.25);u.position.set(-12,12,14);const d=new Ar("#f472b6",1.85);d.position.set(-10,-8,34);const m=new Ar("#ffd6ee",1.65);m.position.set(12,-6,16);const v=new pd("#ffe8b5",2.6,16,1.4);v.position.set(0,3.6,4.8),this.scene.add(c,h,u,d,m,v);const g=this.getPortraitMetrics();this.camera=new yi(46+g.fovBoost*.75,r/o,.1,240),this.camera.position.set(0,5.2,35.6+g.pull*1.15),this.controls=new g1(this.camera,this.canvas),this.controls.enableDamping=!0,this.controls.dampingFactor=.055,this.controls.enablePan=!1,this.controls.minDistance=6,this.controls.maxDistance=36+g.pull*1.5,this.controls.minPolarAngle=.35,this.controls.maxPolarAngle=Math.PI*.495,this.controls.target.set(0,5.2,22),this.controls.enabled=!1;const f=new Bi(a.sceneWidth,a.sceneHeight,{type:en,minFilter:bi,magFilter:bi,generateMipmaps:!1,depthBuffer:!0});this.composer=new I1(this.renderer,f),this.composer.setPixelRatio(1),this.composer.addPass(new O1(this.scene,this.camera));const p=new Zl({uniforms:{tDiffuse:{value:null}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform sampler2D tDiffuse;
        varying vec2 vUv;
        void main() {
          vec4 texel = texture2D(tDiffuse, vUv);
          vec3 c = texel.rgb;
          vec3 safe = vec3(
            (c.r >= 0.0 && c.r <= 32.0) ? c.r : 0.0,
            (c.g >= 0.0 && c.g <= 32.0) ? c.g : 0.0,
            (c.b >= 0.0 && c.b <= 32.0) ? c.b : 0.0
          );
          gl_FragColor = vec4(safe, (texel.a >= 0.0 && texel.a <= 1.0) ? texel.a : 1.0);
        }
      `});this.composer.addPass(p),this.bloomPass=new lr(new mt(a.sceneWidth,a.sceneHeight),.34,.58,.74),this.composer.addPass(this.bloomPass),this.pixelPass=new Zl({name:"PolarPixelResolve",uniforms:{tDiffuse:{value:null},uGrid:{value:new mt(a.columns,a.rows)},uCell:{value:a.cell},uLevels:{value:Br.levels},uDither:{value:Br.dither},uMix:{value:Br.bandMix}},vertexShader:`
        void main() {
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,fragmentShader:`
        uniform sampler2D tDiffuse;
        uniform vec2 uGrid;
        uniform float uCell, uLevels, uDither, uMix;
        ${Ut.bayer}
        float finiteChannel(float v) {
          return (v >= 0.0 && v < 65504.0) ? min(v, 32.0) : 0.0;
        }
        void main() {
          vec2 cell = min(floor(gl_FragCoord.xy / max(uCell, 1.0)), uGrid - 1.0);
          vec2 uv = (cell + 0.5) / uGrid;
          vec3 raw = texture2D(tDiffuse, uv).rgb;
          vec3 c = vec3(finiteChannel(raw.r), finiteChannel(raw.g), finiteChannel(raw.b));
          vec2 p = uv - 0.5;
          c *= clamp(1.0 - 0.46 * dot(p, p), 0.72, 1.0);
          c = mix(c, smoothstep(vec3(0.0), vec3(1.0), c), 0.10);
          // Compress only highlights above the knee. Preserve dark sky values.
          vec3 hot = max(c - 0.76, vec3(0.0));
          c = min(c, vec3(0.76)) + 0.21 * hot / (0.21 + hot);
          float levels = max(uLevels, 2.0);
          float q = bayer4(cell) * clamp(uDither, 0.0, 1.0);
          vec3 stepped = floor(c * levels + 0.5 + q) / levels;
          float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
          float weight = smoothstep(0.018, 0.10, luma) * clamp(uMix, 0.0, 1.0);
          gl_FragColor = vec4(clamp(mix(c, stepped, weight), 0.0, 1.0), 1.0);
        }
      `}),this.composer.addPass(this.pixelPass);const y=tM(this.renderer);this.auroraSky=new ay,this.auroraSky.mesh.renderOrder=0,this.scene.add(this.auroraSky.mesh),this.snowEnv=new gy(l),this.snowEnv.group.renderOrder=0,this.scene.add(this.snowEnv.group),this.meteorShower=new Qy(24),this.meteorShower.setWindowScenicMode(!1),this.meteorShower.group.renderOrder=0,this.scene.add(this.meteorShower.group),this.portal=new dM(l,y),this.scene.add(this.portal.group),this.radialCurtain=new TM(l),this.scene.add(this.radialCurtain.group),this.treeSystem=new Hy(l),this.treeSystem.group.traverse(_=>{_.renderOrder=2}),this.scene.add(this.treeSystem.group),this.giftCluster=new Ty(y),this.giftCluster.group.traverse(_=>{_.renderOrder=2}),this.scene.add(this.giftCluster.group),this.fairytaleCourier=new VM(y,l),this.scene.add(this.fairytaleCourier.group),this.distantMountain=new $M(l),this.prepareRidge(),this.scene.add(this.distantMountain.group),this.memoryOrbs=new Ky(e,this.renderer,l),this.scene.add(this.memoryOrbs.group);const x=Math.min(this.renderer.capabilities.maxTextureSize,Math.min(r,o)<640?1024:1536);this.lighting=new uy(this.snowEnv.group,this.giftCluster.group,this.fairytaleCourier.group,this.treeSystem.group,x),this.scene.add(this.lighting.moon,this.lighting.moon.target),this.isMobileDevice&&(this.treeSystem.northStarHitTarget.scale.multiplyScalar(1.45),this.distantMountain.hitTarget.scale.multiplyScalar(1.45),this.memoryOrbs.hitMeshes.forEach(_=>_.scale.multiplyScalar(1.38)),this.lighting.moon.shadow.mapSize.set(512,512)),this.controls.update(),this.renderer.compile(this.scene,this.camera),this.composer.render(),this.bindEvents(),this.animate()}renderer;scene;camera;composer;bloomPass;pixelPass;lighting;controls;auroraSky;snowEnv;portal;radialCurtain;giftCluster;fairytaleCourier;ridgeReveal={value:0};distantMountain;treeSystem;memoryOrbs;meteorShower;raycaster=new Rm;pointer=new mt(-99,-99);parcelPress=null;pointerDownPos={x:0,y:0};clock=new md;rafId=0;state={reveal:.98,windowView:1,roseIntro:1,groundAlpha:0,growTime:0,giftMorph:0,heartMorph:0,lidOpen:0,camRoll:0};interactionStage="stargate";morphStage="tree";isMorphing=!1;isModalOpen=!1;hasReturnedFromHeartOnce=!1;hoveredOrbId=null;isNorthStarHovered=!1;isGiftBoxHovered=!1;isMountainHovered=!1;isStargateHovered=!1;gateParallaxTarget={x:0,y:0};gateParallaxCur={x:0,y:0};savedCameraPos=new I(0,5.05,16.2);savedTarget=new I(0,4.35,0);isMobileDevice=Rf();getPortraitMetrics(){const t=window.innerWidth/Math.max(1,window.innerHeight);if(t>=.92)return{pull:0,fovBoost:0};const e=pt.clamp((.92-t)/.48,0,1);return{pull:e*6.8,fovBoost:e*9}}bindEvents(){window.addEventListener("resize",this.handleResize),window.addEventListener("pointermove",this.handleGlobalPointerMove),this.canvas.addEventListener("pointerdown",this.handlePointerDown),this.canvas.addEventListener("pointerup",this.handlePointerUp),this.canvas.addEventListener("pointercancel",this.clearParcel),this.canvas.addEventListener("pointerleave",this.clearParcel)}handleResize=()=>{const t=window.innerWidth,e=window.innerHeight,i=Bu(t,e),n=i.particleRatio,r=this.getPortraitMetrics();this.camera.aspect=t/e,this.interactionStage==="explore"?this.camera.fov=42+r.fovBoost:this.interactionStage==="stargate"&&(this.camera.fov=46+r.fovBoost*.75),this.controls.maxDistance=36+r.pull*1.5,this.camera.updateProjectionMatrix(),this.renderer.setPixelRatio(i.displayRatio),this.renderer.setSize(t,e),this.composer.setSize(i.sceneWidth,i.sceneHeight),this.pixelPass.uniforms.uGrid.value.set(i.columns,i.rows),this.pixelPass.uniforms.uCell.value=i.cell,this.snowEnv.setPixelRatio(n),this.portal.setPixelRatio(n),this.radialCurtain.setPixelRatio(n),this.radialCurtain.setAspect(t/Math.max(1,e)),this.treeSystem.setPixelRatio(n),this.memoryOrbs.setPixelRatio(n),this.fairytaleCourier.setPixelRatio(n),this.distantMountain.setPixelRatio(n)};updatePointer(t){const e=this.canvas.getBoundingClientRect();this.pointer.x=(t.clientX-e.left)/e.width*2-1,this.pointer.y=-((t.clientY-e.top)/e.height)*2+1}clearParcel=()=>{this.parcelPress=null,this.giftCluster.setHover(null),this.canvas.style.cursor="default"};canPickParcel(){return this.interactionStage==="explore"&&this.morphStage==="tree"&&!this.isMorphing&&!this.isModalOpen&&!this.fairytaleCourier.isFetching}handleGlobalPointerMove=t=>{if(this.parcelPress&&(t.pointerId!==this.parcelPress.id||Math.hypot(t.clientX-this.pointerDownPos.x,t.clientY-this.pointerDownPos.y)>(t.pointerType==="touch"?16:8))&&(this.parcelPress=null),this.updatePointer(t),this.interactionStage==="stargate"){this.gateParallaxTarget.x=(t.clientX/window.innerWidth-.5)*2,this.gateParallaxTarget.y=(t.clientY/window.innerHeight-.5)*2,this.raycaster.setFromCamera(this.pointer,this.camera);const e=this.raycaster.intersectObject(this.portal.hitTarget,!1);this.isStargateHovered=e.length>0,this.canvas.style.cursor=this.isStargateHovered?"pointer":"default";return}if(this.isModalOpen||this.fairytaleCourier.isFetching||this.interactionStage!=="explore"){this.clearParcel(),this.hoveredOrbId!==null&&(this.hoveredOrbId=null,this.callbacks.onMemoryOrbHover(null,null)),this.isMountainHovered&&(this.isMountainHovered=!1,this.callbacks.onMountainBeaconHover(null)),this.isNorthStarHovered=!1;return}if(this.raycaster.setFromCamera(this.pointer,this.camera),this.morphStage==="tree"){this.isGiftBoxHovered=!1;const e=this.raycaster.intersectObject(this.treeSystem.northStarHitTarget,!1);this.isNorthStarHovered=e.length>0;const i=this.raycaster.intersectObjects(this.memoryOrbs.hitMeshes,!1),n=i.length>0?i[0].object.userData.memoryId:null;if(this.hoveredOrbId=n,n!==null){const a=this.memoryOrbs.getNodeById(n),l=this.memoryOrbs.getOrbScreenPosition(n,this.camera);this.callbacks.onMemoryOrbHover(a?a.item:null,l)}else this.callbacks.onMemoryOrbHover(null,null);if(this.distantMountain.isInteractive&&n===null){const a=this.raycaster.intersectObject(this.distantMountain.hitTarget,!1);this.isMountainHovered=a.length>0,this.callbacks.onMountainBeaconHover(this.isMountainHovered?this.distantMountain.getScreenPosition(this.camera):null)}else this.isMountainHovered&&(this.isMountainHovered=!1,this.callbacks.onMountainBeaconHover(null));const r=this.hoveredOrbId!==null||this.isNorthStarHovered||this.isMountainHovered,o=!r&&this.canPickParcel()&&t.target===this.canvas&&t.pointerType!=="touch"&&t.buttons===0?this.giftCluster.pick(this.raycaster):null;this.giftCluster.setHover(o),this.canvas.style.cursor=r||o!==null?"pointer":"grab"}else if(this.morphStage==="giftbox"){this.hoveredOrbId!==null&&(this.hoveredOrbId=null,this.callbacks.onMemoryOrbHover(null,null)),this.isNorthStarHovered=!1;const e=this.raycaster.intersectObject(this.treeSystem.giftBoxHitTarget,!1);this.isGiftBoxHovered=!this.isMorphing&&e.length>0,this.canvas.style.cursor=this.isGiftBoxHovered?"pointer":"grab"}else{this.hoveredOrbId!==null&&(this.hoveredOrbId=null,this.callbacks.onMemoryOrbHover(null,null)),this.isNorthStarHovered=!1,this.isGiftBoxHovered=!1;const e=this.raycaster.intersectObject(this.treeSystem.heartHitTarget,!1);this.canvas.style.cursor=!this.isMorphing&&e.length>0?"pointer":"grab"}};handlePointerDown=t=>{if(this.pointerDownPos={x:t.clientX,y:t.clientY},this.parcelPress=null,!this.canPickParcel()||t.button!==0||!t.isPrimary||(this.updatePointer(t),this.raycaster.setFromCamera(this.pointer,this.camera),this.raycaster.intersectObject(this.treeSystem.northStarHitTarget,!1).length||this.raycaster.intersectObjects(this.memoryOrbs.hitMeshes,!1).length||this.distantMountain.isInteractive&&this.raycaster.intersectObject(this.distantMountain.hitTarget,!1).length))return;const e=this.giftCluster.pick(this.raycaster);e!==null&&(this.parcelPress={id:t.pointerId,index:e})};handlePointerUp=t=>{const e=this.parcelPress;if(this.parcelPress=null,this.isModalOpen||this.fairytaleCourier.isFetching)return;const i=t.clientX-this.pointerDownPos.x,n=t.clientY-this.pointerDownPos.y,r=t.pointerType==="touch"?16:8;if(!(Math.hypot(i,n)>r)){if(this.updatePointer(t),this.raycaster.setFromCamera(this.pointer,this.camera),this.interactionStage==="stargate"){this.raycaster.intersectObject(this.portal.hitTarget,!1).length>0&&this.activateStargateOneTake();return}if(this.interactionStage==="explore"&&this.morphStage==="tree"){if(this.raycaster.intersectObject(this.treeSystem.northStarHitTarget,!1).length>0){this.callbacks.onNorthStarClick();return}const a=this.raycaster.intersectObjects(this.memoryOrbs.hitMeshes,!1);if(a.length>0){const l=a[0].object.userData.memoryId,c=this.memoryOrbs.getNodeById(l);c&&(this.callbacks.onMemoryOrbHover(null,null),this.callbacks.onMemoryOrbClick(c.item));return}if(this.distantMountain.isInteractive&&this.raycaster.intersectObject(this.distantMountain.hitTarget,!1).length>0){this.isMountainHovered=!1,this.callbacks.onMountainBeaconHover(null),this.callbacks.onMountainBeaconClick();return}if(e&&e.id===t.pointerId&&this.canPickParcel()&&this.giftCluster.pick(this.raycaster)===e.index){const l=this.giftCluster.unpack(e.index,this.camera.position);l&&(this.giftCluster.setHover(null),this.callbacks.onParcelOpen?.(e.index,l.name,l.repeat))}}else this.interactionStage==="explore"&&this.morphStage==="giftbox"&&!this.isMorphing?this.raycaster.intersectObject(this.treeSystem.giftBoxHitTarget,!1).length>0&&this.callbacks.onGiftBoxClick():this.interactionStage==="explore"&&this.morphStage==="heart"&&!this.isMorphing&&this.raycaster.intersectObject(this.treeSystem.heartHitTarget,!1).length>0&&this.callbacks.onGiftBoxClick()}};activateStargateOneTake(){if(this.interactionStage!=="stargate")return;this.interactionStage="transiting",this.canvas.style.cursor="default",this.callbacks.onStargateActivate();const t=this.portal.state,e=this.radialCurtain.state,i=Re.timeline();i.to(t,{coreOpacity:0,duration:.48,ease:"power2.in"},.06),i.to(t,{energy:1,duration:1,ease:"power2.inOut"},0),i.to(t,{alignFlat:1,duration:.95,ease:"power2.inOut"},.05),i.to(t,{expand:1.18,duration:1.3,ease:"power2.in"},.08),i.to(t,{opacity:0,duration:.5,ease:"power2.in"},.88),i.to(this.camera.position,{x:0,y:5,z:14.2,duration:1.35,ease:"power2.inOut"},0),i.to(this.controls.target,{x:0,y:4.9,z:0,duration:1.3,ease:"power2.inOut"},0),i.to(this.state,{camRoll:-.065,duration:1.15,ease:"power2.inOut"},.18),i.to(this.state,{camRoll:0,duration:1.8,ease:"power2.out"},1.45);const n=this.getPortraitMetrics(),r={fov:this.camera.fov};i.to(r,{fov:58+n.fovBoost*.5,duration:1.25,ease:"power2.inOut",onUpdate:()=>{this.camera.fov=r.fov,this.camera.updateProjectionMatrix()}},.12),i.to(r,{fov:42+n.fovBoost,duration:2.6,ease:"power2.out",onUpdate:()=>{this.camera.fov=r.fov,this.camera.updateProjectionMatrix()}},1.45),i.call(()=>this.callbacks.onStargateAlign(),void 0,.95),i.call(()=>this.callbacks.onWormholeLaunch(),void 0,1.25),i.to(e,{curtainIntensity:.94,duration:.56,ease:"power2.out"},.88),i.to(e,{curtainIntensity:0,duration:1.65,ease:"power2.inOut"},2.48),i.to(e,{bokehOpacity:.96,duration:.42,ease:"power2.out"},.95),i.to(e,{bokehProgress:1,duration:3.3,ease:"power1.inOut"},.95),i.to(e,{bokehOpacity:0,duration:.95,ease:"power2.inOut"},3.35),i.to(this.camera.position,{x:0,y:5.15,z:18.6,duration:1.5,ease:"power2.out"},1.38),i.to(e,{auroraShift:1,duration:1.7,ease:"power2.inOut"},2.15),i.to(this.state,{roseIntro:0,duration:1.85,ease:"power2.inOut"},2.05),i.to(this.bloomPass,{strength:.36,radius:.6,threshold:.74,duration:.55,ease:"power2.out"},1),i.to(this.bloomPass,{strength:.32,radius:.56,threshold:.74,duration:1.85,ease:"power2.inOut"},2.35),i.to(this.state,{windowView:0,groundAlpha:1,duration:2,ease:"power2.inOut"},2),i.to(this.camera.position,{x:0,y:5.05,z:16.2+n.pull,duration:2.45,ease:"power2.inOut"},2.9),i.to(this.controls.target,{x:0,y:4.35,z:0,duration:2.45,ease:"power2.inOut"},2.9);let o=!1;i.to(this.state,{growTime:1,duration:3.6,ease:"power1.inOut",onUpdate:()=>{!o&&this.state.growTime>=.64&&(o=!0,this.callbacks.onGrowthStarIgnite())},onComplete:()=>{this.interactionStage="explore",this.controls.enabled=!0,this.callbacks.onExploreReady()}},1.85)}advanceMorphStage(){if(this.interactionStage!=="explore"||this.isMorphing||this.fairytaleCourier.isFetching)return this.morphStage;if(this.clearParcel(),this.isMorphing=!0,this.hoveredOrbId=null,this.isGiftBoxHovered=!1,this.callbacks.onMemoryOrbHover(null,null),this.morphStage==="tree"){this.morphStage="giftbox",this.treeSystem.setMorphDirection(1),this.state.lidOpen=0;const n=Math.atan2(this.camera.position.x,this.camera.position.z)-.58,r=this.treeSystem.group.rotation.y,o=Math.atan2(Math.sin(n-r),Math.cos(n-r)),a=Re.timeline({onComplete:()=>{this.isMorphing=!1,this.callbacks.onGiftFormed()}});return a.to(this.treeSystem.group.rotation,{y:r+o,duration:1.95,ease:"power3.inOut"},0),a.to(this.state,{giftMorph:1,heartMorph:0,lidOpen:0,duration:1.95,ease:"power3.inOut"},0),a.to(this.controls.target,{x:0,y:3.45,z:0,duration:1.85,ease:"power3.inOut"},0),this.morphStage}if(this.morphStage==="giftbox"){this.morphStage="heart",this.treeSystem.setMorphDirection(1);const i=Math.atan2(this.camera.position.x,this.camera.position.z),n=this.treeSystem.group.rotation.y,r=Math.atan2(Math.sin(i-n),Math.cos(i-n));let o=!1;const a=Re.timeline({onComplete:()=>{this.isMorphing=!1}});return a.to(this.state,{lidOpen:1,duration:.95,ease:"power2.out"},0),a.to(this.treeSystem.group.rotation,{y:n+r,duration:2.15,ease:"power2.inOut"},.35),a.to(this.state,{heartMorph:1,duration:2.1,ease:"power2.out",onUpdate:()=>{!o&&this.state.heartMorph>=.88&&(o=!0,this.callbacks.onHeartFormed())}},.48),a.to(this.controls.target,{x:0,y:4.3,z:0,duration:2,ease:"power2.out"},.4),this.morphStage}this.morphStage="tree",this.treeSystem.setMorphDirection(-1);const t=Re.timeline({onComplete:()=>{this.state.lidOpen=0,this.isMorphing=!1,this.hasReturnedFromHeartOnce||(this.hasReturnedFromHeartOnce=!0,this.fairytaleCourier.unlockCouple(),this.callbacks.onCoupleArrived())}}),e=this.getPortraitMetrics();return t.to(this.state,{giftMorph:0,heartMorph:0,duration:2.6,ease:"power2.inOut"},0),t.to(this.camera.position,{x:0,y:5.2,z:17+e.pull,duration:2.4,ease:"power2.inOut"},0),t.to(this.controls.target,{x:0,y:3.78,z:.55,duration:2.3,ease:"power2.inOut"},0),this.morphStage}getMorphStage(){return this.morphStage}flyToMemoryOrb(t,e){const i=this.memoryOrbs.getNodeById(t);if(!i||this.fairytaleCourier.isFetching)return;this.clearParcel(),this.isModalOpen=!0,this.controls.enabled=!1,this.hoveredOrbId=null,this.callbacks.onMemoryOrbHover(null,null),this.savedCameraPos.copy(this.camera.position),this.savedTarget.copy(this.controls.target),Re.to(this.camera.position,{x:.15,y:5.05,z:16.8,duration:.95,ease:"power2.out"}),Re.to(this.controls.target,{x:0,y:3.72,z:.75,duration:.95,ease:"power2.out"});const n=new I;this.fairytaleCourier.dispatchFetchOrb(t,()=>(i.pivot.getWorldPosition(n),n),()=>this.treeSystem.group.rotation.y,{onBoyWhistle:()=>{this.callbacks.onBoyWhistle()},onPlucked:()=>{this.memoryOrbs.setPluckedOrbId(t),this.callbacks.onCourierPluck()},onDelivered:()=>{this.callbacks.onCourierDeliver(),Re.to(this.camera.position,{x:.28,y:1.72,z:6.15,duration:.68,ease:"power2.out"}),Re.to(this.controls.target,{x:.24,y:1.06,z:2.78,duration:.68,ease:"power2.out"})},onOpenReady:()=>{e()}})}returnFromMemoryOrb(){this.isModalOpen=!1,this.memoryOrbs.setPluckedOrbId(null),this.fairytaleCourier.finishDelivery(),Re.to(this.camera.position,{x:this.savedCameraPos.x,y:this.savedCameraPos.y,z:this.savedCameraPos.z,duration:1.1,ease:"power2.inOut"}),Re.to(this.controls.target,{x:this.savedTarget.x,y:this.savedTarget.y,z:this.savedTarget.z,duration:1.1,ease:"power2.inOut",onComplete:()=>{this.isModalOpen||(this.controls.enabled=!0)}})}playFinalePanorama(){this.clearParcel(),this.isModalOpen=!0,this.controls.enabled=!1,this.memoryOrbs.setPluckedOrbId(null),this.fairytaleCourier.finishDelivery(),this.fairytaleCourier.enterFinaleBackViewPose();const t=Re.timeline(),e=this.getPortraitMetrics();t.to(this.camera.position,{x:1.65,y:4.15,z:21.2+e.pull*1.1,duration:2.35,ease:"power2.inOut"},0),t.to(this.controls.target,{x:-2.4,y:4.45,z:-8,duration:2.35,ease:"power2.inOut"},0),t.call(()=>{this.meteorShower.triggerGrandShower(24,!0),this.fairytaleCourier.setPointingAtMeteors(!0),this.callbacks.onFinaleMeteorsStart()},void 0,2.45),t.call(()=>{this.distantMountain.ignite(),this.isModalOpen=!1,this.controls.enabled=!0,this.callbacks.onFinaleMountainIgnite()},void 0,5.3)}resetViewAndCouple(){if(this.interactionStage!=="explore"||this.isMorphing||this.fairytaleCourier.isFetching||this.isModalOpen)return!1;this.fairytaleCourier.resetCoupleToFront();const t=this.getPortraitMetrics(),e=this.morphStage==="giftbox"?3.45:this.morphStage==="heart"?4.3:3.8,i=this.morphStage==="tree"?.55:0,n=(this.morphStage==="tree"?16.8:16.2)+t.pull;return Re.to(this.camera.position,{x:0,y:5.15,z:n,duration:1.35,ease:"power2.inOut"}),Re.to(this.controls.target,{x:0,y:e,z:i,duration:1.35,ease:"power2.inOut"}),!0}setModalOpen(t){t&&this.clearParcel(),this.isModalOpen=t,!t&&this.interactionStage==="explore"?this.controls.enabled=!0:t&&(this.controls.enabled=!1)}prepareRidge(){const t=this.distantMountain.group;t.visible=!1,t.traverse(e=>{if(!(e instanceof bt))return;const i=e.material;i instanceof Dt&&(i.uniforms.uValleyReveal?i.uniforms.uValleyReveal=this.ridgeReveal:i.name==="SolsticeRidge"&&(i.uniforms.uValleyReveal=this.ridgeReveal,i.fragmentShader=`
          uniform float uValleyReveal;
          ${Ut.bayer}
          varying vec3 vColor;
          void main() {
            if (uValleyReveal < .5 + bayer4(gl_FragCoord.xy)) discard;
            gl_FragColor = vec4(vColor, 1.);
          }
        `))})}updateRidge(){const{groundAlpha:t,growTime:e,windowView:i}=this.state,r=this.interactionStage!=="stargate"&&i<=.001?t*pt.smoothstep(e,.8,.997):0;this.ridgeReveal.value=r,this.distantMountain.group.visible=r>0}animate=()=>{this.rafId=window.requestAnimationFrame(this.animate);const t=Math.min(this.clock.getDelta(),.05),e=this.clock.getElapsedTime(),i=this.audioEngine.update(e);if(this.interactionStage==="stargate"&&(this.gateParallaxCur.x+=(this.gateParallaxTarget.x-this.gateParallaxCur.x)*.05,this.gateParallaxCur.y+=(this.gateParallaxTarget.y-this.gateParallaxCur.y)*.05,this.camera.position.x=this.gateParallaxCur.x*.85,this.camera.position.y=5.2-this.gateParallaxCur.y*.52,this.controls.target.set(0,5.2,22)),this.hoveredOrbId!==null&&this.interactionStage==="explore"&&!this.isModalOpen){const r=this.memoryOrbs.getNodeById(this.hoveredOrbId),o=this.memoryOrbs.getOrbScreenPosition(this.hoveredOrbId,this.camera);this.callbacks.onMemoryOrbHover(r?r.item:null,o)}this.isMountainHovered&&this.interactionStage==="explore"&&!this.isModalOpen&&this.callbacks.onMountainBeaconHover(this.distantMountain.getScreenPosition(this.camera));const n=Math.max(this.state.giftMorph,this.state.heartMorph);if(this.auroraSky.update(e,i,this.state.reveal,n,this.state.windowView,this.state.roseIntro),this.portal.update(e,i),this.radialCurtain.update(e),this.snowEnv.group.visible=this.state.groundAlpha>.01,this.snowEnv.update(e,i,pt.smoothstep(this.state.growTime,.15,.75),n,this.state.groundAlpha),this.giftCluster.update(t,this.state.growTime,n),this.fairytaleCourier.update(e,this.camera,n),this.updateRidge(),this.distantMountain.update(e,this.camera,this.isMountainHovered),this.treeSystem.update(e,t,this.camera,i,this.state.growTime,this.state.giftMorph,this.state.heartMorph,this.state.lidOpen,this.isNorthStarHovered,this.isGiftBoxHovered),this.memoryOrbs.update(e,t,this.camera,i,this.state.growTime,n,this.hoveredOrbId),this.lighting.update(e,pt.smoothstep(this.state.growTime,.15,.75),this.state.giftMorph,this.state.heartMorph,t),this.meteorShower.update(t,this.camera,this.state.growTime>.85),this.interactionStage==="explore"){const r=pt.smoothstep(this.state.giftMorph,.48,.96)*(1-pt.smoothstep(this.state.heartMorph,.01,.38)),o=.277+Math.min(.092,i.bass*.078+i.beatPulse*.044);this.bloomPass.strength=pt.lerp(o,.124,r),this.bloomPass.threshold=.803+.154*r}this.controls.update(),Math.abs(this.state.camRoll)>5e-4&&this.camera.rotateZ(this.state.camRoll),this.composer.render()};dispose(){window.cancelAnimationFrame(this.rafId),window.removeEventListener("resize",this.handleResize),window.removeEventListener("pointermove",this.handleGlobalPointerMove),this.canvas.removeEventListener("pointerdown",this.handlePointerDown),this.canvas.removeEventListener("pointerup",this.handlePointerUp),this.canvas.removeEventListener("pointercancel",this.clearParcel),this.canvas.removeEventListener("pointerleave",this.clearParcel),this.lighting.dispose(),this.giftCluster.dispose(),this.controls.dispose(),this.auroraSky.dispose(),this.snowEnv.dispose();for(const t of this.composer.passes)t.dispose();this.composer.dispose(),this.renderer.dispose()}}const zu=new Map;function ZM(s){const t=zu.get(s.id);if(t)return t;const e=document.createElement("canvas");e.width=760,e.height=570;const i=e.getContext("2d");if(!i)return"";const n=[["#151924","#1f2536","#2c2938"],["#141c26","#1e2c3a","#2b2c3d"],["#132024","#1d3236","#28363c"],["#1b1824","#2a2234","#382a38"],["#191b26","#262538","#352d3c"],["#121d28","#1b2c3d","#293544"],["#161b29","#232940","#333146"],["#1c1822","#2d2130","#3c2b38"],["#121d24","#1b2e35","#2a3342"]],[r,o,a]=n[(s.id-1)%n.length],l=i.createLinearGradient(0,0,e.width,e.height);l.addColorStop(0,r),l.addColorStop(.55,o),l.addColorStop(1,a),i.fillStyle=l,i.fillRect(0,0,e.width,e.height);const c=i.createRadialGradient(e.width*.56,e.height*.36,20,e.width*.52,e.height*.44,e.width*.62);c.addColorStop(0,"rgba(222, 214, 198, 0.14)"),c.addColorStop(.45,"rgba(154, 186, 196, 0.08)"),c.addColorStop(1,"rgba(18, 22, 34, 0.0)"),i.fillStyle=c,i.fillRect(0,0,e.width,e.height);let h=s.id*9973+131;const u=()=>(h=h*16807%2147483647,(h-1)/2147483646);for(let p=0;p<42;p++){const y=44+u()*(e.width-88),x=44+u()*(e.height-120),_=.6+u()*1.15,S=.18+u()*.45;i.fillStyle=`rgba(244, 238, 226, ${S.toFixed(3)})`,i.beginPath(),i.arc(y,x,_,0,Math.PI*2),i.fill()}for(let p=0;p<1800;p++){const y=u()*e.width,x=u()*e.height,_=u()>.5?255:0;i.fillStyle=`rgba(${_}, ${_}, ${_}, ${(.015+u()*.025).toFixed(3)})`,i.fillRect(y,x,1.3,1.3)}const d=28;i.strokeStyle="rgba(235, 225, 206, 0.18)",i.lineWidth=1,i.strokeRect(d,d,e.width-d*2,e.height-d*2);const m=8;i.strokeStyle="rgba(235, 225, 206, 0.36)",[[d,d],[e.width-d,d],[d,e.height-d],[e.width-d,e.height-d]].forEach(([p,y])=>{i.beginPath(),i.moveTo(p-m,y),i.lineTo(p+m,y),i.moveTo(p,y-m),i.lineTo(p,y+m),i.stroke()});const v=String(s.id).padStart(2,"0");i.textAlign="center",i.textBaseline="middle",i.fillStyle="rgba(222, 204, 174, 0.72)",i.font='400 13px "Cinzel", "Cormorant Garamond", serif',i.fillText(`PLATE  NO. ${v}`,e.width/2,e.height/2-44),i.strokeStyle="rgba(222, 204, 174, 0.32)",i.beginPath(),i.moveTo(e.width/2-22,e.height/2-22),i.lineTo(e.width/2+22,e.height/2-22),i.stroke(),i.fillStyle="rgba(246, 240, 230, 0.92)",i.font='400 24px "Noto Serif SC", serif',i.fillText(s.title,e.width/2,e.height/2+8),i.fillStyle="rgba(222, 204, 174, 0.62)",i.font='italic 400 16px "Cormorant Garamond", serif',i.fillText(s.date,e.width/2,e.height/2+44),i.fillStyle="rgba(232, 224, 212, 0.42)",i.font='300 12px "Noto Serif SC", sans-serif',i.fillText(`放置照片至 public/photos/${s.id}.jpg 即可冲印替换`,e.width/2,e.height-52);const g=i.createRadialGradient(e.width/2,e.height/2,e.width*.25,e.width/2,e.height/2,e.width*.68);g.addColorStop(0,"rgba(0, 0, 0, 0)"),g.addColorStop(1,"rgba(8, 10, 16, 0.46)"),i.fillStyle=g,i.fillRect(0,0,e.width,e.height);const f=e.toDataURL("image/png");return zu.set(s.id,f),f}class JM{memoryModal=document.getElementById("memory-modal");orbOpenBurst=document.getElementById("orb-open-burst");polaroidCard=document.getElementById("polaroid-card");memoryImg=document.getElementById("memory-img");memoryIndex=document.getElementById("memory-index");memoryDate=document.getElementById("memory-date");memoryTitle=document.getElementById("memory-title");memoryCaption=document.getElementById("memory-caption");memoryCloseBtn=document.getElementById("memory-close-btn");envelopeModal=document.getElementById("envelope-modal");mountainRevealModal=document.getElementById("mountain-reveal-modal");mountainRevealCard=document.getElementById("mountain-reveal-card");mountainRevealMessage=document.getElementById("mountain-reveal-message");mountainRevealSub=document.getElementById("mountain-reveal-sub");mountainRevealCloseBtn=document.getElementById("mountain-reveal-close-btn");mountainOpenLetterBtn=document.getElementById("mountain-open-letter-btn");envelopeStage=document.getElementById("envelope-stage");waxEnvelopeBtn=document.getElementById("wax-envelope-btn");envelopeTo=document.getElementById("envelope-to");letterPaper=document.getElementById("letter-paper");letterHeading=document.getElementById("letter-heading");letterDateLine=document.getElementById("letter-date-line");letterContent=document.getElementById("letter-content");letterFooter=document.querySelector(".letter-footer");letterSignature=document.getElementById("letter-signature");letterCloseBtn=document.getElementById("letter-close-btn");toastEl=document.getElementById("toast");toastTimer=null;typewriterTimer=null;onMemoryClosedCb=null;onLetterClosedCb=null;onEnvelopeOpenedCb=null;onMountainClosedCb=null;onMountainOpenLetterCb=null;constructor(){this.syncFromConfig(),this.memoryCloseBtn.addEventListener("click",()=>this.closeMemoryModal()),this.memoryModal.addEventListener("click",t=>{t.target===this.memoryModal&&this.closeMemoryModal()}),this.waxEnvelopeBtn.addEventListener("click",()=>this.openLetterFromEnvelope()),this.letterCloseBtn.addEventListener("click",()=>this.closeLetterModal()),this.envelopeModal.addEventListener("click",t=>{t.target===this.envelopeModal&&!this.letterPaper.classList.contains("hidden")&&this.closeLetterModal()}),this.mountainRevealCloseBtn.addEventListener("click",()=>this.closeMountainReveal()),this.mountainRevealModal.addEventListener("click",t=>{t.target===this.mountainRevealModal&&this.closeMountainReveal()}),this.mountainOpenLetterBtn.addEventListener("click",()=>{const t=this.onMountainOpenLetterCb;this.onMountainClosedCb=null,this.onMountainOpenLetterCb=null,this.mountainRevealModal.classList.add("hidden"),this.mountainRevealModal.setAttribute("aria-hidden","true"),t&&t()}),window.addEventListener("keydown",t=>{t.key==="Escape"&&(this.memoryModal.classList.contains("hidden")?this.mountainRevealModal.classList.contains("hidden")?!this.envelopeModal.classList.contains("hidden")&&!this.letterPaper.classList.contains("hidden")&&this.closeLetterModal():this.closeMountainReveal():this.closeMemoryModal())})}syncFromConfig(){this.mountainRevealMessage.textContent=xe.mountainReveal.message,this.mountainRevealSub.textContent=xe.mountainReveal.subtitle,this.envelopeTo.textContent=`致 ${xe.recipientName}`,this.letterHeading.textContent=xe.loveLetter.heading,this.letterDateLine.textContent=xe.loveLetter.dateLine,this.letterSignature.textContent=xe.loveLetter.signature}showToast(t,e=3400){this.toastEl.textContent=t,this.toastEl.classList.remove("hidden"),this.toastTimer!==null&&window.clearTimeout(this.toastTimer),this.toastTimer=window.setTimeout(()=>{this.toastEl.classList.add("hidden")},e)}openMemoryModal(t,e){this.onMemoryClosedCb=e;const i=String(t.id).padStart(2,"0");this.memoryIndex.textContent=`NO. ${i} / 09`,this.memoryDate.textContent=t.date,this.memoryTitle.textContent=t.title,this.memoryCaption.textContent=t.caption,this.polaroidCard.classList.remove("is-landscape","is-portrait","is-tall"),this.polaroidCard.style.width="";const n=()=>{const o=this.memoryImg.naturalWidth,a=this.memoryImg.naturalHeight;if(!o||!a)return;const l=o/a,c=window.innerHeight,h=window.innerWidth;if(this.polaroidCard.classList.remove("is-landscape","is-portrait","is-tall"),l<.64&&h>=540)this.polaroidCard.classList.add("is-tall"),this.polaroidCard.style.width="";else if(l<1.12){this.polaroidCard.classList.add("is-portrait");const u=Math.min(c*.54,450),d=Math.min(372,Math.max(250,Math.round(u*l))),m=Math.floor(h*.9);this.polaroidCard.style.width=`${Math.min(d+36,m)}px`}else{this.polaroidCard.classList.add("is-landscape");const u=Math.min(c*.54,390),d=Math.min(520,Math.max(320,Math.round(u*l))),m=Math.floor(h*.9);this.polaroidCard.style.width=`${Math.min(d+36,m)}px`}},r=ZM(t);this.memoryImg.onload=n,this.memoryImg.onerror=()=>{this.memoryImg.onerror=null,this.memoryImg.src=r},this.memoryImg.src=t.photo,this.memoryImg.complete&&this.memoryImg.naturalWidth>0&&n(),this.memoryModal.classList.remove("hidden"),this.memoryModal.setAttribute("aria-hidden","false"),this.orbOpenBurst.classList.remove("active"),this.polaroidCard.classList.remove("orb-opening"),this.polaroidCard.offsetWidth,this.orbOpenBurst.classList.add("active"),this.polaroidCard.classList.add("orb-opening")}closeMemoryModal(){if(this.memoryModal.classList.contains("hidden"))return;this.orbOpenBurst.classList.remove("active"),this.polaroidCard.classList.remove("orb-opening"),this.memoryModal.classList.add("hidden"),this.memoryModal.setAttribute("aria-hidden","true");const t=this.onMemoryClosedCb;this.onMemoryClosedCb=null,t&&t()}openMountainReveal(t,e){this.onMountainOpenLetterCb=t,this.onMountainClosedCb=e,this.mountainRevealModal.classList.remove("hidden"),this.mountainRevealModal.setAttribute("aria-hidden","false"),this.mountainRevealCard.classList.remove("revealing"),this.mountainRevealCard.offsetWidth,this.mountainRevealCard.classList.add("revealing")}closeMountainReveal(){if(this.mountainRevealModal.classList.contains("hidden"))return;this.mountainRevealModal.classList.add("hidden"),this.mountainRevealModal.setAttribute("aria-hidden","true"),this.mountainRevealCard.classList.remove("revealing");const t=this.onMountainClosedCb;this.onMountainClosedCb=null,this.onMountainOpenLetterCb=null,t&&t()}openFinaleEnvelope(t,e){this.onEnvelopeOpenedCb=t,this.onLetterClosedCb=e,this.envelopeStage.classList.remove("hidden"),this.letterPaper.classList.add("hidden"),this.envelopeModal.classList.remove("hidden"),this.envelopeModal.setAttribute("aria-hidden","false")}reopenLetterDirectly(t){this.onLetterClosedCb=t,this.envelopeStage.classList.add("hidden"),this.letterPaper.classList.remove("hidden"),this.envelopeModal.classList.remove("hidden"),this.envelopeModal.setAttribute("aria-hidden","false"),this.renderLetterImmediately()}openLetterFromEnvelope(){this.onEnvelopeOpenedCb&&(this.onEnvelopeOpenedCb(),this.onEnvelopeOpenedCb=null),this.envelopeStage.classList.add("hidden"),this.letterPaper.classList.remove("hidden"),this.startTypewriter()}startTypewriter(){this.typewriterTimer!==null&&window.clearInterval(this.typewriterTimer),this.letterContent.innerHTML="",this.letterFooter.classList.remove("visible");const t=xe.loveLetter.paragraphs;let e=0,i=0,n=document.createElement("p");this.letterContent.appendChild(n),this.typewriterTimer=window.setInterval(()=>{if(e>=t.length){this.typewriterTimer!==null&&(window.clearInterval(this.typewriterTimer),this.typewriterTimer=null),this.letterFooter.classList.add("visible");return}const r=t[e];i++,n.textContent=r.slice(0,i),i>=r.length&&(e++,i=0,e<t.length&&(n=document.createElement("p"),this.letterContent.appendChild(n)))},46)}renderLetterImmediately(){this.typewriterTimer!==null&&(window.clearInterval(this.typewriterTimer),this.typewriterTimer=null),this.letterContent.innerHTML="",xe.loveLetter.paragraphs.forEach(t=>{const e=document.createElement("p");e.textContent=t,this.letterContent.appendChild(e)}),this.letterFooter.classList.add("visible")}closeLetterModal(){this.typewriterTimer!==null&&(window.clearInterval(this.typewriterTimer),this.typewriterTimer=null),this.envelopeModal.classList.add("hidden"),this.envelopeModal.setAttribute("aria-hidden","true");const t=this.onLetterClosedCb;this.onLetterClosedCb=null,t&&t()}isAnyModalOpen(){return!this.memoryModal.classList.contains("hidden")||!this.mountainRevealModal.classList.contains("hidden")||!this.envelopeModal.classList.contains("hidden")}}const al="aurora_vault_pass_v1";async function QM(s,t){const e=new Uint8Array(s);if(e.byteLength<44)throw new Error("Invalid vault");const i=e.slice(0,16),n=e.slice(16,28),r=e.slice(28),o=new TextEncoder,a=await window.crypto.subtle.importKey("raw",o.encode(t),"PBKDF2",!1,["deriveKey"]),l=await window.crypto.subtle.deriveKey({name:"PBKDF2",salt:i,iterations:12e4,hash:"SHA-256"},a,{name:"AES-GCM",length:256},!1,["decrypt"]),c=await window.crypto.subtle.decrypt({name:"AES-GCM",iv:n},l,r),h=new TextDecoder().decode(c);return JSON.parse(h)}function t2(s,t="image/jpeg"){const e=window.atob(s),i=new Uint8Array(e.length);for(let r=0;r<e.length;r++)i[r]=e.charCodeAt(r);const n=new Blob([i],{type:t});return URL.createObjectURL(n)}function e2(s){xe.recipientName=s.recipientName,xe.senderName=s.senderName,xe.mountainReveal.message=s.mountainReveal.message,xe.mountainReveal.subtitle=s.mountainReveal.subtitle,xe.loveLetter.heading=s.loveLetter.heading,xe.loveLetter.dateLine=s.loveLetter.dateLine,xe.loveLetter.paragraphs=[...s.loveLetter.paragraphs],xe.loveLetter.signature=s.loveLetter.signature;for(const t of s.memories){const e=xe.memories.find(i=>i.id===t.id);if(e){e.title=t.title,e.date=t.date,e.caption=t.caption;const i=s.photos[String(t.id)];i&&(e.photo=t2(i))}}}class i2{constructor(t){this.onUnlocked=t,this.formEl.addEventListener("submit",i=>{i.preventDefault(),this.tryUnlock(this.inputEl.value.trim())});const e=window.sessionStorage.getItem(al);e?this.tryUnlock(e,!0):window.setTimeout(()=>this.inputEl.focus(),250)}gateEl=document.getElementById("vault-gate");formEl=document.getElementById("vault-form");inputEl=document.getElementById("vault-input");submitBtn=document.getElementById("vault-submit-btn");errorEl=document.getElementById("vault-error");cachedVaultBuf=null;unlocked=!1;isLocked(){return!this.unlocked}async loadVaultBuffer(){if(this.cachedVaultBuf)return this.cachedVaultBuf;const t=await fetch("./vault.enc");if(!t.ok)throw new Error("Failed to load encrypted vault");return this.cachedVaultBuf=await t.arrayBuffer(),this.cachedVaultBuf}async tryUnlock(t,e=!1){if(!(!t||this.unlocked)){this.submitBtn.disabled=!0,this.errorEl.textContent=e?"":"正在解锁星光记忆…",this.errorEl.classList.remove("is-error");try{const i=await this.loadVaultBuffer(),n=await QM(i,t);e2(n),this.unlocked=!0,window.sessionStorage.setItem(al,t),this.gateEl.classList.add("unlocked"),this.gateEl.setAttribute("aria-hidden","true"),this.onUnlocked()}catch{this.submitBtn.disabled=!1,e?window.sessionStorage.removeItem(al):(this.errorEl.textContent="暗号不对哦，再想想我们的专属暗号 ✦",this.errorEl.classList.add("is-error"),this.inputEl.classList.remove("shake"),this.inputEl.offsetWidth,this.inputEl.classList.add("shake"),this.inputEl.select())}}}}const n2=document.getElementById("preloader"),s2=document.getElementById("webgl-canvas"),r2=document.getElementById("stargate-ui"),a2=document.getElementById("stargate-enter-btn"),o2=document.getElementById("hud"),ol=document.getElementById("orb-counter"),Df=document.getElementById("orb-count-text"),La=document.getElementById("orb-tooltip"),l2=document.getElementById("orb-tooltip-num"),c2=document.getElementById("orb-tooltip-title"),Dr=document.getElementById("mountain-tooltip"),h2=document.getElementById("audio-toggle-btn"),u2=document.getElementById("audio-bars"),Lf=document.getElementById("audio-label"),Xa=document.getElementById("hud-tip"),If=document.getElementById("hud-whisper-bar"),Ia=document.getElementById("reset-view-btn"),pn=document.getElementById("merry-christmas-banner"),Jc=window.matchMedia("(pointer: coarse)").matches||/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);Jc&&(If.classList.add("is-mobile-action"),Xa.textContent="单指旋转 · 点水晶球与礼盒 · 点此或北极星启封大礼盒");const ge=new Wf(xe.bgmPath),Be=new JM,Of=new i2(()=>{Be.syncFromConfig()});let Uf=!1,dc=!1,go=!1,ll=null;async function Ff(){const{mode:s}=await ge.unlockAndStart();Lf.textContent=s==="file"?"圣诞旋律":"星夜八音盒"}function ku(s=4600){pn.classList.remove("hidden","dissolving"),pn.setAttribute("aria-hidden","false"),pn.offsetWidth,pn.classList.add("showing"),ll!==null&&window.clearTimeout(ll),ll=window.setTimeout(()=>{pn.classList.remove("showing"),pn.classList.add("dissolving"),window.setTimeout(()=>{pn.classList.add("hidden"),pn.classList.remove("dissolving"),pn.setAttribute("aria-hidden","true")},1050)},s)}function as(s){Xa.classList.add("fading"),window.setTimeout(()=>{Xa.textContent=s,Xa.classList.remove("fading")},200)}function d2(s){if(Jc){as(s==="giftbox"?"轻点眼前大礼盒或点此 · 解开缎带，唤醒心底炽热":s==="heart"?"单指旋赏极光之心 · 轻点爱心或点此重聚星树":"单指旋转 · 点水晶球与礼盒 · 点此或北极星启封大礼盒");return}as(s==="giftbox"?"轻触眼前礼盒或按空格 · 解开缎带，唤醒心底炽热":s==="heart"?"旋赏跃动极光之心 · 轻触爱心或按空格重聚星树":"旋镜赏星芒 · 拾枝间九枚水晶 · 轻触北极星或空格启封冬夜礼盒")}function ao(){if(!go||Be.isAnyModalOpen())return;const s=ii.getMorphStage(),t=ii.advanceMorphStage();t!==s&&(ge.playChime(t==="heart"?1.28:1.12),d2(t),t==="heart"?Be.showToast("♥ 丝带轻解，跃动的极光之心为你而出 ♥",3400):t==="tree"&&Be.showToast("❄ 万千星尘回旋，重聚在你的极光树下 ❄",2800))}function Nf(){Uf=!0,dc=!1,ge.playChime(1.22),Be.showToast("✦ 九枚星光已尽数珍藏 · 与他共望极光夜空 ✦",3200),ii.playFinalePanorama()}function f2(s){if(!s){Dr.classList.add("hidden");return}Dr.style.left=`${s.x.toFixed(1)}px`,Dr.style.top=`${s.y.toFixed(1)}px`,Dr.classList.remove("hidden")}function p2(){Be.isAnyModalOpen()||(Dr.classList.add("hidden"),ge.playChime(1.38),ii.setModalOpen(!0),ii.meteorShower.triggerGrandShower(14,!0),Be.openMountainReveal(()=>{Be.openFinaleEnvelope(()=>{ge.playChime(1),ii.meteorShower.triggerGrandShower(14,!0)},()=>{ii.setModalOpen(!1),Be.showToast("✦ 轻触远处山巅微光，可随时重温星光告白与信笺 ✦",3400)})},()=>{ii.setModalOpen(!1)}))}function m2(s){if(Be.isAnyModalOpen())return;ge.playChime(.95+s.id*.04);const{newlyVisited:t,visitedCount:e}=ii.memoryOrbs.markVisited(s.id);Df.textContent=`${e} / ${xe.memories.length}`,t&&(ol.classList.remove("orb-pulse"),ol.offsetWidth,ol.classList.add("orb-pulse")),t&&e===xe.memories.length&&!Uf&&(dc=!0),ii.flyToMemoryOrb(s.id,()=>{ge.playChime(1.34),Be.openMemoryModal(s,()=>{dc?Nf():ii.returnFromMemoryOrb()})})}function g2(s,t){if(!s||!t){La.classList.add("hidden");return}l2.textContent=`✦ ${String(s.id).padStart(2,"0")}`,c2.textContent=s.title,La.style.left=`${t.x.toFixed(1)}px`,La.style.top=`${t.y.toFixed(1)}px`,La.classList.remove("hidden")}const ii=new KM(s2,xe.memories,ge,{onStargateActivate:()=>{Ff(),ge.playChime(.92),r2.classList.add("hidden")},onStargateAlign:()=>{ge.playChime(1.26)},onWormholeLaunch:()=>{ge.playChime(1.48)},onGrowthStarIgnite:()=>{ge.playChime(1.32)},onExploreReady:()=>{go=!0,o2.classList.remove("hidden"),new URLSearchParams(window.location.search).get("previewFinale")==="1"?(xe.memories.forEach(s=>ii.memoryOrbs.markVisited(s.id)),Df.textContent=`${xe.memories.length} / ${xe.memories.length}`,ku(2400),window.setTimeout(()=>Nf(),650)):ku(4800)},onParcelOpen:(s,t,e)=>{const i=[1,1.125,1.25,1.375,1.5];ge.playChime(i[s%i.length]*(e?1.06:1)),Be.showToast(e?`✦ 「${t}」又为你转了一圈 ✦`:`✦ 拆开圣诞礼盒 · 获得「${t}」 ✦`,e?1700:2800)},onGiftFormed:()=>{ge.playChime(1.18)},onHeartFormed:()=>{ge.playChime(1.32)},onCoupleArrived:()=>{ge.playChime(1.22),Be.showToast("✦ 星雪落下，树下多了一对牵手看极光的身影 · 点一颗水晶球听他吹口哨召唤小鹿吧 ✦",5200)},onBoyWhistle:()=>{ge.playWhistle()},onCourierPluck:()=>{ge.playChime(1.42)},onCourierDeliver:()=>{ge.playChime(1.18)},onFinaleMeteorsStart:()=>{ge.playChime(1.35),Be.showToast("✦ 极光流星雨正悄然划落天际，顺着他指的方向看去… ✦",3200)},onFinaleMountainIgnite:()=>{ge.playChime(1.44),as("顺着流星坠落的远方 · 轻触山巅点点微光"),Be.showToast("✦ 远处山巅亮起了点点微光 · 轻触那束星光看看吧 ✦",5200)},onMountainBeaconHover:f2,onMountainBeaconClick:p2,onNorthStarClick:ao,onGiftBoxClick:ao,onMemoryOrbClick:m2,onMemoryOrbHover:g2});a2.addEventListener("click",()=>{Of.isLocked()||ii.activateStargateOneTake()});window.requestAnimationFrame(()=>{window.requestAnimationFrame(()=>{n2.classList.add("hidden")})});If.addEventListener("click",()=>{Jc&&ao()});h2.addEventListener("click",()=>{Ff().then(()=>{const s=ge.toggleMute();u2.classList.toggle("muted",s),Lf.textContent=s?"音乐已静音":ge.getModeLabel()})});Ia.addEventListener("click",()=>{!go||Be.isAnyModalOpen()||ii.resetViewAndCouple()&&(Ia.classList.remove("spinning"),Ia.offsetWidth,Ia.classList.add("spinning"),ge.playChime(1.15),Be.showToast("✦ 视角与牵手身影已轻柔归位 ✦",2400))});window.addEventListener("keydown",s=>{Of.isLocked()||s.code==="Space"&&go&&!Be.isAnyModalOpen()&&(s.preventDefault(),ao())});window.addEventListener("pagehide",()=>{ge.dispose(),ii.dispose()});
