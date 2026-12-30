// A coherent but distinct material palette for each playable enterprise.
                                                                                                                                               
const style=(floor                ,wall       ,trim       ,accent       ,surface                         ,label       )              =>({floor,wall,trim,accent,surface,label});
const styles                             ={
 clinic:style([0xcbd8d1,0xaecac4],0xe1ebe6,0x438a91,0x488f9e,'tile','CARE'),
 school:style([0xd3ba8e,0xc2a16e],0xeedcbb,0x588a70,0xe0ad54,'wood','LEARNING'),
 bakery:style([0xc9a678,0xe2c99f],0xf3dfba,0xa65b42,0xc67a4c,'tile','BAKERY'),
 restaurant:style([0x9f775a,0xb78c68],0xe3cfad,0x775848,0xb75b50,'wood','DINING'),
 hotel:style([0xd1b49b,0xbd997f],0xe9daca,0x75677d,0xa58aab,'wood','GUESTS'),
 supermarket:style([0xd9d9c4,0xc2c9b9],0xe6e8d8,0x658a50,0xe4ba57,'tile','MARKET'),
 farm:style([0xb4a081,0xa49378],0xd5c7ae,0x6e804e,0xd0a65e,'concrete','FARM'),
 factory:style([0xa0afa9,0xb7beb6],0xcbd1c7,0x5e7778,0xe0ad49,'concrete','WORKSHOP'),
 stadium:style([0x9db8af,0x8ca69a],0xd6e1d6,0x386b68,0xe0b15b,'rubber','SPORT'),
 entertainment:style([0xb0a3bd,0x9588a8],0xe2d8df,0x6b5d90,0xda9c55,'rubber','PLAY'),
 housing:style([0xcfa879,0xc4a074],0xe6dcc5,0x8e795a,0xc4a16c,'wood','HOME'),
 generic:style([0xd3c29f,0xcab68d],0xe5dfcc,0x557f79,0x91b7a0,'tile','SHOP')
};
export function interiorStyle(kind       ,department        )              {return styles[department==='ward'?'clinic':department==='classroom'?'school':department==='guest'?'hotel':department==='kitchen'?'bakery':kind]??styles.generic }
