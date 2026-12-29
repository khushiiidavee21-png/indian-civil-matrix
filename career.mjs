// A game rubric. The contract, budget and deadline use independent criteria.
export function satisfaction(review,elapsed,due,approval){
 const quality=review.checks?review.passed/review.checks:0
 const punctual=elapsed<=due
 return Math.round(70*quality+15*Number(punctual)+15*Number(approval))
}
export function record(docs,job,titles){
 const wins=docs.filter(x=>x.n&&x.awarded&&!x.practice)
 const money=wins.reduce((a,x)=>a+(x.generated||job(x.n)).fee,0)
 const rep=wins.length?Math.round(wins.reduce((a,x)=>a+(x.bestRating??x.awarded),0)/wins.length):0
 const badges=[]
 if(wins.length)badges.push('First commission')
 if(wins.some(x=>x.request))badges.push('Change order delivered')
 if(wins.some(x=>x.n===20))badges.push('Township drafter')
 if(wins.some(x=>x.generated))badges.push('Independent contract')
 return {wins,money,rep,badges,title:titles[Math.min(5,Math.floor(wins.length/4))],unlocked:new Set(wins.filter(x=>x.n<=20).map(x=>x.n)).size===20}
}
