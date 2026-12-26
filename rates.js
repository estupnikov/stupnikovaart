// Slovenská pošta ePodací hárok, 12 November 2026. BMB.1/2/3 and domestic B.3A
// https://www.posta.sk/files/6aedda44295dbc85d41b0f30/cennik-medzinarodneho-styku-od-12.-11.-2026.pdf
const postalRates=[[4.6,4.6,4.6,4.6,4.6,5,5,5,5,5],[7.5,8.5,9.5,10,11,11.5,12,13,13.5,14],[17,20,23,26,29,32,35,38,41,44],[24,25,32,40,46.5,53,59.5,66,72.5,79]]
const areas=['Slovakia','Austria|Czechia|Hungary','Germany|Poland','Belgium|France|Italy|Luxembourg|Netherlands','Bulgaria|Croatia|Cyprus|Denmark|Estonia|Finland|Greece|Ireland|Latvia|Lithuania|Malta|Portugal|Romania|Slovenia|Spain|Sweden','Switzerland|United Kingdom','Iceland|Norway|Ukraine','Canada|United States','Australia|China|India|Japan|New Zealand|Singapore|South Korea|United Arab Emirates']
const zones=Object.fromEntries(areas.flatMap((list,z)=>list.split('|').map(name=>[name,z])))
// FedEx Slovakia, International Priority, outbound, own packaging, 4 January 2027.
// https://www.fedex.com/content/dam/fedex/international/rates/new-offer-rates-international-sk-sk.pdf
const fedEU={"1":[138.19,133.01,175.76,180.77,310.76,146.31],"2":[159.45,149.07,213.12,219.21,335.38,163.97],"3":[183.5,169.95,248.31,255.42,372.47,186.93],"4":[210.34,195.65,281.33,289.4,422.03,215.19],"5":[237.18,221.35,314.35,323.38,471.59,243.45],"6":[252.38,242.53,338.93,348.68,508.43,266.75],"7":[267.58,263.71,363.51,373.98,545.27,290.05],"8":[282.78,284.89,388.09,399.28,582.11,313.35],"9":[297.98,306.07,412.67,424.58,618.95,336.65],"10":[313.18,327.25,437.25,449.88,655.79,359.95],"0.5":[127.56,124.98,157.08,161.55,298.45,137.48],"1.5":[148.82,141.04,194.44,199.99,323.07,155.14],"2.5":[170.08,157.1,231.8,238.43,347.69,172.8],"3.5":[196.92,182.8,264.82,272.41,397.25,201.06],"4.5":[223.76,208.5,297.84,306.39,446.81,229.32],"5.5":[244.78,231.94,326.64,336.03,490.01,255.1],"6.5":[259.98,253.12,351.22,361.33,526.85,278.4],"7.5":[275.18,274.3,375.8,386.63,563.69,301.7],"8.5":[290.38,295.48,400.38,411.93,600.53,325],"9.5":[305.58,316.66,424.96,437.23,637.37,348.3]}
const fedWorld={"1":[183.12,210.19,215.5,217.91,234.32,204.38,219.94,210.19],"2":[219.26,252.53,263.2,267.17,286.72,245.56,269.68,252.53],"3":[253.8,291.91,309.85,319.25,343.55,283.85,322.26,291.91],"4":[286.74,328.33,355.45,374.15,404.81,319.25,377.68,328.33],"5":[319.68,364.75,401.05,429.05,466.07,354.65,433.1,364.75],"6":[351.24,400.31,440.41,472.35,512.93,389.23,476.8,400.31],"7":[382.8,435.87,479.77,515.65,559.79,423.81,520.5,435.87],"8":[414.36,471.43,519.13,558.95,606.65,458.39,564.2,471.43],"9":[445.92,506.99,558.49,602.25,653.51,492.97,607.9,506.99],"10":[477.48,542.55,597.85,645.55,700.37,527.55,651.6,542.55],"0.5":[165.05,189.02,191.65,193.28,208.12,183.79,195.07,189.02],"1.5":[201.19,231.36,239.35,242.54,260.52,224.97,244.81,231.36],"2.5":[237.33,273.7,287.05,291.8,312.92,266.15,294.55,273.7],"3.5":[270.27,310.12,332.65,346.7,374.18,301.55,349.97,310.12],"4.5":[303.21,346.54,378.25,401.6,435.44,336.95,405.39,346.54],"5.5":[335.46,382.53,420.73,450.7,489.5,371.94,454.95,382.53],"6.5":[367.02,418.09,460.09,494,536.36,406.52,498.65,418.09],"7.5":[398.58,453.65,499.45,537.3,583.22,441.1,542.35,453.65],"8.5":[430.14,489.21,538.81,580.6,630.08,475.68,586.05,489.21],"9.5":[461.7,524.77,578.17,623.9,676.94,510.26,629.75,524.77]}
fedEU[10.5]=fedEU[10].map((v,i)=>v+[6.91,7.60,8.61,8.86,12.93,8.36][i])
fedWorld[10.5]=fedWorld[10].map((v,i)=>v+[10.99,14.11,15.54,16.56,18.36,13.03,18.34,13.42][i])
const fedZones=['Austria|Czechia|Hungary|Poland','Belgium|France|Germany|Italy|Luxembourg|Netherlands|Spain','Bulgaria|Croatia|Denmark|Estonia|Finland|Greece|Ireland|Latvia|Lithuania|Portugal|Romania|Slovenia|Sweden','Norway|Switzerland|Ukraine','Cyprus|Iceland|Malta','United Kingdom','Canada|United States','South Korea','India|United Arab Emirates','','','China','Australia|New Zealand','Japan|Singapore']
// Published Slovakia export rates, 4 January 2027, IE zone A/H, own packaging.
const usEconomy=[0,126.96,139.72,152.48,165.24,178,190.76,203.52,216.28,229.04,241.8,247.83,253.86,259.89,265.92,271.95,277.98,284.01,290.04,296.07,302.10,307.57]
function estimate(art,country){
 if(!Object.hasOwn(zones,country)||!art?.price)return []
 const zone=zones[country], [a,b]=art.size
 const l=Math.max(a,b)+5,w=Math.min(a,b)+5,h=7
 const mass=art.kg, bulky=l+2*(w+h)>200
 const post=postalRates[!zone?0:country==='Czechia'?1:zone<7?2:3][mass-1]+(bulky?6:0)
 const days={Ukraine:'5–16',Germany:'4–9',Austria:'4–9',France:'4–9',Poland:'4–9',Spain:'4–9',Italy:'4–9',Hungary:'4–9','United Kingdom':'4–9',Switzerland:'4–13',Slovakia:'2'}
 const insurance=zone&&art.price<=1000?(art.price<=500?2:2.8):null
 const choices=[]
 if(country!=='United States'){
  const details=insurance?'Includes €'+insurance.toFixed(2)+' for insurance if eligible.':'Full cover needs a separate quote.'
  choices.push({name:'Slovenská pošta',amount:post+(insurance||0),note:(days[country]?'About '+days[country]+' working days. ':'Transit time on request. ')+details})
 }
 const i=fedZones.findIndex(group=>group.split('|').includes(country))
 const kg=Math.ceil(2*Math.max(mass,l*w*h/5000))/2
 const rate=i<6?fedEU[kg]?.[i]:fedWorld[kg]?.[i-6]
 if(country==='United States'&&usEconomy[kg*2])choices.push({name:'FedEx International Economy',amount:usEconomy[kg*2],note:'Base rate from 4 Jan 2027. Insurance, fuel and other surcharges extra. Typically 2–5 working days, depending on postal codes.'})
 if(rate)choices.push({name:'FedEx International Priority',amount:rate,note:'Base rate from 4 Jan 2027. Typically '+(country==='United States'?'2–3':'1–3')+' working days where available. Insurance, fuel and other surcharges extra.'})
 return choices
}
