// Owner-labeled hats. December additions retain the supplied PNG files unchanged.
export const hatProducts = [
  // Original transparent images embedded on page 1 of CAVA's individual catalog.
  {id:'wool-espresso',shape:'Wool Cowboy',color:'Espresso',material:'Wool'},
  {id:'wool-tito',shape:'Wool Cowboy',color:'Tito',material:'Wool'},
  {id:'wool-dante',shape:'Wool Cowboy',color:'Dante',material:'Wool'},
  {id:'wool-bella',shape:'Wool Cowboy',color:'Bella',material:'Wool'},
  {id:'wool-cognac',shape:'Wool Cowboy',color:'Cognac',material:'Wool'},
  {id:'straw-ivory',shape:'Straw Cowboy',color:'Ivory',material:'Straw'},
  {id:'suede-fedora-olive',shape:'Suede Fedora',color:'Olive Green',material:'Suede'},
  {id:'suede-fedora-black',shape:'Suede Fedora',color:'Black',material:'Suede'},
  {id:'suede-cowboy-chocolate',shape:'Suede Cowboy',color:'Chocolate Brown',material:'Suede'},
  {id:'suede-cowboy-caramel',shape:'Suede Cowboy',color:'Caramel',material:'Suede'},
  {id:'suede-cowboy-black',shape:'Suede Cowboy',color:'Black',material:'Suede'},
  {id:'suede-cowboy-ivory',shape:'Suede Cowboy',color:'Ivory',material:'Suede'},
].map(product => ({...product,image:`/cava-final/${product.id}.png`}));

export const currentHatRenders = hatProducts.reduce<Record<string,Record<string,string>>>((styles,p) => {
  (styles[p.shape] ??= {})[p.color]=p.image;
  return styles;
},{});

export const isIllustration = (shape:string,color:string) =>
  shape==='Straw Cowboy' || shape==='Suede Fedora' ||
  (shape==='Wool Cowboy' && !Object.hasOwn(currentHatRenders[shape],color));
