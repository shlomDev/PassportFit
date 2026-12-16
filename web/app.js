'use strict'
const $=id=>document.getElementById(id), app=$('app')
let he=navigator.language.startsWith('he'),country=1,doc=0,method=0,stream,timer,session=0,url,photo,live=false
const t=(en,il)=>he?il:en
const US='https://travel.state.gov/en/passports/'
const countries=()=>[
 ['🇮🇱',t('Israel','ישראל'),[t('Biometric passport','דרכון ביומטרי'),t('Biometric ID card','תעודת זהות ביומטרית')],[[t('At a bureau','בלשכת האוכלוסין'),'office','https://www.gov.il/he/pages/biometric_photo_guide']]],
 ['🇺🇸',t('United States','ארה״ב'),[t('Passport book','ספר דרכון'),t('Passport card','כרטיס דרכון')],[[t('Online renewal','חידוש מקוון'),'us',US+'renew-replace/online/upload-digital-photo.html'],[t('Paper application','בקשה מודפסת'),'print',US+'apply/help/photos.html']]],
 ['🇬🇧',t('United Kingdom','בריטניה'),[t('Passport','דרכון')],[[t('Online • own device','באינטרנט • מכשיר אישי'),'uk','https://www.gov.uk/photos-for-passports'],[t('Online • photo code','באינטרנט • קוד תמונה'),'code','https://www.gov.uk/photos-for-passports']]]
]
const route=()=>countries()[country][3][method], mode=()=>route()[1], printMode=()=>mode()==='print', uk=()=>mode()==='uk'
const source=()=>'<a target="_self" rel="noopener noreferrer" href="'+route()[2]+'">'+t('Official requirements','הנחיות רשמיות')+' ↗</a>'
const select=(id,label,items,index)=>'<label>'+label+'<select id="'+id+'">'+items.map((s,i)=>'<option '+(i===index?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'
function stop(){
 session++;clearInterval(timer);stream?.getTracks().forEach(track=>track.stop());stream=null;live=false
 if(url)URL.revokeObjectURL(url)
 url=photo=null
}
function home(){
 stop()
 document.documentElement.lang=he?'he':'en';document.documentElement.dir=he?'rtl':'ltr'
 $('lang').textContent=t('עברית','English')
 $('foot').innerHTML=t('Photos stay on this device. Only downloads you choose are saved.<br>Only the issuing authority can approve your photo.','התמונות נשארות במכשיר. רק הורדות שבחרתם נשמרות.<br>רק הרשות המנפיקה יכולה לאשר את התמונה.')
 const list=countries(),c=list[country],m=mode(),blocked=['office','code'].includes(m)
 let [title,body]=m==='office'?[t('Photo taken in person','צילום בלשכה'),t('For a standard biometric application, staff must photograph you at the bureau. Contact the authority for medical exceptions.','בבקשה ביומטרית רגילה נציג הלשכה יצלם אתכם במקום. לחריגים רפואיים פנו לרשות האוכלוסין.')]:m==='code'?[t('Use a photo booth or shop','יש לפנות לעמדת צילום או לחנות'),t('Ask for a digital passport code. This camera cannot issue one.','בקשו קוד לתמונת דרכון דיגיטלית. המצלמה כאן אינה מנפיקה קוד.')]:[t('Ask someone else to take the photo','בקשו מאדם אחר לצלם אתכם'),t('No selfies. Use the rear camera. ','אין לצלם סלפי. השתמשו במצלמה האחורית. ')+(uk()?t('Stand 50 cm from a plain light wall, camera 1.5 m away. Include upper body. No cropping. Use within a month. JPEG ≥ 600 × 750 px, 50 KB–10 MB.','עמדו חצי מטר מקיר בהיר וחלק ובמרחק מטר וחצי מהמצלמה. כללו פלג גוף עליון. ללא חיתוך. לשימוש תוך חודש. JPEG לפחות 600×750 פיקסלים, 50KB עד 10MB.'):t('Stand several feet from a plain white or off-white wall and the camera. Use within 6 months. ','עמדו במרחק כמה צעדים מקיר לבן או שמנת חלק ומהמצלמה. לשימוש תוך שישה חודשים. ')+(printMode()?t('Two 2 × 2 in copies on a 4 × 6 in sheet.','שני עותקים של 2×2 אינץ׳ על דף 4×6 אינץ׳.'):t('Full JPEG, 54 KB–10 MB. Crop in the government portal.','JPEG מלא, 54KB עד 10MB. החיתוך באתר הממשלתי.')))]
 app.innerHTML='<section><div><small>'+t('01 / 03　 SETUP','01 / 03　 הגדרה')+'</small><h1>'+t('Your passport photo','תמונת הפספורט שלכם')+'</h1><p>'+t('Choose your document to get the right photo rules.','בחרו מסמך כדי לקבל את הנחיות הצילום המתאימות.')+'</p></div>'+$('art').innerHTML+'</section><article><div class=title>'+t('Issuing country','מדינה מנפיקה')+'</div><nav>'+list.map(([flag,name],i)=>'<button aria-pressed="'+(country===i)+'"><b>'+flag+'</b>'+name+'</button>').join('')+'</nav><div class=row>'+select('doc',t('Document','מסמך'),c[2],doc)+select('method',t('Application method','אופן הגשת הבקשה'),c[3].map(x=>x[0]),method)+'</div><aside><b>'+title+'</b><p>'+body+'</p>'+source()+'</aside>'+(blocked?'':'<button class=cta id=start><svg width="22" height="20" stroke="white" fill="none" stroke-width="1.8"><path d="M2 5h5l2-3h5l2 3h4v13H2Z"/><circle cx="11" cy="11" r="4"/></svg>'+t('Open camera','פתיחת מצלמה')+'</button>')+'<output id=error></output></article>'
 app.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>{country=i;method=doc=0;home()})
 $('doc').onchange=e=>{doc=e.target.selectedIndex;home()}
 $('method').onchange=e=>{method=e.target.selectedIndex;home()}
 if(!blocked)$('start').onclick=camera
}
$('lang').onclick=()=>{he=!he;home()}
window.onpagehide=home
document.addEventListener('visibilitychange',()=>{if(document.hidden&&live&&stream)home()})
function page(step,title,content){
 app.innerHTML='<article><small>0'+step+' / 03　'+countries()[country][1]+' · '+route()[0]+'</small><h2>'+title+'</h2>'+content+'<button id=back>'+t('Back to setup','חזרה להגדרות')+'</button></article>'
 $('back').onclick=home;scrollTo(0,0)
}
const pose=()=>t('Eyes open, mouth closed, neutral expression. Remove glasses. No shadows, filters or beauty mode.','עיניים פתוחות, פה סגור והבעה ניטרלית. הסירו משקפיים. ללא צללים, פילטרים או מצב יופי.')
async function camera(){
 stop();live=true;let id=session
 page(2,t('Frame the photo','מיקום מול המצלמה'),'<figure><video muted autoplay playsinline></video><i id=oval></i><em id=eyes></em></figure><output id=hint aria-live=polite>'+t('Waiting for camera…','ממתינים למצלמה…')+'</output><p>'+t('Hold upright at eye level. Align eyes with the line. ','החזיקו אנכית בגובה העיניים. יישרו עיניים עם הקו. ')+(uk()?t('Stay 1.5 m away.','שמרו על מטר וחצי.') :t('Stand several feet away.','עמדו במרחק כמה צעדים.'))+'</p><label><input type=checkbox id=auto> '+t('Auto after 3 steady seconds · verify alignment yourself','צילום אוטומטי לאחר 3 שניות יציבות · בדקו מיקום ידנית')+'</label><button disabled class=cta id=snap>'+t('Take photo','צילום')+'</button><p>'+pose()+'</p>')
 try{
 const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{exact:'environment'},width:{ideal:1920},height:{ideal:1920},resizeMode:'none'}})
 if(session!==id){s.getTracks().forEach(x=>x.stop());return}
 stream=s;const v=app.querySelector('video');v.srcObject=s;await v.play();if(session!==id)return
 const sample=document.createElement('canvas');sample.width=36;sample.height=48
 const ctx=sample.getContext('2d',{willReadFrequently:true})
 let prev,steady=0,detector,busy=false,face='',stamp=0
 try{detector=new FaceDetector({fastMode:true,maxDetectedFaces:3})}catch{}
 $('auto').onchange=()=>steady=0
 $('snap').onclick=()=>{
 if(!v.videoWidth||v.readyState<2)return
 const canvas=document.createElement('canvas');canvas.width=v.videoWidth;canvas.height=v.videoHeight
 canvas.getContext('2d').drawImage(v,0,0);stop();review(canvas)
 }
 s.getVideoTracks()[0].onended=()=>{if(session===id)home()}
 timer=setInterval(()=>{
 const w=v.videoWidth,h=v.videoHeight
 if(!w||v.readyState<2)return
 let scale=uk()?.34:printMode()?.42:.55,cy=uk()?.33:.41
 $('oval').style.cssText='width:'+scale*74+'%;height:'+scale*w/h*100+'%;left:'+(50-scale*37)+'%;top:'+(cy-scale*w/h/2)*100+'%'
 $('eyes').style.top=cy*100+'%'
 ctx.drawImage(v,0,0,36,48)
 let data=ctx.getImageData(0,0,36,48).data,sum=0,sq=0,n=0,motion=0,left=0,right=0
 for(let j=0;j<data.length;j+=4){
 let x=j/4%36,y=Math.floor(j/144),l=(data[j]+data[j+1]*2+data[j+2])/4
 if(x<4||x>=32){if(y<30){sum+=l;sq+=l*l;n++}}
 if(y>=10&&y<30&&x>=10&&x<26){if(x<18)left+=l;else right+=l}
 if(prev)motion+=Math.abs(prev[j+1]-data[j+1])
 }
 prev=data
 if(detector&&!busy){
 busy=true;detector.detect(v).then(fs=>{
 stamp=Date.now();const b=fs[0]?.boundingBox
 face=fs.length!==1?t('Include one face','יש לכלול פנים של אדם אחד'):Math.abs((b.x+b.width/2)/w-.5)>.08||Math.abs((b.y+b.height/2)/h-cy)>.09?t('Center face in oval','מרכזו את הפנים באליפסה'):b.height/w<scale*.58?t('Move closer','התקרבו'):b.height/w>scale*1.1?t('Step back','התרחקו'):''
 }).catch(()=>detector=null).finally(()=>busy=false)
 }
 const msg=w>=h?t('Rotate phone upright','סובבו למצב אנכי'):sum/n<140?t('Use a brighter, light wall','עברו לקיר בהיר ומואר יותר'):sq/n-(sum/n)**2>650?t('Check wall for patterns or shadows','בדקו אם יש דוגמאות או צל על הקיר'):Math.abs(left-right)>5600?t('Balance light on both sides','אזנו את התאורה משני הצדדים'):motion>13824?t('Hold still','הישארו יציבים'):detector?(Date.now()-stamp>900?t('Checking framing…','בודקים מיקום…'):face):''
 $('snap').disabled=w>=h
 if(msg||!$('auto').checked)steady=0
 else steady=steady||Date.now()
 const remaining=Math.ceil((3000-Date.now()+steady)/1000)
 $('hint').textContent=msg||(steady?t('Hold still · ','הישארו יציבים · ')+remaining:t('Check face and eye alignment','בדקו את מיקום הפנים והעיניים'))
 if(steady&&remaining<=0)$('snap').click()
 },200)
 }catch{if(session===id){home();$('error').textContent=t('Rear camera unavailable. Open directly in Safari or Chrome, allow camera access and try again.','המצלמה האחורית אינה זמינה. פתחו ישירות בספארי או בכרום, אפשרו גישה ונסו שוב.')}} 
}
function review(frame){
 const paper=printMode(),id=session,w=frame.width,h=frame.height
 page(3,t('Review your photo','בדיקת התמונה'),'<figure><img id=result alt="'+t('Captured photo','התמונה שצולמה')+'"></figure><output id=info></output><p>'+pose()+'</p><p>'+(paper?t('Print at 4 × 6 inches on matte or glossy photo paper. Disable auto-enhancement and scaling. Cut one 2 × 2 inch square at the marks. Check chin to crown measures 25–35 mm.','הדפיסו בגודל 4×6 אינץ׳ על נייר צילום מט או מבריק ללא שיפור או שינוי קנה מידה. גזרו ריבוע 2×2 אינץ׳ לפי הסימונים. מדדו מהסנטר לקודקוד 25–35 מ״מ.'):t('Check focus, even lighting and a plain background. Keep the full frame.','בדקו חדות, תאורה אחידה ורקע חלק. שמרו על התמונה המלאה.'))+'</p>'+source()+'<label><input type=checkbox id=check>'+t('I checked the photo against the requirements','בדקתי את התמונה לפי הדרישות')+'</label><div id=save></div><button id=again>'+t('Retake','צילום חוזר')+'</button> ')
 $('again').onclick=camera
 let out=frame
 if(paper){
 out=document.createElement('canvas');out.width=1200;out.height=1800
 const g=out.getContext('2d'),side=Math.round(w*.7),top=Math.max(0,Math.min(h-side,Math.round(.41*h-.45*side)))
 g.fillStyle='white';g.fillRect(0,0,1200,1800)
 for(const y of [200,1000]){
 g.drawImage(frame,Math.round((w-side)/2),top,side,side,300,y,600,600)
 g.fillStyle='#222'
 for(const dx of [-1,1])for(const dy of [-1,1]){
 const a=600+dx*300,b=y+300+dy*300
 g.fillRect(a+dx*5,b,dx*25,2);g.fillRect(a,b+dy*5,2,dy*25)
 }
 }
 }
 out.toBlob(blob=>{
 if(id!==session)return
 if(!blob){$('info').textContent=t('Encoding failed. Retake.','הקידוד נכשל. צלמו שוב.');return}
 photo=blob;url=URL.createObjectURL(blob);$('result').src=url
 const ok=paper?w*.7>=600:(!uk()||w>=600&&h>=750)&&blob.size>=(uk()?50:54)*1024&&blob.size<=10000000
 $('info').textContent=out.width+' × '+out.height+' px · '+Math.ceil(blob.size/1024)+' KB'+(ok?'':t(' · Outside size limits. Retake at higher resolution or check file size.',' · הגודל אינו מתאים. בדקו את הרזולוציה וגודל הקובץ וצלמו שוב.'))
 $('check').disabled=!ok
 $('check').onchange=()=>{$('save').innerHTML=$('check').checked&&ok?'<a class=cta download="PassportFit-'+mode()+'.jpg" href="'+url+'">'+(paper?t('Download 4 × 6 sheet','הורדת גיליון 4×6'):t('Download full JPEG','הורדת JPEG מלא'))+'</a>':''}
 },'image/jpeg',.97)
}
home()

if(window.PassportAndroid){
 app.addEventListener('click',async event=>{
  const link=event.target.closest('a[download]')
  if(!link)return
  event.preventDefault()
  if(!photo||link.dataset.busy)return
  const id=session
  link.dataset.busy='1'
  try{
   const reader=new FileReader()
   const encoded=await new Promise((resolve,reject)=>{
    reader.onload=()=>resolve(reader.result.split(',')[1])
    reader.onerror=reject
    reader.readAsDataURL(photo)
   })
   if(id!==session)return
   if(!PassportAndroid.save(encoded))throw Error()
   link.textContent=t('Saved to Downloads ✓','נשמר בתיקיית ההורדות ✓')
  }catch{
   delete link.dataset.busy
   link.textContent=t('Save failed · retry','השמירה נכשלה · נסו שוב')
  }
 })
}
