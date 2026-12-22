// Demo data + localStorage store. TODO(backend): replace load/save with API calls (see config.js).
const Store={
 load(k,def){try{return JSON.parse(localStorage.getItem('nf_'+k))||def}catch(e){return def}},
 save(k,v){localStorage.setItem('nf_'+k,JSON.stringify(v));return v}
};
const DEMO={meds:[{id:1,name:"Medication A",dose:"1 tablet",time:"08:00",freq:"daily",taken:false},{id:2,name:"Medication B",dose:"5 ml",time:"14:00",freq:"daily",taken:false},{id:3,name:"Medication C",dose:"1 tablet",time:"20:00",freq:"daily",taken:false}],
 routine:[{id:1,name:"Morning walk",time:"07:00",done:false},{id:2,name:"Breakfast",time:"08:30",done:false},{id:3,name:"Lunch",time:"13:00",done:false},{id:4,name:"Rest",time:"15:00",done:false},{id:5,name:"Evening activity",time:"18:00",done:false}],
 weekly:[60,75,50,90,80,70,85]};
