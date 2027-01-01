/** Original modular exterior vocabulary. All projections remain within a narrow wall envelope. */
export function edgeDetail(style       ,row       ,col       ,side       ,window        ,door        ){
 const seed=(row*13+col*7+side*3)%5;
 return {stone:style==='heritage'||style==='garden',brick:style==='brickworks',shade:style==='modern'?0x83959a:style==='artdeco'?0xb99d73:style==='garden'?0x7b946f:0x8c7460,
  frame:style==='modern'?0x566f78:0xe8dec7,roof:style==='garden'?0x688074:style==='modern'?0x68777b:0x8b6e58,
  planter:window&&!door&&style==='garden'&&seed%2===0,downspout:!door&&seed===0,awning:door&&['heritage','garden','artdeco'].includes(style),seed};
}
