// DHL Express Worldwide, Slovakia export 2026, goods, kg and zones 1 to 9
// https://www.dhl.com/content/dam/dhl/local/sk/dhl-express/documents/pdf/service_and_rate_guide_sk_sk_2026.pdf
const dhlRates=[[0.5,61.37,85.39,101.04,109.01,134.74,143.08,154.18,159.95,181.14],[1,83.18,117.94,142.66,154.01,178.49,192.57,207.31,219.48,260.4],[1.5,98.69,133.74,169.21,182.67,207.72,225.88,242.93,260,320.5],[2,114.2,149.54,195.76,211.33,236.95,259.19,278.55,300.52,380.6],[2.5,129.71,165.34,222.31,239.99,266.18,292.5,314.17,341.04,440.7],[3,142.42,178.62,241.73,260.97,290.93,320.7,344.64,377.38,490.59],[3.5,155.13,191.9,261.15,281.95,315.68,348.9,375.11,413.72,540.48],[4,167.84,205.18,280.57,302.93,340.43,377.1,405.58,450.06,590.37],[4.5,180.55,218.46,299.99,323.91,365.18,405.3,436.05,486.4,640.26],[5,193.26,231.74,319.41,344.89,389.93,433.5,466.52,522.74,690.15],[5.5,200.94,240,328.21,354.39,403.07,449.54,483.72,542.45,715.72],[6,208.62,248.26,337.01,363.89,416.21,465.58,500.92,562.16,741.29],[6.5,216.3,256.52,345.81,373.39,429.35,481.62,518.12,581.87,766.86],[7,223.98,264.78,354.61,382.89,442.49,497.66,535.32,601.58,792.43],[7.5,231.66,273.04,363.41,392.39,455.63,513.7,552.52,621.29,818],[8,239.34,281.3,372.21,401.89,468.77,529.74,569.72,641,843.57],[8.5,247.02,289.56,381.01,411.39,481.91,545.78,586.92,660.71,869.14],[9,254.7,297.82,389.81,420.89,495.05,561.82,604.12,680.42,894.71],[9.5,262.38,306.08,398.61,430.39,508.19,577.86,621.32,700.13,920.28],[10,270.06,314.34,407.41,439.89,521.33,593.9,638.52,719.84,945.85],[11,279.86,328.02,422.23,455.79,537.85,614.92,661.16,748.92,988.35],[12,289.66,341.7,437.05,471.69,554.37,635.94,683.8,778,null]]
// Slovenská pošta ePodací hárok, 12 November 2026. BMB.1/2/3 and domestic B.3A
// https://www.posta.sk/files/6aedda44295dbc85d41b0f30/cennik-medzinarodneho-styku-od-12.-11.-2026.pdf
const postalRates=[[4.6,4.6,4.6,4.6,4.6,5,5,5,5,5],[7.5,8.5,9.5,10,11,11.5,12,13,13.5,14],[17,20,23,26,29,32,35,38,41,44],[24,25,32,40,46.5,53,59.5,66,72.5,79]]
const areas=['Slovakia','Austria|Czechia|Hungary','Germany|Poland','Belgium|France|Italy|Luxembourg|Netherlands','Bulgaria|Croatia|Cyprus|Denmark|Estonia|Finland|Greece|Ireland|Latvia|Lithuania|Malta|Portugal|Romania|Slovenia|Spain|Sweden','Switzerland|United Kingdom','Iceland|Norway|Ukraine','Canada|United States','Australia|China|India|Japan|New Zealand|Singapore|South Korea|United Arab Emirates']
const zones=Object.fromEntries(areas.flatMap((list,z)=>list.split('|').map(name=>[name,z])))
const cities={'san bruno':'United States','94066':'United States','kyiv':'Ukraine','kiev':'Ukraine','02098':'Ukraine','киев':'Ukraine','київ':'Ukraine','london':'United Kingdom','paris':'France','berlin':'Germany','prague':'Czechia','vienna':'Austria','bratislava':'Slovakia','košice':'Slovakia','budapest':'Hungary','new york':'United States','san francisco':'United States','warsaw':'Poland','lisbon':'Portugal','dublin':'Ireland','rome':'Italy','madrid':'Spain','amsterdam':'Netherlands','toronto':'Canada','sydney':'Australia','tokyo':'Japan'}
function destination(input){
 const q=' '+input.toLowerCase().replace(/u\.s\.a?\.?/g,'usa').replace(/[^\p{L}\d]+/gu,' ').trim()+' '
 const hit=word=>q.includes(' '+word.toLowerCase()+' ')
 return Object.keys(zones).find(hit)||Object.entries({...cities,usa:'United States',uk:'United Kingdom','czech republic':'Czechia',england:'United Kingdom',america:'United States',slovensko:'Slovakia',украина:'Ukraine',україна:'Ukraine'}).find(([name])=>hit(name))?.[1]||(/\bUS\b/.test(input)||q.trim()==='us'?'United States':'')
}
function estimate(art,place){
 const country=destination(place)
 if(!country||!art?.price)return ''
 const zone=zones[country], [a,b]=art.size
 const l=Math.max(a,b)+5,w=Math.min(a,b)+5,h=7
 const mass=art.kg, bulky=l+2*(w+h)>200
 const post=postalRates[!zone?0:country==='Czechia'?1:zone<7?2:3][mass-1]+(bulky?6:0)
 const row=dhlRates.find(r=>r[0]>=Math.max(mass,l*w*h/5000))
 const total=n=>'€'+n.toFixed(2)+' shipping · €'+(art.price+n).toFixed(2)+' with painting'
 const lines=[art.name+' → '+(/san bruno/i.test(place)&&country==='United States'?'San Bruno, CA 94066, ':'')+country,
 'Estimated parcel: '+l+' × '+w+' × '+h+' cm, up to '+mass+' kg']
 const days={Ukraine:'5–16',Germany:'4–9',Austria:'4–9',France:'4–9',Poland:'4–9',Spain:'4–9',Italy:'4–9',Hungary:'4–9','United Kingdom':'4–9',Switzerland:'4–13',Slovakia:'2'}
 lines.push(country==='United States'?'Slovenská pošta · service for commercial paintings unconfirmed': 'Slovenská pošta · '+total(post)+(days[country]?' · roughly '+days[country]+' working days':'')+(bulky?' · includes €6 bulky parcel allowance':''))
 if(zone&&row)lines.push('DHL Express · '+total(row[zone])+' · '+row[0]+' kg chargeable weight')
 if(zone)lines.push('FedEx · live quote required')
 lines.push('Indicative 2026 base rates only. Service, size limits and dates need confirmation. Fuel, insurance, tax and customs charges may apply.')
 return lines.join('\n\n')
}
