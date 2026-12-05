import React, { useState, useRef, useEffect, useCallback } from 'react';
import styled, { keyframes } from 'styled-components';

const popIn = keyframes`
  from { opacity: 0; transform: translateY(4px) scale(0.96); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
`;

const Wrapper = styled.span`
  position: relative;
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
`;

const Button = styled.button`
  min-inline-size: 24px;
  min-block-size: ${({ $sm }) => ($sm ? '30px' : '36px')};
  padding: ${({ $sm }) => ($sm ? '5px 11px' : '8px 15px')};
  border-radius: 8px;
  font-family: 'Space Mono', monospace;
  font-size: ${({ $sm }) => ($sm ? '0.66rem' : '0.72rem')};
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  white-space: nowrap;
  transition: all 0.2s ease;

  border: 1px solid ${({ $accent }) => `${$accent}45`};
  background: ${({ $accent }) => `${$accent}14`};
  color: ${({ $accent }) => $accent};

  &:hover {
    border-color: ${({ $accent }) => `${$accent}85`};
    background: ${({ $accent }) => `${$accent}24`};
    transform: translateY(-1px);
  }

  &[data-copied] {
    border-color: rgba(16, 217, 168, 0.7);
    background: rgba(16, 217, 168, 0.16);
    color: #10d9a8;
  }

  &[data-failed] {
    border-color: rgba(244, 63, 94, 0.7);
    background: rgba(244, 63, 94, 0.16);
    color: #f43f5e;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: opacity 0.15s ease;
    &:hover { transform: none; }
  }
`;

// Status bubble lives outside the button so screen readers announce role="status" reliably.
// Hidden via opacity (never display:none or visibility:hidden) so it stays in the accessibility tree.
const StatusBubble = styled.span`
  position: absolute;
  inset-block-end: calc(100% + 6px);
  inset-inline-start: 50%;
  transform: translateX(-50%);
  padding: 4px 9px;
  border-radius: 6px;
  font-family: 'Space Mono', monospace;
  font-size: 0.62rem;
  font-weight: 700;
  white-space: nowrap;
  pointer-events: none;
  z-index: 20;
  background: ${({ $failed }) => ($failed ? 'rgba(127, 29, 29, 0.96)' : 'rgba(6, 78, 59, 0.96)')};
  border: 1px solid ${({ $failed }) => ($failed ? 'rgba(244, 63, 94, 0.55)' : 'rgba(16, 217, 168, 0.55)')};
  color: #ffffff;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  transition: opacity 0.16s ease;
  animation: ${({ $visible }) => ($visible ? popIn : 'none')} 0.18s ease;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

let lastAnnouncement = '';

function legacyCopy(text) {
  const previousFocus = document.activeElement;
  const field = Object.assign(document.createElement('textarea'), { value: text });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    field.remove();
    previousFocus?.focus?.({ preventScroll: true });
  }
}

const CopyButton = ({
  text,
  label = 'Copy Link',
  copiedLabel = 'Copied',
  ariaLabel,
  accent = '#22d3ee',
  sm = false,
  onClickStopPropagation = false,
}) => {
  const [status, setStatus] = useState(null); // null | 'copied' | 'failed'
  const [liveText, setLiveText] = useState('');
  const timerRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const report = useCallback((ok) => {
    clearTimeout(timerRef.current);
    cancelAnimationFrame(rafRef.current);
    setLiveText('');
    setStatus(ok ? 'copied' : 'failed');

    let message = ok ? 'Copied' : 'Copy failed';
    if (message === lastAnnouncement) message += '\u00A0';
    lastAnnouncement = message;

    rafRef.current = requestAnimationFrame(() => {
      setLiveText(message);
    });

    timerRef.current = setTimeout(() => {
      setStatus(null);
      setLiveText('');
    }, 2000);
  }, []);

  const handleCopy = async (e) => {
    if (onClickStopPropagation) e.stopPropagation();
    if (!text) {
      report(false);
      return;
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else if (!legacyCopy(text)) {
        throw new Error('Copy failed');
      }
      report(true);
    } catch {
      try {
        if (legacyCopy(text)) {
          report(true);
        } else {
          report(false);
        }
      } catch {
        report(false);
      }
    }
  };

  const displayLabel =
    status === 'copied' ? `✓ ${copiedLabel}` : status === 'failed' ? 'Copy failed' : label;

  return (
    <Wrapper>
      <Button
        type="button"
        $accent={accent}
        $sm={sm}
        data-copied={status === 'copied' ? '' : undefined}
        data-failed={status === 'failed' ? '' : undefined}
        aria-label={ariaLabel}
        onClick={handleCopy}
      >
        <span aria-hidden="true">
          {status === 'copied' ? '' : '⧉ '}
        </span>
        {displayLabel}
      </Button>
      <StatusBubble role="status" $visible={Boolean(liveText)} $failed={status === 'failed'}>
        {liveText}
      </StatusBubble>
    </Wrapper>
  );
};

export default CopyButton;
