import './DirectionSection.css';

const PATH = [
  {
    stage: 'Foundations',
    text: 'Harvard CS50x, CS50P and CS50AI: algorithms, C, Python, SQL and testing. My first Django apps came out of this.',
  },
  {
    stage: 'First real data',
    text: 'At FIA Academics I mapped US Department of Education APIs into a Django financial aid tool. It was my first time making messy government data usable.',
  },
  {
    stage: 'Into the cloud',
    text: 'A serverless AWS pipeline for Helsinki events, a malware-scanning upload API for a client, Linux, networking and security courses at Haaga-Helia, and earning AWS Certified Cloud Practitioner (CLF-C02).',
  },
  {
    stage: 'Now',
    text: 'At Purdie Analytics I run our n8n automation server (Docker on an Oracle Cloud VM) and build agentic AI workflows on it. Alongside that, I keep building JobApp.',
    current: true,
  },
  {
    stage: 'Next',
    text: 'The next features in JobApp and more of my own projects. Graduating December 2027.',
    next: true,
  },
];

export function DirectionSection() {
  return (
    <section className="direction" id="direction" aria-labelledby="direction-title">
      <div className="direction-intro">
        <h2 id="direction-title">Where I&apos;m Headed</h2>
        <p>
          I&apos;m still a student, and I learn best by building. I like starting from the data model and working up: decide what the data should look like,
          build the service that makes it useful, then make sure it runs reliably somewhere real.
          Backend and cloud go hand in hand for me: a service isn’t finished until it runs somewhere real.
        </p>
      </div>

      <ol className="direction-path">
        {PATH.map((item) => (
          <li
            key={item.stage}
            className={`direction-step${item.current ? ' is-current' : ''}${item.next ? ' is-next' : ''}`}
          >
            <span className="direction-stage mono">{item.stage}</span>
            <p>{item.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
