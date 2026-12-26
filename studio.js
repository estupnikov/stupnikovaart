const findArt = url => paintings.find(a=>a.url===url)
const normal = s=>s.toLowerCase().replace(/['’]/g,'').replace(/[^\p{L}\d]+/gu,' ').trim()
function mentioned(q){
 const words=' '+normal(q)+' '
 const aliases={kitten:'the-heart-in-tiny-paws',ciri:'the-heart-in-tiny-paws',ducks:'shit-happens',helmet:'shit-happens',bear:'uprooted',death:'not-today',tree:'roots-of-unease',robot:'rhythm-2-0'}
 return paintings.find(a=>words.includes(' '+normal(a.name)+' '))||findArt(aliases[Object.keys(aliases).find(k=>words.includes(' '+k+' '))]+'.html')
}
function respond(raw,state){
 const q=normal(raw),country=destination(raw),art=mentioned(raw)
 if(art)state.art=art
 const a=state.art, link=a?.url
 const shipping=/\b(ship|shipping|delivery|deliver|send|postage|dhl|fedex|freight|post|courier|transport)\b|достав/.test(q)
 if(country)state.country=/san bruno/i.test(raw)&&country==="United States"?"San Bruno":country
 if(/\b(cheapest|budget|under|less expensive|too expensive|cheaper|afford|elsewhere|somewhere else)\b/.test(q)){
  const limit=Number(q.match(/\d+/)?.[0]||a?.price||Infinity)
  const list=paintings.filter(p=>p.price&&p.price<limit).sort((a,b)=>a.price-b.price).slice(0,3)
  return ['I’d really love to help you find one you’ll keep coming back to! We can also look at monthly payments or ask Tania about a print.',...list.map(p=>[p.name+' · €'+p.price,p.url]),['Payment options','collecting.html#instalments']]
 }
 if(shipping||country||state.waiting&&art){
  if(shipping&&!country&&/\b(to|in) [a-z]+/.test(q)) state.country=''
  if(!a){state.waiting=true;return ['Which painting caught your eye? Choose one above and I’ll use its dimensions.']}
  if(!a.price)return ['The original has sold. A print needs a separate size and quote.',['Ask about a print','collecting.html#prints']]
  if(!state.country){state.waiting=true;return ['Where is '+a.name+' going? Tell me the country, or choose it in the calculator.',['Choose a destination','shipping']]}
  state.waiting=false
  return [estimate(a,country?raw:state.country),['Change destination','shipping']]
 }
 if(/\b(artist|about tania|who painted|who is tania)\b/.test(q))return ['Tania Stupnikova paints in Košice, Slovakia. She started painting in 2018.',['Meet Tania','about.html']]
 if(/\b(exhibitions?|gallery|show)\b/.test(q)&&!q.startsWith('show me'))return ['Come and see the paintings out of the studio. There’s even a short walk through Magic Realms.',['Visit the exhibitions','exhibitions.html']]
 if(/\b(reserve|reservation|hold|keep it)\b/.test(q))return [a&&!a.price?'That original has sold.':'Tell Tania which painting and until when. She’ll confirm the dates.',['Reservations','collecting.html#instalments']]
 if(/\b(instalments?|installments?|monthly|payments?|months?|split)\b/.test(q)){
  const m=Number(q.match(/(\d+) months?/)?.[1]||6)
  return [a&&!a.price?'This original has sold.':a&&m>=1&&m<=12?'For '+a.name+', that’s about €'+(a.price/m).toFixed(2)+' a month for '+m+' months, before delivery. Tania confirms each plan.':'You can ask to spread payments over up to 12 months.',['How it works','collecting.html#instalments']]
 }
 if(/\b(print|prints|reproduction|copy)\b/.test(q))return ['Tell Tania the size you have in mind. She’ll check that the brushwork comes through clearly before quoting a price.',['Prints','collecting.html#prints']]
 if(/discount|returning collector/.test(q))return ['Already living with one of Tania’s paintings? Tell her which one for a personal price.',['Collector terms','collecting.html#collectors']]
 if(/\b(thanks|thank you|bye)\b/.test(q))return ['You’re so welcome! I’m here if you want another look.']
 if(/^(hello|hey|hi|hi sara)$/.test(q))return ['Hello! What caught your eye? I can find a price, look up a detail or estimate shipping.']
 if(/contact|email|talk to|human/.test(q))return ['You can write to Tania directly. I haven’t sent anything.',['Contact Tania','contact.html']]
 if(!a&&/available|price|want to buy/.test(q))return ['Here are three originals to start with.',...paintings.filter(p=>p.price).sort((a,b)=>a.price-b.price).slice(0,3).map(p=>[p.name+' · €'+p.price,p.url]),['All available paintings','available.html']]
 if(!a)return ['Choose a painting above, or type its title. I can check its price, dimensions, story or delivery.',['Browse available originals','available.html']]
 if(/\b(song|music|listen)\b/.test(q))return ['You can play the English song on Not today.',['Listen','not-today.html']]
 if(/\b(story|meaning|why|behind|inspired|tell me|detail|who|painted|inspiration|ducks|helmet|tiles|ribs|eyes|flowers)\b/.test(q)&&!/\b(price|how much|cost|size|buy|available)\b/.test(q)&&!shipping){
  const words=q.split(' ').filter(x=>x.length>3&&!['what','this','that','tell','about','painting','behind','there','does','your'].includes(x))
  const notes=a.notes.map((s,i)=>({s,i,n:words.filter(w=>normal(s+" "+a.subjects[i]).includes(w)).length})).sort((x,y)=>y.n-x.n)
  const best=notes[0]
  if(best?.s.length>470)best.s=best.s.slice(0,460).replace(/\s+\S*$/,'')+'…'
  return ['In Tania’s words\n“'+(best?.n?best.s:a.story)+'”',['Read her notes',link+(best?.n?'#'+(link==='shit-happens.html'?'n':'margin-')+best.i:'#story')]]
 }
 if(art||/\b(material|size|year|big|measure|dimensions|large|tall|wide|cost|much|price|available|buy|purchase|sold|canvas|medium|acrylic|original)\b/.test(q))return [a.name+' · '+a.info+'\n'+(a.price?'Available · €'+a.price+' for the original, before delivery.':'The original has sold.'),['View painting',link],a.price?['Estimate shipping','shipping']:['Other originals','available.html']]
 return null
}
// Optional on-device understanding. Only choose an existing answer, never invent a price.
async function localIntent(text){
 if(!globalThis.LanguageModel||await LanguageModel.availability()!=='available')return
 const session=await LanguageModel.create()
 try{
  const topics=['price','size','story','shipping','monthly','reserve','discount','contact','print','unknown']
  const result=await session.prompt('Classify this art gallery question. Return one exact label only: '+topics.join(', ')+'. Question: '+text)
  const label=result.trim().toLowerCase()
  if(topics.includes(label)&&label!=='unknown')return label
 }finally{session.destroy()}
}
function initStudio(){
 const page=findArt(location.pathname.split('/').pop())
 const state={art:page}
 const dlg=document.createElement('dialog')
 dlg.className='helper'
 dlg.setAttribute('aria-labelledby','helperTitle')
 dlg.innerHTML=`<div class="bar"><em id="helperTitle"></em><button class="close" aria-label="Close">×</button></div>
 <label>Painting<select id="piece"><option value="">Choose a painting</option></select></label>
 <div id="chatLog" role="log" aria-live="polite"></div>
 <form id="talk"><label for="message">Your question</label><div><input id="message" maxlength="400" required placeholder="How much to San Bruno?"><button class="solid">Send</button></div></form>
 <form id="delivery"><label>Country or city<input id="place" list="countries" placeholder="Country, Kyiv or San Bruno" required maxlength="90"></label>
 <datalist id="countries"></datalist><label>Postal code (optional)<input id="code" maxlength="12"></label>
 <button class="solid">Calculate shipping</button><output aria-live="polite"></output><small>Based on country and estimated parcel size. Postal codes do not change these base rates.</small></form>
 <div class="helpLinks"><button id="switchMode"></button><a href="contact.html">Write to Tania →</a></div>`
 document.body.append(dlg)
 const el=s=>dlg.querySelector(s),piece=el('#piece'),log=el('#chatLog'),delivery=el('#delivery'),result=el('output'),msg=el('#message'),place=el('#place')
 for(const a of paintings)piece.add(new Option(a.name+(a.price?'':' · Sold'),a.url))
 for(const name of Object.keys(zones).sort())el('datalist').append(new Option(name,name))
 el('.close').onclick=()=>dlg.close()
 dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}}
 function say(parts,me=false){
  const line=document.createElement('div')
  line.className=me?'visitor':'reply'
  for(const item of parts){
   if(typeof item==='string')line.append(document.createTextNode(item))
   else{
    const x=document.createElement(item[1]==='shipping'?'button':'a')
    x.textContent=item[0]+' →'
    if(x.tagName==='BUTTON')x.onclick=()=>open(true)
    else{x.href=item[1];x.onclick=()=>dlg.close()}
    line.append(x)
   }
  }
  log.append(line);log.scrollTop=line.offsetHeight>log.clientHeight?line.offsetTop-log.offsetTop:log.scrollHeight
 }
 function open(ship,reset=false){
  if(reset&&page)state.art=page
  if(ship&&!state.art?.price)state.art=undefined
  piece.value=state.art?.url||''
  for(const opt of piece.options)opt.disabled=!!(ship&&opt.value&&!findArt(opt.value).price)
  delivery.hidden=!ship;log.hidden=el('#talk').hidden=ship
  el('#helperTitle').textContent=ship?'Estimate delivery':'Sara Jr. · Studio bot'
  el('#switchMode').textContent=ship?'Ask Sara Jr.':'Shipping calculator'
  el('#switchMode').onclick=()=>open(!ship)
  result.textContent=''
  if(ship){place.value=state.country||'';el('#code').value=/san bruno/i.test(place.value)?'94066':''}
  if(!log.children.length&&!ship)say(['Hi! I’m Sara Jr., Tania’s studio bot. I really, really, REALLY want to help! '+(state.art?'What would you like to know about '+state.art.name+'?':'Which painting caught your eye?')+' Ask me about the story, price or delivery.'])
  if(!dlg.open)dlg.showModal()
  ;(!state.art?piece:ship?place:msg).focus()
 }
 window.openShipping=()=>open(true,true)
 piece.onchange=()=>{
  state.art=findArt(piece.value);result.textContent=''
  if(state.art&&delivery.hidden)say(state.waiting&&state.country?respond(state.art.name,state):[state.art.name+' · '+state.art.info+(state.art.price?' · €'+state.art.price:' · Sold')])
 }
 delivery.oninput=e=>{result.textContent='';if(e.target===place)el('#code').value=/san bruno/i.test(place.value)?'94066':''}
 delivery.onsubmit=e=>{
  e.preventDefault()
  if(!state.art){result.textContent='Please choose an available original above.';piece.focus();return}
  state.country=destination(place.value)
  const code=el('#code').value.trim()
  if(code&&(/san bruno/i.test(place.value)&&!/^94066(-\d{4})?$/.test(code)||['Ukraine','United States'].includes(state.country)&&!/^\d{5}(-\d{4})?$/.test(code))){result.textContent='Please check the postal code for this destination.';return}
  result.textContent=estimate(state.art,place.value)||'Please choose a country from the list. Other routes still need a carrier quote.'
 }
 el('#talk').onsubmit=async e=>{
  e.preventDefault()
  const q=msg.value.trim()
  if(!q)return
  msg.value='';say([q],true)
  let answer=respond(q,state)
  if(!answer){
   try{const topic=await Promise.race([localIntent(q),new Promise(resolve=>setTimeout(resolve,3500))]);if(topic)answer=respond(topic,state)}catch{}
  }
  piece.value=state.art?.url||''
  say(answer||['I’m not sure about that one. I can check sizes, prices, studio notes and shipping. Tania can help with anything else.',['Ask Tania','contact.html']])
 }
 document.querySelectorAll('[data-chat],.ask').forEach(b=>b.onclick=()=>open(false,true))
 document.querySelectorAll('.ship').forEach(b=>b.onclick=window.openShipping)
}
if(typeof document!=='undefined')initStudio()
