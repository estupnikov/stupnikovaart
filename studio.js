const artFor=url=>paintings.find(a=>a.url===url)
const currentArt=artFor(location.pathname.split('/').pop())
// Set "reserved": true on the painting in catalog.js when a hold is confirmed.
// Remove that flag to release it. Never reserve a work from a visitor's enquiry.
for(const art of paintings.filter(a=>a.reserved)){
 for(const card of document.querySelectorAll('a.card')){
  if(card.getAttribute('href')!==art.url)continue
  if(location.pathname.endsWith('/available.html'))card.remove()
  else if(card.querySelector('b'))card.querySelector('b').textContent='Reserved · €'+art.price
 }
}
if(currentArt?.reserved){
 document.querySelector('.layout .price').textContent='Reserved · €'+currentArt.price
 document.querySelectorAll('.layout .handbuy, .layout .ship, .layout .hint').forEach(el=>el.remove())
}
const quotes=new Map()
function draftFor(art,action,months){
 const quote=quotes.get(art.url)
 const lines=['Hi Tania,','',action+' — '+art.name]
 if(!['Print enquiry','Question'].includes(action)){
  lines.push('Original · €'+art.price)
  if(months)lines.push(months+' monthly payments of about €'+(art.price/months).toFixed(2)+' before delivery')
  if(action==='Reservation request')lines.push('Please hold until: ')
  if(quote&&!months)lines.push(quote,'Please confirm insured delivery and timing before payment.')
 }
 return 'mailto:stupnikova.art@gmail.com?subject='+encodeURIComponent(lines[2])+'&body='+encodeURIComponent(lines.join('\r\n')+'\r\n\r\n')
}
function initDelivery(){
 const dlg=document.createElement('dialog')
 dlg.className='helper'
 dlg.setAttribute('aria-labelledby','helperTitle')
 dlg.innerHTML=`<div class="bar"><em id="helperTitle">Delivery from Košice</em><button class="close" aria-label="Close">×</button></div>
 <form id="delivery">
 <label>Painting<select id="piece" required><option value="">Choose a painting</option></select></label>
 <label>Country<select id="place" required><option value="">Choose a country</option></select></label>
 <div role="status" id="usNotice" hidden style="margin:10px 0;padding:9px 13px;border-left:2px solid #977b57;background:#efe2c780"><span style="font:24px/1.2 Hand">For US buyers*</span><br>Slovenská pošta is currently not accepting commercial parcels to the US. To help with FedEx shipping costs, I’ll take 20% off the painting when I confirm your order.<small style="display:block;margin-top:5px">* Until postal service resumes. The listed price stays the same here. Shipping is charged separately.</small></div>
 <label>Postal code (optional)<input autocomplete="postal-code" id="code" maxlength="12"></label>
 <button class="solid">Calculate shipping</button></form>
 <div id="estimates" aria-live="polite"></div>
 <small>Estimates use the country and packed size. Your postal code helps me confirm the route. I only ship insured originals. I’ll confirm cover, availability and cost before you pay for delivery. You pay any <a href="collecting.html#customs" class="link">import duties, taxes and clearance fees</a> charged to you on arrival.</small>
 <a class="link" href="collecting.html#delivery-info">Delivery, damage &amp; returns →</a>`
 document.body.append(dlg)
 const el=s=>dlg.querySelector(s),piece=el('#piece'),place=el('#place'),code=el('#code'),results=el('#estimates')
 for(const a of paintings)if(a.price&&!a.reserved)piece.add(new Option(a.name+' · €'+a.price,a.url))
 for(const c of Object.keys(zones).sort())place.add(new Option(c,c))
 place.add(new Option('Other destination','Other'))
 const showOffer=()=>{el('#usNotice').hidden=place.value!=='United States'}
 place.onchange=showOffer
 el('.close').onclick=()=>dlg.close()
 window.openShipping=()=>{
  piece.value=currentArt?.price?currentArt.url:''
  results.replaceChildren()
  showOffer();dlg.showModal();dlg.scrollTop=0
  ;(piece.value?place:piece).focus()
 }
 function refresh(){
  const link=document.querySelector('#orderDraft')
  if(link)link.href=draftFor(currentArt,link.dataset.action,document.querySelector('#estimateMonths')?.value)
 }
 el('form').oninput=e=>{
  results.replaceChildren()
  if(e.target===place){code.value='';showOffer()}
  if(e.target!==piece){quotes.clear();refresh()}
 }
 el('form').onsubmit=e=>{
  e.preventDefault()
  const art=artFor(piece.value),country=place.value,zip=code.value.trim()
  results.replaceChildren()
  if(!art||art.reserved||!country)return
  if(zip&&((country==='United States'&&!/^\d{5}(-\d{4})?$/.test(zip))||(country==='Ukraine'&&!/^\d{5}$/.test(zip)))){
   results.textContent='Please check your postal code.';code.focus();return
  }
  const route=country==='Other'?'Destination to confirm':country+' '+zip
  const lines=estimate(art,country)
  const add=(tag,text,parent=results)=>{const x=document.createElement(tag);x.textContent=text;parent.append(x);return x}
  add('strong',art.name+' · €'+art.price)
  if(!lines.length)add('p','I’ll check insured delivery for your country. Please include the destination in your email.')
  const plan=art===currentArt && document.querySelector('#panel:not([hidden]) #estimateMonths')
  if(plan){
   for(const item of lines){
    add('p',item.name+' · €'+item.amount.toFixed(2))
    add('small',item.note)
   }
   add('p','Today’s estimates only. We’ll choose a carrier and confirm the shipping cost after your last instalment.')
   const back=add('button','Back to instalments')
   back.className='solid'
   back.onclick=()=>{dlg.close();plan.focus()}
   results.scrollIntoView({block:'nearest'})
   return
  }
  for(const item of lines){
   const label=add('label','')
   const radio=add('input','',label);radio.type='radio';radio.name='carrier';radio.checked=lines.length===1||(country==='United States'&&item===lines[0])
   label.append(item.name+' · €'+item.amount.toFixed(2))
   add('small',item.note,label)
  }
  const buy=add('button','Buy');buy.className='solid'
  buy.onclick=()=>reviewRequest(art,'Buy original')
  const update=()=>{
   const index=Array.from(results.querySelectorAll('input')).findIndex(r=>r.checked)
   const pref=lines[index]
   quotes.set(art.url,route+'\n'+(pref?pref.name+' · estimate €'+pref.amount.toFixed(2):'Please compare insured shipping options.'))
   refresh()
  }
  results.onchange=update;update()
  add('small','Review your request before sending. No payment is taken.')
  results.scrollIntoView({block:'nearest'})
 }
 document.querySelectorAll('.ship').forEach(button=>button.onclick=window.openShipping)
}
initDelivery()

