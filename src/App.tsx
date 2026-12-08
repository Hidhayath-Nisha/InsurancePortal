import { useCallback, useEffect, useState } from 'react';
import { ApplicationTable, type ApplicationSort, type SortField } from './ApplicationTable';
import { applicationStatuses, expiryLabel, matchesSearch, statusLabels, type Application, type ApplicationStatus } from './applications';
import { Icon } from './Icon';

type ApplicationsResult =
  | { state: 'loading' }
  | { state: 'loaded'; applications: Application[] }
  | { state: 'error'; message: string };

const loadError = 'Could not load applications. Check that the API is running and can reach Supabase.';

export function App() {
  const [result, setResult] = useState<ApplicationsResult>({ state: 'loading' });
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [query, setQuery] = useState('');
  const [product, setProduct] = useState('');
  const [status, setStatus] = useState<ApplicationStatus | null>(null);
  const [sort, setSort] = useState<ApplicationSort>({ field: 'date', direction: 'descending' });
  const [openId, setOpenId] = useState<string | null>(null);
  const closeActions = useCallback(() => setOpenId(null), []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadApplications() {
      try {
        const response = await fetch('/api/applications', { signal: controller.signal });
        if (controller.signal.aborted) return;
        if (!response.ok) {
          setResult({
            state: 'error',
            message: response.status === 503 ? 'The applications data source is not configured.' : loadError,
          });
          return;
        }
        const applications: Application[] = await response.json();
        if (!controller.signal.aborted) setResult({ state: 'loaded', applications });
      } catch {
        if (!controller.signal.aborted) setResult({ state: 'error', message: loadError });
      }
    }

    void loadApplications();
    return () => controller.abort();
  }, [loadAttempt]);

  const applications = result.state === 'loaded' ? result.applications : [];
  const products = [...new Set(applications.map(({ product }) => product))].sort();
  const today = new Date();
  const rows = applications
    .filter((application) => (
      (!product || application.product === product) &&
      (status === null || application.status === status)
    ))
    .map((application) => ({ application, expiry: expiryLabel(application.expiryDate, today) }))
    .filter(({ application, expiry }) => matchesSearch(application, query, expiry))
    .sort((a, b) => {
      const comparison = a.application[sort.field].localeCompare(b.application[sort.field]);
      return sort.direction === 'ascending' ? comparison : -comparison;
    });

  function sortBy(field: SortField) {
    setSort((previous) => ({
      field,
      direction: previous.field === field && previous.direction === 'ascending' ? 'descending' : 'ascending',
    }));
    closeActions();
  }

  return (
    <main className="portal">
      <header className="portal-header">
        <div className="header-content">
          <h1>Application Management</h1>
          <p className="results-summary" role="status">
            {result.state === 'loading' && 'Loading applications…'}
            {result.state === 'error' && 'Applications unavailable'}
            {result.state === 'loaded' && (
              <>
                {rows.length === applications.length
                  ? `${rows.length} applications`
                  : `${rows.length} of ${applications.length} applications`}
                <span aria-hidden="true"> · </span>
                {product || 'All products'}
                <span aria-hidden="true"> · </span>
                All dates
              </>
            )}
          </p>
        </div>
        <div className="header-controls">
          <label className="select-field product-filter">
            <span>Product</span>
            <select value={product} onChange={(event) => {
              setProduct(event.target.value);
              closeActions();
            }}>
              <option value="">All Products</option>
              {products.map((productName) => <option key={productName}>{productName}</option>)}
            </select>
            <Icon name="chevron" />
          </label>
          <label className="select-field date-filter">
            <span>Date</span>
            <select disabled defaultValue="all"><option value="all">All dates</option></select>
            <Icon name="chevron" />
          </label>
          <button type="button" className="new-application" disabled>
            <Icon name="plus" />New Application
          </button>
        </div>
      </header>
      <section className="results-panel" aria-label="Application management results">
        <div className="toolbar">
          <div className="filter-controls">
            <div className="search-field">
              <Icon name="search" />
              <input
                type="search"
                aria-label="Search applications"
                placeholder="Search by name, application ID, policy number, phone…"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  closeActions();
                }}
              />
              {query && (
                <button type="button" className="icon-button clear-search" aria-label="Clear search" onClick={() => {
                  setQuery('');
                  closeActions();
                }}><Icon name="close" /></button>
              )}
            </div>
            <label className="select-field status-filter">
              <Icon name="filter" />
              <span>Status</span>
              <select value={status ?? ''} onChange={(event) => {
                const selected = applicationStatuses.find((value) => String(value) === event.target.value);
                setStatus(selected ?? null);
                closeActions();
              }}>
                <option value="">All</option>
                {applicationStatuses.map((value) => (
                  <option key={value} value={value}>{statusLabels[value]}</option>
                ))}
              </select>
              <Icon name="chevron" />
            </label>
          </div>
          <div className="table-tools">
            <button type="button" className="icon-button" aria-label="Download applications" disabled><Icon name="download" /></button>
            <button type="button" className="icon-button" aria-label="Table columns" disabled><Icon name="columns" /></button>
          </div>
        </div>
        {result.state === 'loaded' && (
          <ApplicationTable
            rows={rows}
            sort={sort}
            onSort={sortBy}
            openId={openId}
            onToggleActions={(id) => setOpenId((previous) => previous === id ? null : id)}
            onCloseActions={closeActions}
          />
        )}
        {result.state === 'error' && (
          <div className="load-error">
            <p role="alert">{result.message}</p>
            <button type="button" onClick={() => {
              setResult({ state: 'loading' });
              setLoadAttempt((previous) => previous + 1);
            }}>Retry</button>
          </div>
        )}
      </section>
    </main>
  );
}
