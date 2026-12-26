const routes=["the-land-of-the-free.html", "lessons-of-happiness.html", "the-heart-in-tiny-paws.html", "shit-happens.html", "roots-of-unease.html", "lets-play.html", "rhythm-2-0.html", "not-today.html", "uprooted.html", "number-doesnt-matter.html"];
const layout=document.querySelector('.layout'),price=Number(layout?.dataset.price),pics=[layout?.dataset.id+'.webp'],title=document.querySelector('h1').textContent;
const $=s=>document.querySelector(s)
function travel(){const opts=routes.filter(u=>!location.pathname.endsWith('/'+u));location.href=opts[Math.floor(Math.random()*opts.length)]}
function jump(id){let e=document.getElementById(id);e.tabIndex=-1;e.focus({preventScroll:true});e.scrollIntoView({block:'start'})}
function backArt(){$('.art').focus({preventScroll:true});scrollTo(0,0)}
function openBox(label,content){$('#cap').textContent=label;$('#inside').innerHTML=content;$('#box').className='full';$('#box').showModal()}
function view(){openBox(title,'<img alt="Full painting" src="'+pics[0]+'">')}
function zoom(i){const d=document.getElementById('n'+i);openBox(d.querySelector('summary').textContent,'<div role="img" aria-label="Painting detail" class=zoom style="'+d.querySelector('.crop').getAttribute('style')+'"></div>')}
function detail(btn){openBox(btn.dataset.title,'<div class=zoom style="'+btn.firstElementChild.getAttribute('style')+';background-size:275%"></div>')}
$('#box').onclick=e=>{let b=e.currentTarget.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.currentTarget.close()}
function closePanel(){$('#panel').hidden=true;backArt()}
function panelOpen(k){
 if(k==='question'){reviewRequest(currentArt,'Question');return}
 if(currentArt?.reserved)return
 if(k==='shipping'){openShipping();return}
 const go=(id,label)=>`<button onclick="panelOpen('${id}')">${label}</button>`
 const link=what=>`<a id="orderDraft" class="link" data-action="${what}" href="${draftFor(currentArt,what,k==='monthly'?6:null)}">Draft an email to Tania</a>`
 const pay=go('reserve','Reserve')+go('monthly','Pay in instalments')
 const ship=go('shipping','Calculate shipping')
 const buy=go('buy','Buy')
 const question=go('question','Ask Tania')
 const options={
 buy:['Buy · '+title,'Choose your preferred format',go('original','Original · €'+price)+go('print','Print on request')+ship],
 original:['Original · €'+price,'Delivery is calculated separately. You can also reserve the original or arrange monthly payments.',`<button class="solid" onclick="reviewRequest(currentArt,'Buy original')">Review order</button>`+ship+pay],
 print:['Print enquiry','Tania will check whether a print is possible for this painting and confirm sizes and prices with you.',link('Print enquiry')],
 options:['Choose what suits you','A reservation holds the painting for an agreed time. Instalments spread the price over several months.',pay+buy],
 reserve:['Request a reservation','I can hold a painting for up to one month without payment. Please include the date you’d like me to hold the painting until. I’ll confirm the dates by email. While it’s reserved, the painting stays in my studio unless we agree on an exhibition in advance.',link('Reservation request')],
 monthly:['Pay in instalments',`Choose an example plan for the original, before shipping <label>Months <select id="estimateMonths" onchange="document.getElementById('orderDraft').href=draftFor(currentArt,'Instalment plan',this.value);document.getElementById('estimate').textContent=(${price}/this.value).toFixed(2)"><option>3</option><option selected>6</option><option>12</option></select></label>About €<span id=estimate>${(price/6).toFixed(2)}</span> a month. After your first payment, I keep the painting here for you. I won’t send it to an exhibition without your agreement. Shipping is an estimate today. We’ll choose a carrier after the last instalment and you’ll pay for delivery separately before I ship.`,link('Instalment plan')+ship],
 question:['Ask Tania','Your email will include the painting’s title. Add your question and send it when you’re ready.',link('Question')]
 }
 if(k==='story'){closePanel();jump('story');return}
 if(!price&&!['print','question'].includes(k))return
 const [heading,text,actions]=options[k]
 $('#panelText').innerHTML=`<em>${heading}</em><div class=message>${text}</div><div class=actions>${actions}</div><div class=hint>No payment is taken here. <a class="link" href="collecting.html#originals">How to order</a> · <a class="link" href="collecting.html#returns">Returns</a></div>`
 $('#panel').hidden=false;jump('panel')
}
