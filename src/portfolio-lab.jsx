import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button } from '@sankofa/ui';
import '@sankofa/ui/styles.css';
import evidence from './data/portfolio-evidence.json';

const all = 'All projects';
const filters = [all, ...new Set(evidence.map(({ maturity }) => maturity))];

function PortfolioLab({ showLab }) {
  const [filter, setFilter] = useState(all);
  const shown = filter === all ? evidence : evidence.filter(({ maturity }) => maturity === filter);
  useEffect(showLab, [showLab]);

  return (
    <>
      <div className="portfolio-lab-filters" role="group" aria-label="Project maturity">
        {filters.map((label) => (
          <Button
            key={label}
            className="portfolio-lab-button"
            variant={label === filter ? 'primary' : 'secondary'}
            aria-pressed={label === filter}
            aria-controls="portfolio-lab-results"
            onClick={() => setFilter(label)}
          >
            {label}
          </Button>
        ))}
      </div>
      <p role="status">Showing {shown.length} {shown.length === 1 ? 'project' : 'projects'}</p>
      <ul id="portfolio-lab-results" className="portfolio-lab-cards">
        {shown.map(({ name, maturity, summary }) => (
          <li key={name}>
            <p className="portfolio-lab-maturity">{maturity}</p>
            <h3>{name}</h3>
            <p>{summary}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

const mount = document.getElementById('portfolio-lab-mount');
const fallback = document.getElementById('portfolio-lab-fallback');
if (mount && fallback) {
  const showLab = () => {
    fallback.hidden = true;
    mount.hidden = false;
  };
  createRoot(mount).render(<PortfolioLab showLab={showLab} />);
}
