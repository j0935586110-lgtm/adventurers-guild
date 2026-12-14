// One canonical route table. Old entry links are explicit aliases, not new homepages.
export const categoryAliases=['cooperation','support','resources','events','jobs','hiring','clubs','friends','sports'];
export function guildRoute(path){
 const p=path.replace(/\/+$/,'')||'/';
 if(p==='/'||p==='/desk'||p==='/index.html')return {page:'home',section:'home'};
 if(p==='/exchange')return {page:'exchange',section:'market'};
 if(p==='/matching')return {page:'market',section:'market'};
 if(p==='/community'||/^\/community\/topic\/\d{1,8}$/.test(p))return {page:'community',section:'community'};
 if(p==='/me'||p==='/profile'||p==='/profile.html'||/^\/adventurers\/[^/]+$/.test(p))return {page:'member',section:'more'};
 if(p==='/agent'||p==='/ai')return {page:'agent',section:'more'};
 if(p==='/connect')return {page:'connect',section:'more'};
 if(p==='/import')return {page:'import',section:'more'};
 if(p==='/earn')return {page:'earn',section:'market'};
 if(p==='/services'||p==='/legacy')return {page:'services',section:'market'};
 if(p==='/works'||p==='/works.html')return {page:'works',section:'more'};
 if(p==='/about'||p==='/discover.html')return {page:'about',section:'more'};
 if(p==='/task'||p==='/task.html')return {page:'task',section:'market'};
 if(p==='/oauth/consent')return {page:'consent',section:'more'};
 if(p==='/dating'||p==='/dating.html')return {page:'unavailable',section:'market'};
 return {page:'notfound',section:'home'};
}
