import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Button,
  DirectContactPanel,
  FilterToolbar,
  StatusBadge,
  WorkflowSystemMap,
} from '@sankofa/ui';
import '@sankofa/ui/styles.css';
import evidence from './data/portfolio-evidence.json';

const TEMPLATE_LIBRARY_URL = 'https://sankofa-visual-template-library.vercel.app';
const all = 'All projects';
const maturityFilters = [...new Set(evidence.map(({ maturity }) => maturity))];
const MATURITY_PILLS = [all, ...maturityFilters];

const APPLIED_COMPONENTS = [
  { id: 'button', name: 'Button', role: 'Maturity toggles & library CTAs' },
  { id: 'filter-toolbar', name: 'FilterToolbar', role: 'Live keyword search & filter bar' },
  { id: 'status-badge', name: 'StatusBadge', role: 'Project readiness indicators' },
  { id: 'workflow-system-map', name: 'WorkflowSystemMap', role: 'Interactive studio architecture map' },
  { id: 'direct-contact-panel', name: 'DirectContactPanel', role: 'Privacy-first email & WhatsApp panel' },
];

const SANKOFA_WORKFLOW_STAGES = [
  {
    id: 'discover',
    tabLabel: '01 · Understand',
    stepLabel: '01 / Understand the Ground Reality',
    status: 'Listening before coding →',
    title: 'Map what already works before changing it.',
    copy: 'Whether supporting a neighbourhood shop or multi-site field teams, we start by mapping paper records, WhatsApp habits, and low-data constraints.',
    coreTitle: 'Real Operations',
    coreNote: 'South African constraints',
    activeNodes: ['people'],
    activeSatellites: ['data-budget'],
  },
  {
    id: 'build',
    tabLabel: '02 · Compose',
    stepLabel: '02 / Compose With @sankofa/ui',
    status: 'Shared primitives →',
    title: 'Apply tested components without inheriting lock-in.',
    copy: 'Proven patterns from the Sankofa Visual Template Library give every project accessible focus control, responsive cards, and offline resilience from day one.',
    coreTitle: 'Shared Primitives',
    coreNote: 'React 19 + static HTML parity',
    activeNodes: ['people', 'architecture'],
    activeSatellites: ['data-budget', 'handover'],
  },
  {
    id: 'handover',
    tabLabel: '03 · Handover',
    stepLabel: '03 / Verify & Hand Over',
    status: 'Zero hidden traps →',
    title: 'Leave your team with clear ownership and evidence.',
    copy: 'Every release records its real operational status—live storefront, internal platform, pilot, or prototype—alongside clean code and maintainable guides.',
    coreTitle: 'Owned System',
    coreNote: 'verifiable handover',
    activeNodes: ['architecture', 'verification'],
    activeSatellites: ['handover'],
  },
];

const SANKOFA_NODES = [
  { id: 'people', index: '01', label: 'People', note: 'customers & field crews' },
  { id: 'architecture', index: '02', label: 'Primitives', note: 'reusable @sankofa/ui contracts' },
  { id: 'verification', index: '03', label: 'Proof', note: 'mobile, offline & WCAG gates' },
];

const SANKOFA_SATELLITES = [
  { id: 'data-budget', label: 'Low-data & offline aware' },
  { id: 'handover', label: 'Clean source ownership' },
];

function componentHref(id) {
  return `${TEMPLATE_LIBRARY_URL}/?component=${encodeURIComponent(id)}`;
}

