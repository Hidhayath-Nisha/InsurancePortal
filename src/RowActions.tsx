import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from './Icon';

const actions = [
  { icon: 'eye', label: 'View Application Details' },
  { icon: 'support', label: 'Open a Customer Support Ticket' },
  { icon: 'archive', label: 'Archive' },
];

interface RowActionsProps {
  id: string;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export function RowActions({ id, open, onToggle, onClose }: RowActionsProps) {
  const panelId = useId();
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useLayoutEffect(() => {
    if (!open || !trigger.current || !panel.current) return;

    const anchor = trigger.current.getBoundingClientRect();
    const { width, height } = panel.current.getBoundingClientRect();
    setPosition({
      left: Math.max(8, anchor.right - width),
      top: anchor.bottom + height + 14 <= window.innerHeight
        ? anchor.bottom + 6
        : Math.max(8, anchor.top - height - 6),
    });
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) onClose();
    }

    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
        trigger.current?.focus();
      }
    }

    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('keydown', dismissOnEscape);
    window.addEventListener('resize', onClose);
    window.addEventListener('scroll', onClose, true);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('keydown', dismissOnEscape);
      window.removeEventListener('resize', onClose);
      window.removeEventListener('scroll', onClose, true);
    };
  }, [open, onClose]);

  return (
    <div ref={container} className="row-actions">
      <button
        ref={trigger}
        type="button"
        className="icon-button row-menu-trigger"
        aria-label={`Actions for ${id}`}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={onToggle}
      >
        <Icon name="more" />
      </button>
      {open && (
        <div ref={panel} id={panelId} className="action-panel" style={position} role="group" aria-label={`Available actions for ${id}`}>
          <div className="action-id">{id.toUpperCase()}</div>
          <ul>
            {actions.map(({ icon, label }) => (
              <li key={label}><Icon name={icon} /><span>{label}</span></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
