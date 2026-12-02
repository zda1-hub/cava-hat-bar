// Owner-labeled hats. December additions retain the supplied PNG files unchanged.
export const hatProducts = [
  {id:'wool-brown',shape:'Wool Cowboy',color:'Brown',material:'Wool'},
  {id:'wool-ivory',shape:'Wool Cowboy',color:'Ivory',material:'Wool'},
  {id:'straw-ivory',shape:'Straw Cowboy',color:'Ivory',material:'Straw'},
  {id:'suede-fedora-olive',shape:'Suede Fedora',color:'Olive Green',material:'Suede'},
  {id:'suede-fedora-black',shape:'Suede Fedora',color:'Black',material:'Suede'},
  {id:'suede-sonoran-beige',shape:'Suede Sonoran',color:'Beige',material:'Suede'},
  {id:'suede-sonoran-brown',shape:'Suede Sonoran',color:'Brown',material:'Suede'},
  {id:'suede-cowboy-chocolate',shape:'Suede Cowboy',color:'Chocolate Brown',material:'Suede'},
  {id:'suede-cowboy-caramel',shape:'Suede Cowboy',color:'Caramel',material:'Suede'},
  {id:'suede-cowboy-black',shape:'Suede Cowboy',color:'Black',material:'Suede'},
  {id:'suede-cowboy-ivory',shape:'Suede Cowboy',color:'Ivory',material:'Suede'},
].map(product => ({...product,image:`/cava-final/${product.id}.png`}));

export const currentHatRenders = hatProducts.reduce<Record<string,Record<string,string>>>((styles,p) => {
  (styles[p.shape] ??= {})[p.color]=p.image;
  return styles;
},{});