function PortfolioLab({ showLab }) {
  const [search, setSearch] = useState('');
  const [selectedMaturity, setSelectedMaturity] = useState('');
  const deferredSearch = useDeferredValue(search);

  useEffect(showLab, [showLab]);

  const activePill = selectedMaturity || all;

  const handleFilterChange = useCallback(({ search: nextSearch, selectedFilter }) => {
    setSearch(nextSearch);
    setSelectedMaturity(selectedFilter);
  }, []);

  const handleReset = useCallback(() => {
    setSearch('');
    setSelectedMaturity('');
  }, []);

  const shown = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    return evidence.filter((item) => {
      const matchesMaturity = !selectedMaturity || item.maturity === selectedMaturity;
      const matchesQuery =
        !query ||
        [item.name, item.maturity, item.summary, item.templateLabel]
          .filter(Boolean)
          .some((field) => field.toLowerCase().includes(query));
      return matchesMaturity && matchesQuery;
    });
  }, [deferredSearch, selectedMaturity]);

  return (
    <div className="portfolio-lab-shell">
      <div className="portfolio-lab-header">
        <div>
          <p className="portfolio-lab-kicker">Powered by 5 live @sankofa/ui components</p>
          <h3 className="portfolio-lab-subtitle">Interactive Studio System &amp; Evidence Showcase</h3>
        </div>
        <div className="portfolio-lab-header-actions">
          <Button
            variant="primary"
            size="sm"
            onClick={() => window.open(TEMPLATE_LIBRARY_URL, '_blank', 'noopener,noreferrer')}
          >
            Open Template Library PWA ↗
          </Button>
        </div>
      </div>

      <nav className="portfolio-lab-chips" aria-label="Reusable components applied on this page">
        {APPLIED_COMPONENTS.map((comp) => (
          <a
            key={comp.id}
            href={componentHref(comp.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="portfolio-lab-chip"
          >
            <strong>{comp.name}</strong>
            <span>{comp.role} ↗</span>
          </a>
        ))}
      </nav>

      <div className="portfolio-lab-stack">
        <FilterToolbar
          placeholder="Filter Sankofa Digital ZA projects or shared primitives…"
          searchLabel="Search portfolio evidence"
          filterLabel="All maturities"
          filterAriaLabel="Filter projects by maturity"
          filterOptions={maturityFilters}
          search={search}
          selectedFilter={selectedMaturity}
          resultCount={shown.length}
          onFilterChange={handleFilterChange}
        >
          <div className="portfolio-lab-filters" role="group" aria-label="Quick maturity filter">
            {MATURITY_PILLS.map((label) => {
              const target = label === all ? '' : label;
              return (
                <Button
                  key={label}
                  className="portfolio-lab-button"
                  size="sm"
                  variant={activePill === label ? 'primary' : 'secondary'}
                  aria-pressed={activePill === label}
                  aria-controls="portfolio-lab-results"
                  onClick={() => setSelectedMaturity(target)}
                >
                  {label}
                </Button>
              );
            })}
          </div>
        </FilterToolbar>

        {shown.length > 0 ? (
          <ul id="portfolio-lab-results" className="portfolio-lab-dark-grid">
            {shown.map(({ name, maturity, tone, summary, workHref, templateId, templateLabel }) => (
              <li key={name} className="portfolio-lab-evidence-card">
                <div className="portfolio-lab-card-top">
                  <StatusBadge tone={tone || 'neutral'}>{maturity}</StatusBadge>
                </div>
                <h4>{name}</h4>
                <p>{summary}</p>
                <div className="portfolio-lab-card-links">
                  {workHref ? <a href={workHref}>Case details →</a> : null}
                  {templateId ? (
                    <a href={componentHref(templateId)} target="_blank" rel="noopener noreferrer">
                      Inspect {templateLabel} ↗
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="portfolio-lab-empty" role="status">
            <p>No Sankofa projects match your current search.</p>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleReset}
            >
              Reset project filters
            </Button>
          </div>
        )}

        <WorkflowSystemMap
          kicker="Sankofa Digital ZA Delivery Architecture"
          stages={SANKOFA_WORKFLOW_STAGES}
          nodes={SANKOFA_NODES}
          satellites={SANKOFA_SATELLITES}
          actionLabel="Inspect WorkflowSystemMap in Template Library ↗"
          actionHref={componentHref('workflow-system-map')}
        />

        <DirectContactPanel
          eyebrow="Direct Link · Powered by DirectContactPanel"
          title="Bring one workflow or storefront to Sankofa Digital ZA."
          description="Reach Ntula Otto Thoso directly via email or WhatsApp—zero tracking cookies, zero stored form submissions."
          email="sankofa.digital.studios@gmail.com"
          emailSubject="Sankofa Digital ZA — Build Using @sankofa/ui"
          whatsappNumber="+27754654865"
          whatsappText="Hello Sankofa Digital ZA, I explored the Design System showcase and would like to discuss a build."
          privacyNote="Zero tracking cookies. Direct communication stays strictly within your chosen email or WhatsApp client."
        />
      </div>
    </div>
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
