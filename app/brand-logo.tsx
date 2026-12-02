import './brand-logo.css';
import {assetPath} from './asset-path';

/** Displays the supplied logo without altering or redrawing the original artwork. */
export default function BrandLogo(){
 return <span className="cava-brand-badge"><img src={assetPath('/cava-logo-source.png')} alt="Cava Hat Bar — rope lettering and horseshoe logo" width={1206} height={2622}/></span>;
}
