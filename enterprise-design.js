/** Distinct visual identities without changing cell occupancy or building scale. */
                                                                                                                                                                                                                        
const designs                                ={
 bakery:{accent:0xa6503a,canopy:0xe9bd71,roof:0xa56d4c,band:0xe8c79a,front:'market',fixture:'menu'},
 restaurant:{accent:0x854d39,canopy:0x657e53,roof:0x6b554b,band:0xd4a97b,front:'market',fixture:'menu'},
 supermarket:{accent:0x337a58,canopy:0xb1cf82,roof:0x657a6c,band:0xe7d192,front:'market',fixture:'display'},
 clinic:{accent:0x357e88,canopy:0xbfded8,roof:0x758a95,band:0xe4f0e8,front:'care',fixture:'medicine'},
 school:{accent:0x526e4b,canopy:0xdeb65e,roof:0x8e5c48,band:0xdac298,front:'school',fixture:'board'},
 hotel:{accent:0x69546f,canopy:0xd1ac81,roof:0x776579,band:0xdcae8f,front:'hotel',fixture:'art'},
 factory:{accent:0x596a7c,canopy:0xe3b942,roof:0x465b68,band:0xb5b5ae,front:'industrial',fixture:'rack'},
 farm:{accent:0x6f7347,canopy:0xbeb373,roof:0x9a5d47,band:0xd4b68e,front:'industrial',fixture:'rack'},
 stadium:{accent:0x2f7486,canopy:0xa2bbd4,roof:0x637888,band:0xe1bd65,front:'leisure',fixture:'display'},
 entertainment:{accent:0x6d5687,canopy:0xe0a256,roof:0x6a527c,band:0xe3bc7b,front:'leisure',fixture:'display'},
 housing:{accent:0x8a6952,canopy:0xb7c4a5,roof:0x885b47,band:0xe0cbb1,front:'home',fixture:'home'}
};
export function enterpriseDesign(s       ){return designs[s]??designs.housing }
export function facadeAnchor(cells         ,door                    ,rotation       ){const [dx,dz]=[[0,1],[1,0],[0,-1],[-1,0]][rotation]??[0,1];return cells.includes(door.x+','+door.y)?{x:door.x+.5+dx *.5,z:door.y+.5+dz *.5,rotation:rotation*Math.PI/2}:undefined}
