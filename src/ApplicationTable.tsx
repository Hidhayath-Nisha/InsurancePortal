import { ApplicationStatus, emptyValue, formatDate, formatMoney, statusLabels, type Application } from './applications';
import { Icon } from './Icon';
import { RowActions } from './RowActions';

export type SortField = 'id' | 'date';

export interface ApplicationSort {
  field: SortField;
  direction: 'ascending' | 'descending';
}

export interface ApplicationRow {
  application: Application;
  expiry: string;
}

interface ApplicationTableProps {
  rows: readonly ApplicationRow[];
  sort: ApplicationSort;
  onSort: (field: SortField) => void;
  openId: string | null;
  onToggleActions: (id: string) => void;
  onCloseActions: () => void;
}

export function ApplicationTable({
  rows, sort, onSort, openId, onToggleActions, onCloseActions,
}: ApplicationTableProps) {
  function sortHeader(field: SortField, label: string) {
    const direction = sort.field === field ? sort.direction : undefined;
    const icon = direction === 'ascending' ? 'up' : direction === 'descending' ? 'down' : 'sort';
    return (
      <th scope="col" aria-sort={direction}>
        <button className="sort-button" type="button" onClick={() => onSort(field)}>
          {label}<Icon name={icon} />
        </button>
      </th>
    );
  }

  return (
    <div className="table-scroll" role="region" aria-label="Application results" tabIndex={0}>
      <table aria-label="Applications">
        <thead>
          <tr>
            {sortHeader('id', 'Application ID')}
            {sortHeader('date', 'Date')}
            <th scope="col">Expires in</th>
            <th scope="col">Owner / Insured</th>
            <th scope="col">Product</th>
            <th scope="col">Status</th>
            <th scope="col">Term</th>
            <th scope="col">Coverage</th>
            <th scope="col">Premium</th>
            <th scope="col">Policy #</th>
            <th scope="col">Current RUW status</th>
            <th scope="col" className="actions-heading">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ application, expiry }) => (
            <tr key={application.id}>
              <th scope="row" className="application-id">{application.id}</th>
              <td className="numeric"><time dateTime={application.date}>{formatDate(application.date)}</time></td>
              <td className={expiry === 'Expired' ? 'expired' : undefined}>{expiry}</td>
              <td>{application.owner ?? emptyValue}</td>
              <td className="product-cell">{application.product}</td>
              <td><span className={`status-pill status-${application.status}`}>{statusLabels[application.status]}</span></td>
              <td>{application.term === null ? emptyValue : `${application.term} mo`}</td>
              <td className="numeric">{formatMoney(application.coverage)}</td>
              <td className="numeric">{formatMoney(application.premium)}</td>
              <td>{application.policy ?? emptyValue}</td>
              <td>{application.underwritingStatus ?? emptyValue}</td>
              <td>
                <div className="action-cell">
                  {application.status === ApplicationStatus.QuoteStarted &&
                    application.owner && expiry !== 'Expired' && expiry !== emptyValue && (
                      <button type="button" className="resume" disabled>Resume</button>
                    )}
                  <RowActions
                    id={application.id}
                    open={openId === application.id}
                    onToggle={() => onToggleActions(application.id)}
                    onClose={onCloseActions}
                  />
                </div>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td className="empty-state" colSpan={12}>No applications match your filters.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
