export const btn=(a,label,v='',on=false)=>'<button data-a="'+a+'" data-v="'+v+'" class="'+(on?'active':'')+'">'+label+'</button>',
 row=(...items)=>'<div class="tools">'+items.join('')+'</div>',
 select=(s,a,label,options)=>'<label>'+label+'<select data-a="'+a+'">'+options.map((x,i)=>'<option value="'+i+'" '+(+s[a]===i?'selected':'')+'>'+x+'</option>').join('')+'</select></label>',
 clamp=(x,l,h)=>Math.min(h,Math.max(l,x)), round=x=>Math.round(x*10)/10
