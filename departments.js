                                         
                                            
export const DEPARTMENTS={
 ward:{label:'Treatment ward',kit:['bed','bed','sink','seat','wardrobe']},
 classroom:{label:'Classroom',kit:['table','table','seat','seat','shelf']},
 guest:{label:'Guest rooms',kit:['bed','bed','sink','wardrobe','lamp']},
 dining:{label:'Dining room',kit:['table','table','seat','seat','plant']},
 production:{label:'Production workshop',kit:['machine','machine','storage','crate','sink']},
 kitchen:{label:'Kitchen',kit:['kitchen','fridge','sink','shelf']},
 showroom:{label:'Showroom',kit:['shelf','shelf','seat','register','plant']},
 lounge:{label:'Staff / visitor lounge',kit:['sofa','seat','table','sink','plant']},
 storage:{label:'Stockroom',kit:['storage','storage','crate','shelf']}
}                                                       ;
                                                
export function departmentOptions(b         )             {const primary           =b.specialty==='clinic'?'ward':b.specialty==='school'?'classroom':b.specialty==='hotel'?'guest':b.specialty==='restaurant'?'dining':b.sector==='food'?'kitchen':b.sector==='supply'?'production':b.specialty==='stadium'||b.specialty==='entertainment'?'lounge':'showroom';return [...new Set            ([primary,'lounge','storage'])]}
