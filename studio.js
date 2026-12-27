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
 document.querySelectorAll('.layout .handbuy, .layout .ship, .layout .orderHelp, .layout .hint').forEach(el=>el.remove())
}
const quotes=new Map()
const usDiscount=20
function orderText(art,action,months,quote){
 const buy=action==='Buy original'
 const lines=buy||action==='Reservation request'?[]:['Hi Tania,','',action+' — '+art.name]
 if(action==='Print enquiry')lines.push('Can I buy a print? What sizes and prices are available?')
 else if(action!=='Question'){
  if(!buy&&action!=='Reservation request')lines.push('Original · €'+art.price)
  if(action==='Instalment plan')lines.push(months+' monthly payments of about €'+(art.price/months).toFixed(2)+' before shipping and any discount.')
  if(quote?.country){
   lines.push([quote.country,quote.zip].filter(Boolean).join(' '))
   if(quote.country==='United States'){
    lines.push(action==='Buy original'?'Please confirm the '+usDiscount+'% US discount on the painting.':'Does the '+usDiscount+'% US discount apply to this request?')
   }
   if(buy&&quote.carrier)lines.push(quote.carrier+' · estimated shipping €'+quote.amount.toFixed(2))
  }
  if(action==='Instalment plan')lines.push('We’ll agree on shipping after my last payment.')
 }
 return lines.join('\r\n')
}
function initDelivery(){
 const dlg=document.createElement('dialog')
 dlg.className='helper'
 dlg.setAttribute('aria-labelledby','helperTitle')
 dlg.innerHTML=`<div class="bar"><em id="helperTitle">Delivery from Košice</em><button class="close" aria-label="Close">×</button></div>
 <form id="delivery">
 <label>Painting<select id="piece" required><option value="">Choose a painting</option></select></label>
 <label>Country<select id="place" required><option value="">Choose a country</option></select></label>
 <div role="status" id="usNotice" hidden style="margin:10px 0;padding:9px 13px;border-left:2px solid #977b57;background:#efe2c780"><span style="font:24px/1.2 Hand">For US buyers*</span><br>Slovenská pošta is currently not accepting commercial parcels to the US. To help with FedEx shipping costs, I’ll take ${usDiscount}% off the painting when I confirm your order.<small style="display:block;margin-top:5px">* Until postal service resumes. The listed price stays the same here. Shipping is charged separately.</small></div>
 <label hidden id="otherLabel">Country or region<input id="otherCountry" maxlength="80"></label>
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
 const other=el('#otherCountry')
 const showOffer=()=>{
  el('#usNotice').hidden=place.value!=='United States'
  other.required=place.value==='Other'
  el('#otherLabel').hidden=!other.required
 }
 place.onchange=showOffer
 el('.close').onclick=()=>dlg.close()
 window.openShipping=()=>{
  piece.value=currentArt?.price?currentArt.url:''
  results.replaceChildren()
  showOffer();dlg.showModal();dlg.scrollTop=0
  ;(piece.value?place:piece).focus()
 }
 el('form').oninput=e=>{
  results.replaceChildren()
  if(e.target===place){code.value='';showOffer()}
  if(e.target!==piece){quotes.clear()}
 }
 el('form').onsubmit=e=>{
  e.preventDefault()
  const art=artFor(piece.value),country=place.value,zip=code.value.trim()
  results.replaceChildren()
  if(!art||art.reserved||!country)return
  if(zip&&((country==='United States'&&!/^\d{5}(-\d{4})?$/.test(zip))||(country==='Ukraine'&&!/^\d{5}$/.test(zip)))){
   results.textContent='Please check your postal code.';code.focus();return
  }
  const destination=country==='Other'?other.value.trim():country
  if(!destination){other.focus();return}
  const quote={country:destination,zip}
  const lines=estimate(art,country)
  const add=(tag,text,parent=results)=>{const x=document.createElement(tag);x.textContent=text;parent.append(x);return x}
  add('strong',art.name+' · €'+art.price)
  if(!lines.length)add('p','I’ll check insured delivery for your country. ')
  const plan=art===currentArt && document.querySelector('#panel:not([hidden]) #estimateMonths')
  if(plan){
   quotes.set(art.url,quote)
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
   quotes.set(art.url,{...quote,carrier:pref?.name,amount:pref?.amount})
  }
  results.onchange=update;update()
  add('small','Review your request before sending. No payment is taken.')
  results.scrollIntoView({block:'nearest'})
 }
 document.querySelectorAll('.ship').forEach(button=>button.onclick=window.openShipping)
}
initDelivery()

function reviewRequest(art,action,months){
 const question=action==='Question', print=action==='Print enquiry'
 const original=!question&&!print
 if(!art || (original && (!art.price || art.reserved)))return
 const buy=action==='Buy original',hold=action==='Reservation request'
 const saved=original?quotes.get(art.url):null
 const dlg=document.createElement('dialog')
 dlg.className='helper request'
 dlg.setAttribute('aria-labelledby','requestTitle')
 dlg.innerHTML=`<div class="bar"><em id="requestTitle"></em><button aria-label="Close" class="close">×</button></div>
 <strong></strong><div class="requestInfo"></div>
 <label class="destination">Country (optional)<select><option value="">Choose a country</option></select></label>
 <label class="custom" hidden>Country or region<input maxlength="80"></label>
 <div class="requestInfo preview" aria-live="polite"></div>
 <label><span></span><textarea rows="3" maxlength="700"></textarea></label>
 <div class="helpLinks"><a class="solid">Open email app</a><button type="button">Copy message</button></div>
 <small role="status"></small><small>Send this message to stupnikova.art@gmail.com. Nothing is sent automatically.</small>`
 document.body.append(dlg)
 const el=s=>dlg.querySelector(s),place=el('select'),other=el('input'),note=el('textarea')
 el('#requestTitle').textContent=question?'Ask me about this painting':print?'Ask about a print':buy?'Buy the original':hold?'Reserve this painting':'Pay monthly'
 el('strong').textContent=art.name+(original?' · €'+art.price:'')
 el('.requestInfo').textContent=question?'I’ll reply by email.':print?'I’ll check if a print is possible.':hold?'I can hold this painting for up to one month for free. I’ll confirm your reservation by email.':buy?'I’ll confirm the price and shipping by email before you pay. Import charges are separate.':'I’ll confirm the details by email. No payment here.'
 el('span').textContent=question?'Your question':hold?'Until what date?':'Your message (optional)'
 if(buy){
  el('span').textContent='Your message (you can change it)'
  note.rows=6
  note.value='Hi Tania,\n\nI’d like to buy “'+art.name+'”. Is it still available?\n\nThank you!'
  note.parentElement.after(el('.preview'))
 }
 if(hold){
  note.rows=1
  note.placeholder='e.g. 15 January'
  el('.preview').before(note.parentElement)
 }
 el('.destination').hidden=!original||hold
 if(original){
  for(const c of Object.keys(zones).sort())place.add(new Option(c,c))
  place.add(new Option('Other destination','Other'))
  if(saved&&!hold){
   place.value=Object.hasOwn(zones,saved.country)?saved.country:'Other'
   if(place.value==='Other')other.value=saved.country
  }
 }
 const update=()=>{
  el('.custom').hidden=place.value!=='Other'
  const country=place.value==='Other'?other.value.trim():place.value
  const quote=hold?saved:country===saved?.country?saved:{country}
  const body=orderText(art,action,months,quote)
  el('.preview').hidden=buy&&!body
  el('.preview').textContent=buy&&body?'Added to your email:\n'+body:body
  const reservation='Hi Tania,\r\n\r\nCould you please reserve “'+art.name+'” for me until '+(note.value.trim()||'…')+'?\r\n\r\nThank you!'+(body?'\r\n\r\n'+body:'')
  if(hold)el('.preview').textContent=reservation
  const message=hold?reservation:buy
   ? note.value.replace(/\r?\n/g,'\r\n')+(body?'\r\n\r\n'+body:'')
   : body+'\r\n\r\n'+note.value
  const link=el('a')
  link.href='mailto:stupnikova.art@gmail.com?subject='+encodeURIComponent(action+' — '+art.name)+'&body='+encodeURIComponent(message)
  const status=el('[role=status]')
  status.textContent=''
  const valid=()=>{
   if(place.value==='Other'&&!country){status.textContent='Please enter your country.';other.focus();return false}
   if(buy&&!note.value.trim()){status.textContent='Please write a message.';note.focus();return false}
   if((hold||question)&&!note.value.trim()){status.textContent=hold?'Please enter a date.':'Please enter your question.';note.focus();return false}
   return true
  }
  link.onclick=e=>{if(!valid())e.preventDefault()}
  el('.helpLinks button').onclick=async()=>{
   if(!valid())return
   try{await navigator.clipboard.writeText(message);status.textContent='Copied. Paste into your email app.'}
   catch{status.textContent=message}
  }
 }
 place.onchange=other.oninput=note.oninput=update;update()
 el('.close').onclick=()=>dlg.close()
 dlg.onclose=()=>dlg.remove()
 dlg.showModal()
 if(question)note.focus()
}
