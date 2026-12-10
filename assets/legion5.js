/* One army record per character; old fields are compatibility projections. */
(()=>{'use strict';
const ids=['blade','bow','shield','horse','heal'],legacy={blade:'blade',bow:'ranger',shield:'bulwark',horse:'horse',heal:'heal'},regions={blade:2,bow:1,shield:0,horse:3,heal:1};
const names={blade:['見習刀兵','精銳刀兵','破陣刀將','晨曦劍衛','星刃統領','聖光劍將','星穹劍聖'],bow:['見習弓手','精銳弓手','穿林射手','追星遊俠','星羽神射','極光神射','星穹箭聖'],shield:['見習盾衛','精銳盾衛','堅壁守衛','晨曦重衛','星盾統領','聖壁守將','星穹盾聖'],horse:['見習騎兵','精銳騎兵','疾風騎士','奔雷騎士','星馳統領','聖輝騎士','星穹騎聖'],heal:['見習療癒師','星光療癒師','星泉祭司','月華祭司','星鈴賢者','聖泉賢者','星穹大賢者']};
const canonical=id=>({ranger:'bow',bulwark:'shield'})[id]||id,tier=n=>Math.min(6,Math.floor(n/5)),copy=x=>JSON.parse(JSON.stringify(x));
function valid(r){return r&&Number.isInteger(r.level)&&r.level>=1&&r.level<=30&&Number.isFinite(r.xp)&&r.xp>=0;}
function ensure(c,previous){c.troops??={};if(!c.army5){c.army5={version:1,troops:{}};for(const id of ids){const old=Math.max(0,Math.min(5,c.troops[legacy[id]]||0)),lv=old?old*5:1,prior=previous?.[id];c.army5.troops[id]=valid(prior)&&prior.level>=lv?copy(prior):{level:lv,xp:0};}}if(previous&&!c.army5.importedTactics5){for(const id of ids){const p=previous[id],r=c.army5.troops[id];if(valid(p)&&(p.level>r.level||p.level===r.level&&p.xp>r.xp))c.army5.troops[id]=copy(p);}c.army5.importedTactics5=true;}for(const id of ids)if(!valid(c.army5.troops[id]))throw Error('五兵種成長資料不正確');project(c);return c.army5;}
function project(c){for(const id of ids)c.troops[legacy[id]]=Math.min(5,tier(c.army5.troops[id].level));return c;}
function add(r,n){if(r.level>=30)return;r.xp+=n;while(r.level<30&&r.xp>=30+r.level*5&&(r.level+1)%5!==0){r.xp-=30+r.level*5;r.level++;}}
function earn(c,formation,n){const a=ensure(c);for(const id of new Set(formation.map(canonical)))if(a.troops[id])add(a.troops[id],n);project(c);}
function cost(c,id){const r=ensure(c).troops[canonical(id)],next=r.level+1,amount=5+Math.ceil(next/5)*3;return{need:30+r.level*5,boundary:next%5===0,amount,gold:amount*3,rare:Math.ceil(next/5)*5>=20?1:0,region:regions[canonical(id)]};}
function upgrade(p,id,regionIds){id=canonical(id);const r=ensure(p.campaign).troops[id],v=cost(p.campaign,id);if(r.level>=30)throw Error('已達 Lv.30');if(r.xp<v.need)throw Error('出戰累積經驗：'+r.xp+'／'+v.need);if(v.boundary){const region=regionIds[v.region];if(p.gold<v.gold||p.campaign.materials[region]<v.amount||p.campaign.rare<v.rare)throw Error('晉階材料不足，請查看材料來源');p.gold-=v.gold;p.campaign.materials[region]-=v.amount;p.campaign.rare-=v.rare;}r.xp-=v.need;r.level++;add(r,0);project(p.campaign);return r;}
function accept(c,troops){for(const id of ids)if(!valid(troops[id]))throw Error('五兵種資料不正確');ensure(c);c.army5.troops=copy(troops);c.army5.importedTactics5=true;project(c);}
function counter(a,b,charged=false){a=canonical(a);b=canonical(b);return ({shield:'bow',bow:'blade',blade:'horse'})[a]===b||a==='horse'&&b==='shield'&&charged?1.25:1;}
globalThis.Legion5={version:5,ids,legacy,regions,names,canonical,tier,valid,ensure,project,earn,add,cost,upgrade,accept,counter};
})();
