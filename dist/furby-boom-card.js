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
var J={0:16386,1:16943,X:17500,3:18057,2:18614};function m(i){let e=J[i];if(e===void 0)throw new Error(`Unknown ComAir symbol '${i}'`);return e}var d=44100,M=d/2,q=.016,_=.004,L=.005,g=.005,D=.5-g*2,p=220,C=d*g;var A=["0000","0110","0210","0300","1023","1133","1233","1323","0120","0201","0330","1021","1103","1222","1313","2021","0220","0330","1000","1110","1203","1313","2000","2110","0300","1011","1120","1201","1323","2011","2120","2201","1033","1123","1223","1333","2033","2123","2223","2333","1113","1232","1303","2031","2113","2232","2303","3012","1213","1303","2010","2100","2213","2303","3033","3123","1333","2001","2130","2211","2333","3022","3113","3232"];function Y(i){return i.toString(2).padStart(6,"0")}function ee(i){let e="";for(let t=0;t<i.length;t+=2)e+=parseInt(i.slice(t,t+2),2).toString();return e}function te(i){let e=0;for(let t of i)e=e<<2|Number(t);return e}var ne="1032";function G(i){if(!Number.isInteger(i)||i<0||i>1023)throw new RangeError("Command number must be in [0..1023] range");let e=i>>5,t=(i&31)+32,n=r=>ee("11"+Y(r))+A[r]+ne;return[n(e),n(t)]}function O(i){let e=i.replace(/[^0-3]/g,"").replace(/1032$/,""),t=/^([0-3]{4})([0-3]{4})$/.exec(e);if(!t)return-1;let n=te(t[1]);if((n&192)!==192)return-1;let r=n&63;return A[r]!==t[2]?-1:r}function I(i,e){return(i&31)<<5|e&31}var ie=2*Math.PI,F=class{buffer;count=0;constructor(e=7e4){this.buffer=new Float32Array(e)}push(e){if(this.count>=this.buffer.length){let t=new Float32Array(this.buffer.length*2);t.set(this.buffer),this.buffer=t}this.buffer[this.count++]=e}toFloat32Array(){return this.buffer.slice(0,this.count)}};function P(i,e){let t=Math.round(e*d);for(let n=0;n<t;n++)i.push(0)}function v(i,e,t,n,r,o){let s=(e+t)/2,c=Math.round(n*d);for(let l=0;l<c;l++){let T=l/d,j=l/(c-1)*(s-e)+e,Q=ie*T*j,h=1;r>0&&l<r&&(h=l/(r+1)*h),o>0&&c-1-l<o&&(h=(c-1-l)/(o+1)*h),i.push(Math.sin(Q)*h)}}function re(i,e){let t=e.split(""),n=t.length-1;v(i,M,m(t[0]),g,C,p);for(let r=0;r<=n;r++){let o=m(t[r]);v(i,o,o,q,p,p),r<n&&v(i,o,m(t[r+1]),_,p,p)}v(i,m(t[n]),M,g,p,C)}function K(i,e){let t=["",...e.split(""),""].join("X");re(i,t)}function W(i){let[e,t]=G(i),n=new F;return P(n,L),K(n,e),P(n,D),K(n,t),P(n,L),n.toFloat32Array()}var oe=4e3,se=8e3;function V(i,e,t){return new Promise((n,r)=>{let o=setTimeout(()=>r(new Error(t)),e);i.then(s=>{clearTimeout(o),n(s)},s=>{clearTimeout(o),r(s)})})}var w=class{ctx=null;pendingResume=null;queue=Promise.resolve();playbackHandlers=[];onPlaybackChange(e){this.playbackHandlers.push(e)}setPlaying(e){this.playbackHandlers.forEach(t=>t(e))}getContext(){if(!this.ctx){let e=window.AudioContext??window.webkitAudioContext;try{this.ctx=new e({sampleRate:d})}catch{this.ctx=new e}}return this.ctx}unlock(){let e=this.getContext();e.state!=="running"&&!this.pendingResume&&(this.pendingResume=e.resume(),this.pendingResume.catch(()=>{}))}async send(e){let t=this.queue.then(()=>this.playNow(e));return this.queue=t.catch(()=>{}),t}async playNow(e){let t=this.getContext();try{let n=this.pendingResume;this.pendingResume=null,(n||t.state!=="running")&&await V(n??t.resume(),oe,"Audio didn't resume in time - try tapping again");let r=W(e),o=t.createBuffer(1,r.length,d);o.copyToChannel(r,0);let s=t.createBufferSource();s.buffer=o,s.connect(t.destination),this.setPlaying(!0);try{await V(new Promise(c=>{s.onended=()=>c(),s.start()}),se,"Playback got stuck - try tapping again")}finally{try{s.stop()}catch{}s.disconnect(),this.setPlaying(!1)}}catch(n){throw this.ctx=null,t.close().catch(()=>{}),n}}};var U="goertzel-processor",$=`
const FREQUENCIES = { X: 17500, '0': 16386, '1': 16943, '3': 18057, '2': 18614 }
// 512 samples (~11.6ms at 44.1kHz / ~10.7ms at 48kHz) fits snugly inside the
// 16-20ms symbol duration without straddling symbol boundaries, while preserving
// ~86Hz frequency resolution (far finer than the 557Hz ComAir tone spacing).
const WINDOW_SIZE = 512

function computeCoeffs(sr) {
  const coeffs = {}
  for (const symbol in FREQUENCIES) {
    const freq = FREQUENCIES[symbol]
    const k = Math.round((WINDOW_SIZE * freq) / sr)
    const omega = (2 * Math.PI * k) / WINDOW_SIZE
    const cosine = Math.cos(omega)
    coeffs[symbol] = {
      coeff: 2 * cosine,
      cosine,
      sinOmega: Math.sin(omega),
    }
  }
  return coeffs
}

function goertzelMagnitude(samples, config) {
  const n = samples.length
  const { coeff, cosine, sinOmega } = config
  let q0 = 0
  let q1 = 0
  let q2 = 0
  for (let i = 0; i < n; i++) {
    q0 = coeff * q1 - q2 + samples[i]
    q2 = q1
    q1 = q0
  }
  const real = q1 - q2 * cosine
  const imag = q2 * sinOmega
  return Math.sqrt(real * real + imag * imag) / n
}

class GoertzelProcessor extends AudioWorkletProcessor {
  constructor() {
    super()
    this.buffer = new Float32Array(WINDOW_SIZE)
    this.index = 0
    this.lastSampleRate = sampleRate
    this.coeffs = computeCoeffs(sampleRate)
  }

  process(inputs) {
    const channel = inputs[0] && inputs[0][0]
    if (!channel) return true

    if (sampleRate !== this.lastSampleRate) {
      this.lastSampleRate = sampleRate
      this.coeffs = computeCoeffs(sampleRate)
    }

    for (let i = 0; i < channel.length; i++) {
      this.buffer[this.index++] = channel[i]
      if (this.index >= WINDOW_SIZE) {
        this.analyzeWindow()
        this.index = 0
      }
    }
    return true
  }

  analyzeWindow() {
    let best = null
    let bestMag = 0
    const magnitudes = {}
    for (const symbol in this.coeffs) {
      const mag = goertzelMagnitude(this.buffer, this.coeffs[symbol])
      magnitudes[symbol] = mag
      if (mag > bestMag) {
        bestMag = mag
        best = symbol
      }
    }
    this.port.postMessage({ symbol: best, magnitude: bestMag, magnitudes })
  }
}

registerProcessor('goertzel-processor', GoertzelProcessor)
`;var ae=2e3,le=150,x=class{ctx=null;stream=null;source=null;node=null;collapsed=[];lastSymbol=null;lastHigh=null;generation=0;magnitudeThreshold;muted=!1;ignoreUntil=0;commandHandlers=[];constructor(e=.01){this.magnitudeThreshold=e}onCommand(e){this.commandHandlers.push(e)}setMuted(e){e!==this.muted&&(this.muted=e,e?(this.collapsed=[],this.lastSymbol=null,this.lastHigh=null):this.ignoreUntil=Date.now()+le)}async start(){if(typeof navigator.mediaDevices?.getUserMedia!="function")throw new DOMException("This browser has no microphone API","NotSupportedError");let e=++this.generation,t=()=>{if(e!==this.generation)throw new DOMException("Listening was stopped","AbortError")},n=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1,channelCount:1}});e!==this.generation&&(n.getTracks().forEach(r=>{r.stop()}),t()),this.stream=n;try{let r=window.AudioContext??window.webkitAudioContext;try{this.ctx=new r({sampleRate:d})}catch{this.ctx=new r}let o=this.ctx;if(o.state!=="running"&&o.resume().catch(()=>{}),!o.audioWorklet)throw new DOMException("This browser has no AudioWorklet support","NotSupportedError");let s=URL.createObjectURL(new Blob([$],{type:"text/javascript"}));try{await o.audioWorklet.addModule(s)}finally{URL.revokeObjectURL(s)}t(),this.source=o.createMediaStreamSource(n),this.node=new AudioWorkletNode(o,U),this.node.port.onmessage=c=>{this.handleSymbol(c.data)},this.source.connect(this.node)}catch(r){throw e===this.generation&&this.stop(),r}}stop(){this.generation++,this.node?.port.close(),this.node?.disconnect(),this.node=null,this.source?.disconnect(),this.source=null,this.stream?.getTracks().forEach(e=>{e.stop()}),this.stream=null,this.ctx?.close().catch(()=>{}),this.ctx=null,this.collapsed=[],this.lastSymbol=null,this.lastHigh=null}handleSymbol(e){if(this.muted||Date.now()<this.ignoreUntil)return;let t=e.magnitude>=this.magnitudeThreshold?e.symbol:null;t!==this.lastSymbol&&(this.lastSymbol=t,t!==null&&(this.collapsed.push(t),this.collapsed.length>64&&(this.collapsed=this.collapsed.slice(-64)),this.tryDecode()))}tryDecode(){let e=this.collapsed;for(let t=0;t<e.length;t++){if(e[t]!=="X")continue;let n=[],r=t+1;for(;r+1<e.length&&e[r]!=="X"&&e[r+1]==="X"&&(n.push(e[r]),r+=2,n.length!==12););if(n.length===12){let o=O(n.join(""));if(o>=0){this.collapsed=e.slice(r),this.emitPacket(o);return}}}}emitPacket(e){let t=Date.now();if(e<32){this.lastHigh={value:e,at:t};return}if(this.lastHigh&&t-this.lastHigh.at<ae){let n=I(this.lastHigh.value,e);this.commandHandlers.forEach(r=>{r({command:n,at:t})})}this.lastHigh=null}};var S="furby-boom-card",f=[{id:"tricks",icon:"\u{1F92A}",en:"Silly Tricks",de:"Quatsch-Tricks",commands:[{id:865,icon:"\u{1F4A8}",en:["Furby Fart","Toot toot!"],de:["Furby-Pups","Pup pup!"]},{id:864,icon:"\u{1FAE7}",en:["Giant Burp","Excuse me!"],de:["Riesenr\xFClpser","Verzeihung!"]},{id:863,icon:"\u{1F602}",en:["Giggle & Laugh","Hahaha!"],de:["Kichern & Lachen","Hahaha!"]},{id:866,icon:"\u{1F431}",en:["Happy Purr","So cuddly!"],de:["Zufriedenes Schnurren","So kuschelig!"]},{id:867,icon:"\u{1F927}",en:["Big Sneeze","Achoo!"],de:["Gro\xDFes Niesen","Hatschi!"]},{id:868,icon:"\u{1F3A4}",en:["Sing a Song","La la la!"],de:["Lied singen","La la la!"]},{id:869,icon:"\u{1F5E3}\uFE0F",en:["Tell a Secret","Chatterbox!"],de:["Geheimnis erz\xE4hlen","Plaudertasche!"]},{id:862,icon:"\u{1F634}",en:["Nap Time","Go to sleep"],de:["Schlafenszeit","Ab ins Bett"]}]},{id:"food",icon:"\u{1F355}",en:"Feed Furby",de:"Furby f\xFCttern",commands:[{id:350,icon:"\u{1F355}",en:["Pizza Party","Yummy meal!"],de:["Pizza-Party","Leckeres Essen!"]},{id:352,icon:"\u{1F36A}",en:["Cookie Snack","Crunch crunch!"],de:["Keks-Snack","Knusper knusper!"]},{id:353,icon:"\u{1F34C}",en:["Sweet Banana","Soft & tasty"],de:["S\xFC\xDFe Banane","Weich & lecker"]},{id:354,icon:"\u{1F35D}",en:["Spaghetti","Slurp it up!"],de:["Spaghetti","Schl\xFCrf sie auf!"]},{id:355,icon:"\u{1F9C3}",en:["Fruit Juice","Gulp gulp gulp!"],de:["Fruchtsaft","Gluck gluck gluck!"]},{id:356,icon:"\u{1F9B4}",en:["Funny Bone","Blehh! Not tasty"],de:["Lustiger Knochen","B\xE4h! Nicht lecker"]},{id:358,icon:"\u{1F336}\uFE0F",en:["Spicy Pepper","Hot hot hot!"],de:["Scharfe Schote","Hei\xDF hei\xDF hei\xDF!"]},{id:359,icon:"\u{1F966}",en:["Big Veggie","Eat your greens!"],de:["Gro\xDFes Gem\xFCse","Iss dein Gem\xFCse!"]},{id:372,icon:"\u{1FAD8}",en:["Magic Beans","Ooh la la!"],de:["Zauberbohnen","Oh l\xE0 l\xE0!"]},{id:417,icon:"\u{1F9FB}",en:["Toilet Paper","Hey! That's not food!"],de:["Klopapier","He! Das ist kein Essen!"]}]},{id:"music",icon:"\u{1F3B6}",en:"Dance Party",de:"Tanzparty",commands:[{id:721,icon:"\u{1F3B5}",en:["Party Jam A","Furby dance beat!"],de:["Party-Jam A","Furby-Tanzbeat!"]},{id:722,icon:"\u{1F3B7}",en:["Boogie Beat B","Groovy tunes!"],de:["Boogie-Beat B","Coole Musik!"]},{id:723,icon:"\u{1F3B8}",en:["Rock Anthem C","Guitar vibes!"],de:["Rock-Hymne C","Gitarrensound!"]},{id:724,icon:"\u{1FAA9}",en:["Disco Fever D","Spin and dance!"],de:["Disco-Fieber D","Dreh dich und tanz!"]},{id:889,icon:"\u{1F31F}",en:["Ahh-Tahoo!","Special victory cheer!"],de:["Ahh-Tahoo!","Besonderer Siegesjubel!"]},{id:718,icon:"\u{1F971}",en:["Sleepy Yawn","Yaaawn..."],de:["M\xFCdes G\xE4hnen","G\xE4\xE4hn..."]}]},{id:"mood",icon:"\u{1F52E}",en:"Furby Mood",de:"Furby-Laune",commands:[]}],ce=813,ue=2e4,de=2200,H={900:{icon:"\u{1F423}",en:["Playful Furby","Happy, curious, and loves playing songs and games!"],de:["Verspielter Furby","Fr\xF6hlich, neugierig und liebt Lieder und Spiele!"]},901:{icon:"\u{1F451}",en:["Princess Furby","Loves sweet treats, royal pampering, and good manners!"],de:["Prinzessin Furby","Liebt S\xFC\xDFes, k\xF6nigliche Verw\xF6hnung und gute Manieren!"]},902:{icon:"\u2728",en:["Superstar Diva","Loves the spotlight, loud singing, and big applause!"],de:["Superstar-Diva","Liebt das Rampenlicht, lautes Singen und gro\xDFen Applaus!"]},903:{icon:"\u2694\uFE0F",en:["Brave Warrior","Karate chops and roars! Always ready for high adventure!"],de:["Mutiger Krieger","Karate und Gebr\xFCll! Immer bereit f\xFCr gro\xDFe Abenteuer!"]},904:{icon:"\u{1F0CF}",en:["Silly Joker","Loves laughs, funny noises, giggles, and silly pranks!"],de:["Spa\xDFvogel","Liebt Lachen, lustige Ger\xE4usche, Kichern und Streiche!"]},905:{icon:"\u{1F485}",en:["Gossip Queen","Chatterbox! Always has the latest news and secrets!"],de:["Tratschk\xF6nigin","Plaudertasche! Kennt immer die neuesten Nachrichten und Geheimnisse!"]},906:{icon:"\u{1F9F8}",en:["Snuggleby","Extra cuddly and loves warm, cozy hugs!"],de:["Snuggleby","Extra kuschelig und liebt warme, gem\xFCtliche Umarmungen!"]},907:{icon:"\u{1F63C}",en:["Sassby","A little bit sassy with a big personality!"],de:["Sassby","Ein bisschen frech, mit gro\xDFer Pers\xF6nlichkeit!"]},908:{icon:"\u{1F60F}",en:["Scoffby","Cheeky and full of playful teasing!"],de:["Scoffby","Vorlaut und voller verspielter Neckereien!"]},909:{icon:"\u{1F606}",en:["Chuckleby","Can't stop giggling at everything!"],de:["Chuckleby","Kann \xFCber alles kichern und h\xF6rt nicht mehr auf!"]},910:{icon:"\u{1F4A8}",en:["Gassby","Toots and tummy rumbles are just part of the fun!"],de:["Gassby","Pupse und Bauchgrummeln geh\xF6ren einfach zum Spa\xDF!"]},911:{icon:"\u23F0",en:["Lateby","Always sleepy and running a little behind schedule!"],de:["Lateby","Immer m\xFCde und ein bisschen zu sp\xE4t dran!"]}},B={en:{tabs:"Furby commands",surprise:"Surprise Me!",hint:"Wake Furby and place it near this device. Start at a low speaker volume.",playing:i=>`Playing \u201C${i}\u201D\u2026`,played:"Tone played. Check Furby for a reaction.",failed:"Could not play the command. Check audio output and try again.",question:"How is Furby feeling?",ask:"Ask Furby's Mood",empty:"Furby hasn't told us its personality yet! Hold Furby close and tap the crystal.",note:"Experimental: after the question, the microphone listens for up to 20 seconds for Furby's answer. Nothing is recorded or saved.",microphone:"Starting the microphone\u2026",listening:"Listening\u2026 hold Furby close to this device.",heard:i=>`Furby answered: ${i}!`,noAnswer:"No answer heard. Hold Furby closer and try again.",stopped:"Listening stopped.",denied:"Microphone access was denied. Allow it in the app or browser settings and try again.",noMicrophone:"No microphone was found on this device.",micBusy:"The microphone is busy or unavailable.",unsupported:"This browser cannot listen for Furby (it needs HTTPS or the Companion app)."},de:{tabs:"Furby-Befehle",surprise:"\xDCberrasch mich!",hint:"Wecke Furby und stelle ihn neben dieses Ger\xE4t. Beginne mit niedriger Lautst\xE4rke.",playing:i=>`\u201E${i}\u201C wird abgespielt\u2026`,played:"Ton abgespielt. Achte auf Furbys Reaktion.",failed:"Ton konnte nicht abgespielt werden. Pr\xFCfe die Audioausgabe und versuche es erneut.",question:"Wie f\xFChlt sich Furby?",ask:"Furbys Laune fragen",empty:"Furby hat uns seine Pers\xF6nlichkeit noch nicht verraten! Halte Furby nah ans Ger\xE4t und tippe auf die Kristallkugel.",note:"Experimentell: Nach der Frage h\xF6rt das Mikrofon bis zu 20 Sekunden auf Furbys Antwort. Nichts wird aufgenommen oder gespeichert.",microphone:"Mikrofon wird gestartet\u2026",listening:"H\xF6re zu\u2026 halte Furby nah an dieses Ger\xE4t.",heard:i=>`Furby hat geantwortet: ${i}!`,noAnswer:"Keine Antwort geh\xF6rt. Halte Furby n\xE4her und versuche es erneut.",stopped:"Zuh\xF6ren beendet.",denied:"Der Mikrofonzugriff wurde verweigert. Erlaube ihn in den App- oder Browsereinstellungen und versuche es erneut.",noMicrophone:"Auf diesem Ger\xE4t wurde kein Mikrofon gefunden.",micBusy:"Das Mikrofon ist belegt oder nicht verf\xFCgbar.",unsupported:"Dieser Browser kann nicht auf Furby h\xF6ren (HTTPS oder die Companion-App n\xF6tig)."}},pe={en:{title:["Title","Card heading. Leave empty for \u201CFurby Boom\u201D."],fullscreen:["Fullscreen","Fill the screen height without a frame, leaving room for a Back button and a navigation dock."]},de:{title:["Titel","Karten\xFCberschrift. Leer lassen f\xFCr \u201EFurby Boom\u201C."],fullscreen:["Vollbild","F\xFCllt die Bildschirmh\xF6he ohne Rahmen und l\xE4sst Platz f\xFCr eine Zur\xFCck-Taste und eine Navigationsleiste."]}};function X(i){return pe[/^de(?:-|$)/i.test(document.documentElement.lang)?"de":"en"][i]}function Z(i){if(!i||typeof i!="object"||Array.isArray(i))throw new Error("Furby Boom card requires a configuration object.");let{title:e="Furby Boom",fullscreen:t=!1}=i;if(typeof e!="string"||!e.trim())throw new Error("Furby Boom card title must be a non-empty string.");if(typeof t!="boolean")throw new Error("Furby Boom card fullscreen must be true or false.");return{title:e,fullscreen:t}}var y=new w,E;y.onPlaybackChange(i=>{E?.setMuted(i)});var k=!1,R;function u(i){if(i===null)throw new Error("Furby Boom card template is incomplete.");return i}function a(i,e="",t=""){let n=document.createElement(i);return e&&(n.className=e),t&&(n.textContent=t),n}function b(i){let e=a("span","icon",i);return e.setAttribute("aria-hidden","true"),e}function he(i){switch(i instanceof DOMException?i.name:""){case"AbortError":return;case"NotAllowedError":case"PermissionDeniedError":case"SecurityError":return"denied";case"NotFoundError":case"DevicesNotFoundError":return"noMicrophone";case"NotReadableError":return"micBusy";case"NotSupportedError":return"unsupported";default:return"failed"}}var z=class extends HTMLElement{panelSection;fullscreenConfig=!1;previewMode=!1;heading;status;tablist;tabButtons=[];tabLabels=[];panels=[];controls=[];surpriseButton;surpriseLabel;question;askButton;askLabel;resultIcon;resultTitle;resultText;note;language="en";selected=0;statusKey="hint";statusName;highlightTimer;cancelMood;viewObserver;onViewResize=()=>{this.applyViewBounds()};onVisibilityChange=()=>{document.visibilityState==="hidden"&&this.cancelMood?.()};constructor(){super();let e=this.attachShadow({mode:"open"});e.innerHTML=`
      <style>
        :host { display: block; min-width: 0; height: 100%; }
        ha-card {
          display: block;
          box-sizing: border-box;
          container-type: inline-size;
          height: 100%;
          color: var(--primary-text-color, #222);
        }
        /* Each container-relative size follows a viewport-based fallback for browsers without container
           queries (iOS 15 Safari, NFR-CARD-005); they drop the container-relative declaration and keep the fallback. */
        .panel {
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          height: 100%;
          padding: clamp(12px, 3vw, 40px);
          padding: clamp(12px, 3cqi, 40px);
          gap: clamp(8px, 1.5vw, 20px);
          gap: clamp(8px, 1.5cqi, 20px);
        }
        /* The header and tabs keep their height; only the command panels shrink and scroll. */
        header { flex: none; display: flex; align-items: center; gap: 12px; min-block-size: 44px; }
        h2 { flex: 1 1 auto; min-inline-size: 0; margin: 0; font-size: clamp(1.5rem, 5vw, 3rem); font-size: clamp(1.5rem, 5cqi, 3rem); line-height: 1.1; overflow-wrap: break-word; }
        /* Fullscreen pins the card to the dashboard view, like the fixed mobile Back button and
           dock: the title shares the Back button's row and the status stays above the dock. */
        :host([fullscreen]) {
          position: fixed;
          inset: 0;
          z-index: 1;
          left: var(--furby-view-left, 0px);
          right: var(--furby-view-right, 0px);
          height: auto;
        }
        :host([fullscreen]) ha-card { border: 0; border-radius: 0; }
        :host([fullscreen]) .panel {
          padding:
            calc(var(--furby-inset-top, 8px) + env(safe-area-inset-top, 0px))
            calc(16px + max(0px, env(safe-area-inset-right, 0px) - var(--furby-view-right, 0px)))
            calc(var(--furby-inset-bottom, 72px) + env(safe-area-inset-bottom, 0px))
            calc(16px + max(0px, env(safe-area-inset-left, 0px) - var(--furby-view-left, 0px)));
        }
        /* NFR-CARD-003: the end inset keeps Surprise Me out of the top-end corner, where the iOS
           Companion app can draw its kiosk-settings button. */
        :host([fullscreen]) header {
          padding-inline-start: var(--furby-inset-start, 44px);
          padding-inline-end: var(--furby-inset-end, 44px);
        }
        button {
          box-sizing: border-box;
          min-block-size: 64px;
          min-inline-size: 0;
          padding: 6px;
          border: 2px solid var(--furby-button-background, #e9dbff);
          border-radius: 20px;
          background: var(--furby-button-background, #e9dbff);
          color: var(--furby-button-color, #241234);
          font: 700 clamp(.8rem, 2.4vw, 1.6rem) / 1.15 system-ui;
          font: 700 clamp(.8rem, 2.4cqi, 1.6rem) / 1.15 system-ui;
          text-align: center;
          /* Hyphenate whole words (the panel carries the card language) instead of splitting them anywhere. */
          overflow-wrap: break-word;
          -webkit-hyphens: auto;
          hyphens: auto;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
        }
        button[aria-disabled="true"] { opacity: .65; cursor: wait; }
        button:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
        .icon { line-height: 1; }
        /* FR-CARD-008: Surprise Me sits at the top, beside the title. */
        .surprise { flex: 0 1 auto; flex-direction: row; gap: 8px; padding-inline: 16px; }
        .surprise .icon { font-size: clamp(1.5rem, 5vw, 2.5rem); font-size: clamp(1.5rem, 5cqi, 2.5rem); }
        /* FR-CARD-007: the row below selects the command category. */
        .bar { flex: none; display: flex; }
        [role="tablist"] {
          flex: 1 1 0;
          min-inline-size: 0;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: clamp(8px, 1.5vw, 20px);
          gap: clamp(8px, 1.5cqi, 20px);
        }
        [role="tab"] { background: transparent; color: inherit; }
        [role="tab"][aria-selected="true"] { background: var(--furby-button-background, #e9dbff); color: var(--furby-button-color, #241234); }
        .bar .icon { font-size: clamp(1.5rem, 6vw, 3rem); font-size: clamp(1.5rem, 6cqi, 3rem); }
        .panels { flex: 1 1 auto; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; }
        [role="tabpanel"] { box-sizing: border-box; min-block-size: 100%; }
        [role="tabpanel"][hidden] { display: none; }
        /* Buttons stretch to fill a fixed-height host (wall-display grid cell or fullscreen phone). */
        .grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          grid-auto-rows: minmax(min-content, 1fr);
          gap: clamp(8px, 1.5vw, 20px);
          gap: clamp(8px, 1.5cqi, 20px);
        }
        /* Large icons for children (FR-CARD-006), capped by the viewport height (NFR-CARD-003). */
        .command .icon { font-size: min(clamp(2.25rem, 12vw, 5.5rem), 10vh); font-size: min(clamp(2.25rem, 12cqi, 5.5rem), 10vh); }
        .sub { display: none; font-weight: 500; font-size: .8em; opacity: .85; }
        .picked { outline: 4px solid currentColor; outline-offset: 2px; animation: furby-pop .55s ease-in-out 3; }
        @keyframes furby-pop { 50% { transform: scale(1.06); } }
        @media (prefers-reduced-motion: reduce) { .picked { animation: none; } }
        .mood {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          justify-items: center;
          align-content: center;
          gap: clamp(8px, 1.5vw, 20px);
          gap: clamp(8px, 1.5cqi, 20px);
          text-align: center;
        }
        .mood h3 { margin: 0; font-size: clamp(1.1rem, 4vw, 2rem); font-size: clamp(1.1rem, 4cqi, 2rem); }
        .ask { inline-size: min(100%, 360px); padding: 8px 24px; }
        .ask .icon { font-size: min(clamp(2.5rem, 12vw, 5rem), 12vh); font-size: min(clamp(2.5rem, 12cqi, 5rem), 12vh); }
        .result { display: flex; flex-direction: column; align-items: center; gap: 4px; }
        .result .icon { font-size: min(clamp(3rem, 16vw, 7rem), 16vh); font-size: min(clamp(3rem, 16cqi, 7rem), 16vh); }
        .result strong { font-size: clamp(1.1rem, 4vw, 2rem); font-size: clamp(1.1rem, 4cqi, 2rem); }
        .result p, .note { margin: 0; }
        .note { font-size: .85em; opacity: .8; }
        .status { min-block-size: 1.5em; margin: 0; }
        @container (min-width: 560px) {
          .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
          .sub { display: block; }
          .mood { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .mood h3, .mood .note { grid-column: 1 / -1; }
        }
        @container (min-width: 900px) { .grid { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
        @supports not (container-type: inline-size) {
          @media (min-width: 560px) {
            .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
            .sub { display: block; }
            .mood { grid-template-columns: repeat(2, minmax(0, 1fr)); }
            .mood h3, .mood .note { grid-column: 1 / -1; }
          }
          @media (min-width: 900px) { .grid { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
        }
        /* Low landscape phones: icons beside labels in the top row and five command columns keep
           everything above the dock (NFR-CARD-003). */
        @media (orientation: landscape) and (max-height: 500px) {
          .bar button { flex-direction: row; }
          .grid { grid-template-columns: repeat(5, minmax(0, 1fr)); }
          .sub { display: none; }
        }
      </style>
      <ha-card>
        <section class="panel" aria-labelledby="title">
          <header><h2 id="title">Furby Boom</h2></header>
          <div class="bar"><div role="tablist"></div></div>
          <div class="panels"></div>
          <p class="status" role="status"></p>
        </section>
      </ha-card>`,this.panelSection=u(e.querySelector(".panel")),this.heading=u(e.querySelector("h2")),this.status=u(e.querySelector(".status")),this.tablist=u(e.querySelector('[role="tablist"]'));let t=u(e.querySelector("header")),n=u(e.querySelector(".panels"));f.forEach((r,o)=>{let s=a("button");s.type="button",s.id=`tab-${r.id}`,s.setAttribute("role","tab"),s.setAttribute("aria-controls",`panel-${r.id}`);let c=a("span","label");s.append(b(r.icon),c),s.addEventListener("click",()=>{this.select(o)}),s.addEventListener("keydown",T=>{this.onTabKey(T,o)}),this.tablist.append(s),this.tabButtons.push(s),this.tabLabels.push(c);let l=a("div");l.id=`panel-${r.id}`,l.setAttribute("role","tabpanel"),l.setAttribute("aria-labelledby",s.id),l.append(r.id==="mood"?this.moodView():this.commandGrid(r)),n.append(l),this.panels.push(l)}),this.surpriseButton=a("button","surprise"),this.surpriseButton.type="button",this.surpriseLabel=a("span","label"),this.surpriseButton.append(b("\u{1F3B2}"),this.surpriseLabel),this.surpriseButton.addEventListener("click",()=>{this.surprise()}),t.append(this.surpriseButton),this.question=u(e.querySelector(".mood h3")),this.askButton=u(e.querySelector(".ask")),this.askLabel=u(this.askButton.querySelector(".label")),this.resultIcon=u(e.querySelector(".result .icon")),this.resultTitle=u(e.querySelector(".result strong")),this.resultText=u(e.querySelector(".result p")),this.note=u(e.querySelector(".note")),this.select(0,!1),this.updateLabels()}commandGrid(e){let t=a("div","grid");for(let n of e.commands){let r=a("button","command");r.type="button",r.dataset.command=String(n.id);let o=a("span","label"),s=a("span","sub");r.append(b(n.icon),o,s),r.addEventListener("click",()=>{this.play(n)}),t.append(r),this.controls.push({command:n,button:r,label:o,sub:s})}return t}moodView(){let e=a("div","mood"),t=a("button","ask");t.type="button",t.append(b("\u{1F52E}"),a("span","label")),t.addEventListener("click",()=>{this.askMood()});let n=a("div","result");return n.append(b("\u{1F4AD}"),a("strong"),a("p")),e.append(a("h3"),t,n,a("p","note")),e}static getStubConfig(){return{title:"Furby Boom"}}static getConfigForm(){return{schema:[{name:"title",selector:{text:{}}},{name:"fullscreen",selector:{boolean:{}}}],computeLabel:e=>X(e.name)?.[0],computeHelper:e=>X(e.name)?.[1],assertConfig:e=>{Z(e)}}}setConfig(e){let{title:t,fullscreen:n}=Z(e);this.heading.textContent=t,this.fullscreenConfig=n,this.applyFullscreen()}set preview(e){this.previewMode=e,this.applyFullscreen()}set editMode(e){this.preview=e}applyFullscreen(){this.toggleAttribute("fullscreen",this.fullscreenConfig&&!this.previewMode),this.trackViewBounds()}connectedCallback(){this.trackViewBounds(),document.addEventListener("visibilitychange",this.onVisibilityChange)}disconnectedCallback(){this.untrackViewBounds(),document.removeEventListener("visibilitychange",this.onVisibilityChange),this.cancelMood?.()}set hass(e){let t=e.locale?.language??e.language??"",n=/^de(?:-|$)/i.test(t)?"de":"en";n!==this.language&&(this.language=n,this.updateLabels())}getCardSize(){return 8}updateLabels(){let e=B[this.language];this.panelSection.lang=this.language,this.tablist.setAttribute("aria-label",e.tabs),f.forEach((t,n)=>{this.tabLabels[n].textContent=t[this.language]});for(let{command:t,label:n,sub:r}of this.controls)[n.textContent,r.textContent]=t[this.language];this.surpriseLabel.textContent=e.surprise,this.question.textContent=e.question,this.askLabel.textContent=e.ask,this.note.textContent=e.note,this.renderPersonality(),this.renderStatus()}renderPersonality(){let e=R===void 0?void 0:H[R];this.resultIcon.textContent=e?.icon??"\u{1F4AD}",this.resultTitle.textContent=e?.[this.language][0]??"",this.resultTitle.hidden=!e,this.resultText.textContent=e?.[this.language][1]??B[this.language].empty}say(e,t){this.statusKey=e,this.statusName=t,this.renderStatus()}renderStatus(){let e=B[this.language],t=this.statusKey,n=this.statusName?.[this.language==="de"?1:0];this.status.textContent=t==="playing"||t==="heard"?e[t](n??""):e[t]}select(e,t=!1){this.selected=e,this.tabButtons.forEach((n,r)=>{let o=r===e;n.setAttribute("aria-selected",String(o)),n.tabIndex=o?0:-1,this.panels[r].hidden=!o}),t&&this.tabButtons[e]?.focus()}onTabKey(e,t){let n=f.length,r={ArrowRight:t+1,ArrowLeft:t-1+n,Home:0,End:n-1}[e.key];r!==void 0&&(e.preventDefault(),this.select(r%n,!0))}setBusy(e){k=e;let t=[...this.controls.map(({button:n})=>n),this.surpriseButton,this.askButton];for(let n of t)e?n.setAttribute("aria-disabled","true"):n.removeAttribute("aria-disabled")}surprise(){if(k)return;let e=this.controls,t=e[Math.floor(Math.random()*e.length)];this.select(f.findIndex(n=>n.commands.includes(t.command))),clearTimeout(this.highlightTimer);for(let{button:n}of this.controls)n.classList.remove("picked");t.button.classList.add("picked"),t.button.scrollIntoView({block:"nearest"}),this.highlightTimer=setTimeout(()=>{t.button.classList.remove("picked")},de),this.play(t.command)}async play(e){if(!k){this.setBusy(!0),this.say("playing",[e.en[0],e.de[0]]);try{y.unlock(),await y.send(e.id),this.say("played")}catch(t){console.error("Furby Boom playback failed",t),this.say("failed")}finally{this.setBusy(!1)}}}async askMood(){if(k)return;this.setBusy(!0);let e=new x,t=()=>{},n=new Promise(o=>{t=o}),r;e.onCommand(({command:o})=>{o in H&&t(o)}),this.cancelMood=()=>{e.stop(),t("cancelled")};try{y.unlock(),this.say("microphone"),await e.start(),E=e;let o=f[3];this.say("playing",[o.en,o.de]),await y.send(ce),this.say("listening"),r=setTimeout(()=>{t("timeout")},ue);let s=await n;if(s==="cancelled")this.say("stopped");else if(s==="timeout")this.say("noAnswer");else{R=s,this.renderPersonality();let c=H[s];this.say("heard",[c.en[0],c.de[0]])}}catch(o){let s=he(o);s&&console.error("Furby Boom mood check failed",o),this.say(s??"stopped")}finally{clearTimeout(r),e.stop(),E===e&&(E=void 0),this.cancelMood=void 0,this.setBusy(!1)}}viewContainer(){let e=this.getRootNode();return this.parentElement??(e instanceof ShadowRoot?e.host:void 0)}trackViewBounds(){let e=this.hasAttribute("fullscreen")&&this.isConnected?this.viewContainer():void 0;if(!e){this.untrackViewBounds();return}this.viewObserver||(this.viewObserver=new ResizeObserver(this.onViewResize),this.viewObserver.observe(e),window.addEventListener("resize",this.onViewResize)),this.applyViewBounds()}untrackViewBounds(){this.viewObserver&&(this.viewObserver.disconnect(),this.viewObserver=void 0,window.removeEventListener("resize",this.onViewResize)),this.style.removeProperty("--furby-view-left"),this.style.removeProperty("--furby-view-right")}applyViewBounds(){let e=this.viewContainer()?.getBoundingClientRect();if(!e||e.width<=0){this.style.removeProperty("--furby-view-left"),this.style.removeProperty("--furby-view-right");return}let t=document.documentElement.clientWidth;this.style.setProperty("--furby-view-left",`${String(Math.max(0,Math.round(e.left)))}px`),this.style.setProperty("--furby-view-right",`${String(Math.max(0,Math.round(t-e.right)))}px`)}},N=window;customElements.get(S)||customElements.define(S,z);N.customCards??=[];N.customCards.some(i=>i.type===S)||N.customCards.push({type:S,name:"Furby Boom",description:"Play Furby's Playroom ComAir commands from the dashboard device's speaker and ask Furby's mood.",preview:!0,documentationURL:"https://oleksiyantonov.github.io/ha-furby-boom-card/usage.html"});export{ce as MOOD_COMMAND,ue as MOOD_TIMEOUT_MS,H as personalities,f as tabs};