function reviewRequest(art,action){
 if(art.reserved&&action!=='Question')return
 const question=action==='Question'
 const draft=new URL(draftFor(art,action))
 const dlg=document.createElement('dialog')
 dlg.className='helper request'
 dlg.setAttribute('aria-labelledby','requestTitle')
 dlg.innerHTML=`<div class="bar"><em id="requestTitle"></em><button aria-label="Close" class="close">×</button></div>
 <strong></strong><div class="requestInfo"></div>
 <label><span></span><textarea rows="4" maxlength="700"></textarea></label>
 <div class="helpLinks"><a class="solid">Open email app</a><button type="button">Copy message</button></div>
 <small role="status"></small><small>Send the draft to stupnikova.art@gmail.com from your email app. Nothing is sent automatically.</small>`
 document.body.append(dlg)
 const el=s=>dlg.querySelector(s)
 el('#requestTitle').textContent=question?'Ask me about this painting':'Review your order'
 el('strong').textContent=art.name+(question?'':' · €'+art.price)
 el('.requestInfo').textContent=question?'I’ll reply by email.':(quotes.get(art.url)||'Delivery to be confirmed.')+'\nI’ll confirm availability, insured delivery and payment details by email. You pay any import charges due on arrival separately. No payment is taken here.'
 el('span').textContent=question?'Your question':'Note or destination (optional)'
 const body=draft.searchParams.get('body')
 const update=()=>{
  draft.searchParams.set('body',body+el('textarea').value)
  el('a').href=draft.href.replaceAll('+','%20')
  el('[role=status]').textContent=''
 }
 el('textarea').oninput=update;update()
 el('.helpLinks button').onclick=async()=>{
  const text=draft.searchParams.get('body')
  try{await navigator.clipboard.writeText(text);el('[role=status]').textContent='Copied. Paste into your email app.'}
  catch{el('[role=status]').textContent=text}
 }
 el('.close').onclick=()=>dlg.close()
 dlg.onclose=()=>dlg.remove()
 dlg.showModal()
 if(question)el('textarea').focus()
}
