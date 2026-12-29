import {woolSizeGuide} from './hat-sizes';

export default function HatSizeGuide() {
  return <div className="cava-fit-guide">
    <table aria-label="Wool Cowboy size guide">
      <thead>
        <tr><th scope="col">Size</th><th scope="col">US hat size</th><th scope="col">Head (cm)</th></tr>
      </thead>
      <tbody>
        {woolSizeGuide.map(({size, fitted, centimeters}) =>
          <tr key={fitted}><td>{size}</td><th scope="row">{fitted}</th><td>{centimeters}</td></tr>
        )}
      </tbody>
    </table>
    <p>Measure around the widest part of your head, just above your ears. Keep the tape snug without pulling it tight.</p>
  </div>;
}
