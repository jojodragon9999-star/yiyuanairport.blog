import fs from 'node:fs'
const {slug,source:s}=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
const bins=(arr,end)=>[...end,Infinity].map((v,i)=>[isFinite(v)?'≤'+v:'>'+end[i-1],arr.filter(n=>n>(end[i-1]||0)&&n<=v).length])
const monthly=p=>p.priceCny/p.billingMonths
const r=(n,k=2)=>+n.toFixed(k)
const jobs={
'price-index':()=>bins(s.filter(p=>p.billingMonths).map(monthly),[5,10,15,20,25]),
prepayment:()=>bins(s.map(p=>p.priceCny),[80,90,99,110,120]),
'annual-cost':()=>[1,3,6,9,12].map(n=>[n,s[0].priceCny,n*s[1].priceCny,s[0].priceCny-n*s[1].priceCny]),
'budget-distribution':()=>[5,10,15,25,50,100,200].map(n=>[n,Math.max(0,...s.filter(p=>monthly(p)<=n).map(p=>p.monthlyTrafficGB))]),
packs:()=>s.map(p=>[p.brand,r(p.priceCny*5/p.totalTrafficGB),p.totalTrafficGB/5]),
'traffic-utilization':()=>[5,10,15,20,30,40,50,60].filter(n=>n<=s[0].monthlyTrafficGB).map(n=>[n,r(monthly(s[0])/n,4),r((1-n/s[0].monthlyTrafficGB)*100)]),
cost:()=>s.map(p=>[p.monthlyTrafficGB,r(monthly(p)/p.monthlyTrafficGB,4),p.brand,p.name])
}
console.log(JSON.stringify(jobs[slug]()))
