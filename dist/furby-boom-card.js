/*!
MIT License

Copyright (c) 2026 Oleksiy Antonov

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

----

MIT License

Copyright (c) 2026 Benji

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

----

Copyright (c) 2013 Igor Afanasyev, https://github.com/iafan/Hacksby

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
var O={0:16386,1:16943,X:17500,3:18057,2:18614};function d(r){let e=O[r];if(e===void 0)throw new Error(`Unknown ComAir symbol '${r}'`);return e}var s=44100,y=s/2,T=.016,P=.004,E=.005,h=.005,S=.5-h*2,u=220,x=s*h;var _=["0000","0110","0210","0300","1023","1133","1233","1323","0120","0201","0330","1021","1103","1222","1313","2021","0220","0330","1000","1110","1203","1313","2000","2110","0300","1011","1120","1201","1323","2011","2120","2201","1033","1123","1223","1333","2033","2123","2223","2333","1113","1232","1303","2031","2113","2232","2303","3012","1213","1303","2010","2100","2213","2303","3033","3123","1333","2001","2130","2211","2333","3022","3113","3232"];function U(r){return r.toString(2).padStart(6,"0")}function z(r){let e="";for(let t=0;t<r.length;t+=2)e+=parseInt(r.slice(t,t+2),2).toString();return e}var I="1032";function C(r){if(!Number.isInteger(r)||r<0||r>1023)throw new RangeError("Command number must be in [0..1023] range");let e=r>>5,t=(r&31)+32,n=o=>z("11"+U(o))+_[o]+I;return[n(e),n(t)]}var W=2*Math.PI,w=class{buffer;count=0;constructor(e=7e4){this.buffer=new Float32Array(e)}push(e){if(this.count>=this.buffer.length){let t=new Float32Array(this.buffer.length*2);t.set(this.buffer),this.buffer=t}this.buffer[this.count++]=e}toFloat32Array(){return this.buffer.slice(0,this.count)}};function v(r,e){let t=Math.round(e*s);for(let n=0;n<t;n++)r.push(0)}function m(r,e,t,n,o,i){let a=(e+t)/2,l=Math.round(n*s);for(let c=0;c<l;c++){let N=c/s,G=c/(l-1)*(a-e)+e,D=W*N*G,p=1;o>0&&c<o&&(p=c/(o+1)*p),i>0&&l-1-c<i&&(p=(l-1-c)/(i+1)*p),r.push(Math.sin(D)*p)}}function X(r,e){let t=e.split(""),n=t.length-1;m(r,y,d(t[0]),h,x,u);for(let o=0;o<=n;o++){let i=d(t[o]);m(r,i,i,T,u,u),o<n&&m(r,i,d(t[o+1]),P,u,u)}m(r,d(t[n]),y,h,u,x)}function F(r,e){let t=["",...e.split(""),""].join("X");X(r,t)}function M(r){let[e,t]=C(r),n=new w;return v(n,E),F(n,e),v(n,S),F(n,t),v(n,E),n.toFloat32Array()}var Q=4e3,V=8e3;function H(r,e,t){return new Promise((n,o)=>{let i=setTimeout(()=>o(new Error(t)),e);r.then(a=>{clearTimeout(i),n(a)},a=>{clearTimeout(i),o(a)})})}var f=class{ctx=null;pendingResume=null;queue=Promise.resolve();playbackHandlers=[];onPlaybackChange(e){this.playbackHandlers.push(e)}setPlaying(e){this.playbackHandlers.forEach(t=>t(e))}getContext(){if(!this.ctx){let e=window.AudioContext??window.webkitAudioContext;try{this.ctx=new e({sampleRate:s})}catch{this.ctx=new e}}return this.ctx}unlock(){let e=this.getContext();e.state==="suspended"&&!this.pendingResume&&(this.pendingResume=e.resume(),this.pendingResume.catch(()=>{}))}async send(e){let t=this.queue.then(()=>this.playNow(e));return this.queue=t.catch(()=>{}),t}async playNow(e){let t=this.getContext();try{let n=this.pendingResume;this.pendingResume=null,(n||t.state==="suspended")&&await H(n??t.resume(),Q,"Audio didn't resume in time - try tapping again");let o=M(e),i=t.createBuffer(1,o.length,s);i.copyToChannel(o,0);let a=t.createBufferSource();a.buffer=i,a.connect(t.destination),this.setPlaying(!0);try{await H(new Promise(l=>{a.onended=()=>l(),a.start()}),V,"Playback got stuck - try tapping again")}finally{this.setPlaying(!1)}}catch(n){throw this.ctx=null,t.close().catch(()=>{}),n}}};var g="furby-boom-card",B=[[350,"Feed","F\xFCttern"],[869,"Talk","Sprechen"],[868,"Sing","Singen"],[863,"Laugh","Lachen"],[864,"Burp","R\xFClpsen"],[862,"Sleep","Schlafen"]],R={en:{hint:"Wake Furby and place it near this device. Start at a low speaker volume.",playing:"Playing command\u2026",played:"Tone played. Check Furby for a reaction.",failed:"Could not play the command. Check audio output and try again."},de:{hint:"Wecke Furby und stelle ihn neben dieses Ger\xE4t. Beginne mit niedriger Lautst\xE4rke.",playing:"Befehl wird abgespielt\u2026",played:"Ton abgespielt. Achte auf Furbys Reaktion.",failed:"Ton konnte nicht abgespielt werden. Pr\xFCfe die Audioausgabe und versuche es erneut."}},q=new f;function b(r){if(r===null)throw new Error("Furby Boom card template is incomplete.");return r}var A=!1,L=class extends HTMLElement{heading;hint;status;buttons;language="en";constructor(){super();let e=this.attachShadow({mode:"open"});e.innerHTML=`
      <style>
        :host { display: block; min-width: 0; height: 100%; }
        ha-card {
          display: block;
          box-sizing: border-box;
          container-type: inline-size;
          height: 100%;
          color: var(--primary-text-color, #222);
        }
        /* Buttons stretch to fill a fixed-height host (wall-display grid cell or fullscreen phone). */
        .panel {
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          height: 100%;
          padding: clamp(16px, 4cqi, 48px);
        }
        h2 { margin: 0; font-size: clamp(1.5rem, 5cqi, 3rem); overflow-wrap: anywhere; }
        .actions {
          flex: 1 1 auto;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          grid-auto-rows: minmax(min-content, 1fr);
          gap: clamp(10px, 2cqi, 24px);
        }
        /* Fullscreen leaves room for the mobile Back button above and the dock below. */
        :host([fullscreen]) { height: 100dvh; }
        :host([fullscreen]) ha-card { border: 0; border-radius: 0; }
        :host([fullscreen]) .panel {
          padding:
            calc(var(--furby-inset-top, 60px) + env(safe-area-inset-top, 0px))
            calc(16px + env(safe-area-inset-right, 0px))
            calc(var(--furby-inset-bottom, 72px) + env(safe-area-inset-bottom, 0px))
            calc(16px + env(safe-area-inset-left, 0px));
        }
        button {
          min-block-size: clamp(64px, 12cqi, 144px);
          border: 2px solid transparent;
          border-radius: 24px;
          background: var(--furby-button-background, #e9dbff);
          color: var(--furby-button-color, #241234);
          font: 700 clamp(1rem, 3cqi, 2rem) system-ui;
          overflow-wrap: anywhere;
          cursor: pointer;
        }
        button[aria-disabled="true"] { opacity: .65; cursor: wait; }
        button:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
        .status { min-block-size: 1.5em; margin-bottom: 0; }
        @container (min-width: 560px) { .actions { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
      </style>
      <ha-card>
        <section class="panel" aria-labelledby="title">
          <h2 id="title">Furby Boom</h2>
          <p class="hint"></p>
          <div class="actions"></div>
          <p class="status" role="status"></p>
        </section>
      </ha-card>`,this.heading=b(e.querySelector("h2")),this.hint=b(e.querySelector(".hint")),this.status=b(e.querySelector(".status"));let t=b(e.querySelector(".actions"));this.buttons=B.map(([n])=>{let o=document.createElement("button");return o.type="button",o.addEventListener("click",()=>{this.play(n)}),t.append(o),o}),this.updateLabels()}static getStubConfig(){return{title:"Furby Boom"}}setConfig(e){if(!e||typeof e!="object"||Array.isArray(e))throw new Error("Furby Boom card requires a configuration object.");let t="title"in e?e.title:"Furby Boom";if(typeof t!="string"||!t.trim())throw new Error("Furby Boom card title must be a non-empty string.");let n="fullscreen"in e?e.fullscreen:!1;if(typeof n!="boolean")throw new Error("Furby Boom card fullscreen must be true or false.");this.heading.textContent=t,this.toggleAttribute("fullscreen",n)}set hass(e){let t=e.locale?.language??e.language??"",n=/^de(?:-|$)/i.test(t)?"de":"en";n!==this.language&&(this.language=n,this.updateLabels())}getCardSize(){return 5}updateLabels(){this.hint.textContent=R[this.language].hint,this.buttons.forEach((e,t)=>{e.textContent=B[t][this.language==="de"?2:1]})}async play(e){if(A)return;A=!0;let t=R[this.language];for(let n of this.buttons)n.setAttribute("aria-disabled","true");this.status.textContent=t.playing;try{q.unlock(),await q.send(e),this.status.textContent=t.played}catch(n){console.error("Furby Boom playback failed",n),this.status.textContent=t.failed}finally{for(let n of this.buttons)n.removeAttribute("aria-disabled");A=!1}}},k=window;customElements.get(g)||customElements.define(g,L);k.customCards??=[];k.customCards.some(r=>r.type===g)||k.customCards.push({type:g,name:"Furby Boom",description:"Play ComAir commands from the dashboard device's speaker."});
