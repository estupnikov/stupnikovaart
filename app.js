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
 const go=(id,label)=>`<button onclick="panelOpen('${id}')">${label}</button>`
 const link=(what)=>`<a class=link href="mailto:stupnikova.art@gmail.com?subject=${encodeURIComponent(what+' — '+title)}">Draft an email to Tania</a>`
 const pay=go('reserve','Reserve')+go('monthly','Pay in instalments')
 const ship=go('shipping','Calculate shipping')
 const buy=go('buy','Buy')
 const question=go('question','Ask Tania')
 const options={
 buy:['Buy · '+title,'Choose your preferred format',go('original','Original · €'+price)+go('print','Print on request')+ship],
 original:['Original · €'+price,'Delivery is calculated separately. You can also reserve the original or arrange monthly payments.',ship+pay+link('Buy original')],
 print:['Print enquiry','Tania will check whether a print is possible for this painting and confirm sizes and prices with you.',link('Print enquiry')],
 options:['Choose what suits you','A reservation holds the painting for an agreed time. Instalments spread the price over several months.',pay+buy],
 reserve:['Request a reservation','Please include the date you’d like me to hold the painting until. I’ll confirm the dates with you by email.',link('Reservation request')],
 monthly:['Pay in instalments',`Choose an example plan for the original, before shipping <label>Months <select onchange="document.getElementById('estimate').textContent=(${price}/this.value).toFixed(2)"><option>3</option><option selected>6</option><option>12</option></select></label>About €<span id=estimate>${(price/6).toFixed(2)}</span> a month. Tania will confirm the plan with you.`,link('Instalment plan')+ship],
 shipping:['Calculate shipping','<label>Destination <input placeholder="Country"></label><label>Postal code <input size=10></label>Postal, DHL Express and FedEx rates are pending. Entering a destination here does not send your data.',link('Shipping estimate')+buy],
 bot:['Studio assistant · Preview','Oh, hello! I really, really, REALLY want to help! I know Tania’s paintings. What caught your eye?',go('story','Tell me about this painting')+(price?ship+go('budget','It’s a bit expensive'):go('print','Is a print possible?'))+question],
 budget:['Let’s find a way','If this is the one you keep coming back to, let’s see what we can do! Tania offers instalments over up to a year. You can also ask about a print.',go('monthly','Monthly payments')+go('print','Ask about a print')+'<a class=link href="available.html">More originals</a>'],
 question:['Ask Tania','Your email will include the painting’s title. Add your question and send it when you’re ready.',link('Question')]
 }
 if(k==='story'){closePanel();jump('story');return}
 if(!price&&!['print','bot','question'].includes(k))return
 const [heading,text,actions]=options[k]
 $('#panelText').innerHTML=`<em>${heading}</em><div class=message>${text}</div><div class=actions>${actions}</div><div class=hint>Studio preview · No automatic orders, payments or messages</div>`
 $('#panel').hidden=false;jump('panel')
}
