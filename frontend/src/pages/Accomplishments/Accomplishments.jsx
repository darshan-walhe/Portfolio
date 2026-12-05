import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import styled, { keyframes } from 'styled-components';
import {
  getAllAccomplishments,
  getAccomplishmentImageUrl,
  getCertificateShareUrl,
} from '../../Services/Api';
import CopyButton from '../../components/CopyButton';

// ── Animations ──────────────────────────────────────────────
const fadeInUp = keyframes`
  from { opacity: 0; transform: translateY(30px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const shimmer = keyframes`
  0%   { background-position: -200% center; }
  100% { background-position:  200% center; }
`;

const pulse = keyframes`
  0%, 100% { opacity: 0.4; }
  50%       { opacity: 0.8; }
`;

const dialogIn = keyframes`
  from { opacity: 0; transform: scale(0.94) translateY(16px); }
  to   { opacity: 1; transform: scale(1)    translateY(0); }
`;

// ── Layout ───────────────────────────────────────────────────
const AccomplishmentsContainer = styled.section`
  width: 100%;
  min-height: 100vh;
  background: linear-gradient(180deg, #040d1a 0%, #071428 50%, #040d1a 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 100px 40px;
  scroll-margin-top: 80px;

  @media (max-width: 768px) {
    padding: 80px 20px;
  }
`;

const Inner = styled.div`
  max-width: 1100px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 42px;
  animation: ${fadeInUp} 0.8s ease forwards;
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
`;

const SectionTag = styled.p`
  font-family: 'Space Mono', monospace;
  font-size: 0.75rem;
  color: #22d3ee;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  margin-bottom: 12px;
  font-weight: 500;
`;

const SectionTitle = styled.h2`
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 800;
  color: white;
  letter-spacing: -0.02em;

  span {
    background: linear-gradient(135deg, #22d3ee, #7b2fff);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
`;

const SectionSubtitle = styled.p`
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.45);
  max-width: 560px;
  margin-top: 10px;
  line-height: 1.7;
`;

const StatsStrip = styled.div`
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
`;

const StatPill = styled.div`
  padding: 10px 16px;
  border-radius: 12px;
  background: rgba(10, 26, 46, 0.65);
  border: 1px solid rgba(34, 211, 238, 0.14);
  display: flex;
  flex-direction: column;
  min-inline-size: 92px;

  .val {
    font-size: 1.25rem;
    font-weight: 800;
    color: white;
    line-height: 1.1;
  }

  .lbl {
    font-family: 'Space Mono', monospace;
    font-size: 0.62rem;
    color: rgba(255, 255, 255, 0.4);
    text-transform: uppercase;
    letter-spacing: 0.1em;
    margin-top: 4px;
  }
`;

// ── Filter Controls ──────────────────────────────────────────
const FilterRow = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  flex-wrap: balance;
`;

const FilterBtn = styled.button`
  position: relative;
  min-block-size: 36px;
  padding: 8px 18px;
  border-radius: 10px;
  font-size: 0.72rem;
  font-family: 'Space Mono', monospace;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid ${({ $active }) => ($active ? '#22d3ee' : 'rgba(255,255,255,0.12)')};
  background: ${({ $active }) => ($active ? 'rgba(34,211,238,0.14)' : 'transparent')};
  color: ${({ $active }) => ($active ? '#22d3ee' : 'rgba(255,255,255,0.5)')};
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 7px;

  &::after {
    content: '';
    position: absolute;
    inset: auto 12px -1px;
    border-block-end: ${({ $active }) => ($active ? '2px solid #22d3ee' : '2px solid transparent')};
    transition: border-color 0.25s ease;
  }

  &:hover {
    border-color: #22d3ee;
    color: #22d3ee;
    background: rgba(34, 211, 238, 0.1);
    transform: translateY(-1px);
  }
`;

const FilterCount = styled.span`
  font-size: 0.64rem;
  padding: 1px 6px;
  border-radius: 999px;
  background: ${({ $active }) => ($active ? 'rgba(34,211,238,0.22)' : 'rgba(255,255,255,0.06)')};
  color: ${({ $active }) => ($active ? '#22d3ee' : 'rgba(255,255,255,0.45)')};
`;

// ── Grid & Cards ─────────────────────────────────────────────
const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
  gap: 20px;
  animation: ${fadeInUp} 0.5s ease forwards;

  @media (max-width: 400px) {
    grid-template-columns: 1fr;
  }
`;

const Card = styled.article`
  background: rgba(10, 26, 46, 0.72);
  border: 1px solid ${({ $accent, $featured }) =>
    $featured ? `${$accent}55` : `${$accent}26`};
  border-radius: 14px;
  overflow: clip;
  position: relative;
  display: flex;
  flex-direction: column;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.3s ease, box-shadow 0.3s ease;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, ${({ $accent }) => `${$accent}14`}, transparent 60%);
    opacity: 0;
    transition: opacity 0.3s ease;
    pointer-events: none;
  }

  &:hover {
    border-color: ${({ $accent }) => `${$accent}66`};
    box-shadow: 0 10px 30px ${({ $accent }) => `${$accent}18`};
    transform: translateY(-4px);
  }

  &:hover::before {
    opacity: 1;
  }
`;

const ThumbTrigger = styled.button`
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  border: none;
  padding: 0;
  margin: 0;
  position: relative;
  overflow: hidden;
  background: rgba(4, 13, 26, 0.85);
  cursor: pointer;
  text-align: left;

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.45s cubic-bezier(0.4, 0, 0.2, 1);
  }

  ${Card}:hover & img {
    transform: scale(1.05);
  }
`;

const PlaceholderStage = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 18px;
  background:
    radial-gradient(circle at 50% 35%, ${({ $accent }) => `${$accent}20`}, transparent 68%),
    linear-gradient(135deg, rgba(4, 13, 26, 0.95), rgba(10, 26, 46, 0.9));
`;

const PlaceholderIcon = styled.span`
  font-size: 2.3rem;
  line-height: 1;
  filter: drop-shadow(0 6px 16px rgba(0, 0, 0, 0.45));
`;

const PlaceholderIssuer = styled.span`
  font-family: 'Space Mono', monospace;
  font-size: 0.65rem;
  color: rgba(255, 255, 255, 0.42);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  text-align: center;
  max-width: 90%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const AchievementBadge = styled.span`
  position: absolute;
  top: 10px;
  left: 10px;
  font-size: 0.62rem;
  font-family: 'Space Mono', monospace;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 6px;
  color: #ffffff;
  background: rgba(4, 13, 26, 0.78);
  backdrop-filter: blur(8px);
  border: 1px solid ${({ $accent }) => `${$accent}55`};
  letter-spacing: 0.06em;
  text-transform: uppercase;
`;

const FeaturedChip = styled.span`
  position: absolute;
  top: 10px;
  right: 10px;
  font-size: 0.6rem;
  font-family: 'Space Mono', monospace;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 999px;
  color: #fde68a;
  background: rgba(245, 158, 11, 0.22);
  border: 1px solid rgba(245, 158, 11, 0.45);
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;

const InspectHint = styled.span`
  position: absolute;
  inset: auto 0 0;
  padding: 20px 12px 8px;
  background: linear-gradient(to top, rgba(4, 13, 26, 0.9), transparent);
  font-family: 'Space Mono', monospace;
  font-size: 0.62rem;
  color: ${({ $accent }) => $accent};
  letter-spacing: 0.1em;
  text-transform: uppercase;
  opacity: 0;
  transition: opacity 0.25s ease;
  text-align: right;

  ${ThumbTrigger}:hover &,
  ${ThumbTrigger}:focus-visible & {
    opacity: 1;
  }
`;

const CardBody = styled.div`
  padding: 18px;
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 8px;
  position: relative;
  z-index: 1;
`;

const MetaTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const CategoryLabel = styled.span`
  font-family: 'Space Mono', monospace;
  font-size: 0.64rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ $accent }) => $accent};
  font-weight: 700;
`;

const DateText = styled.span`
  font-family: 'Space Mono', monospace;
  font-size: 0.64rem;
  color: rgba(255, 255, 255, 0.35);
`;

const CardTitle = styled.h3`
  font-size: 1.02rem;
  font-weight: 700;
  color: white;
  line-height: 1.35;
`;

const IssuerText = styled.p`
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.55);
  font-weight: 500;
  line-height: 1.4;
`;

const DescPreview = styled.p`
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.4);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  line-clamp: 3;
  overflow: clip;
`;

const TagRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 2px;
`;

const TagChip = styled.span`
  font-size: 0.62rem;
  padding: 3px 8px;
  background: rgba(34, 211, 238, 0.08);
  border: 1px solid rgba(34, 211, 238, 0.18);
  border-radius: 4px;
  color: rgba(255, 255, 255, 0.6);
  font-family: 'Space Mono', monospace;
`;

const CardActions = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
`;

const CardActionGroup = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
`;

const DetailsBtn = styled.button`
  min-block-size: 32px;
  padding: 6px 12px;
  border-radius: 8px;
  background: ${({ $accent }) => `${$accent}18`};
  border: 1px solid ${({ $accent }) => `${$accent}38`};
  color: ${({ $accent }) => $accent};
  font-family: 'Space Mono', monospace;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${({ $accent }) => `${$accent}2e`};
    border-color: ${({ $accent }) => `${$accent}70`};
    transform: translateY(-1px);
  }
`;

const ExtLink = styled.a`
  min-block-size: 32px;
  display: inline-flex;
  align-items: center;
  padding: 6px 8px;
  font-family: 'Space Mono', monospace;
  font-size: 0.66rem;
  color: rgba(255, 255, 255, 0.55);
  text-decoration: none;
  letter-spacing: 0.05em;
  transition: color 0.2s ease;

  &:hover {
    color: #22d3ee;
  }
`;

// ── Native Modal <dialog> ────────────────────────────────────
const ModalDialog = styled.dialog`
  margin: auto;
  padding: 0;
  width: min(760px, calc(100dvw - 32px));
  max-height: 90dvh;
  border-radius: 20px;
  border: 1px solid ${({ $accent }) => `${$accent}40`};
  background: linear-gradient(145deg, rgba(10, 26, 46, 0.98), rgba(4, 13, 26, 0.98));
  color: white;
  overflow-y: auto;
  overscroll-behavior: contain;
  box-shadow:
    0 24px 64px rgba(0, 0, 0, 0.65),
    0 0 0 1px rgba(255, 255, 255, 0.05);

  &:is([open]) {
    display: flex;
    flex-direction: column;
    animation: ${dialogIn} 0.26s cubic-bezier(0.34, 1.4, 0.64, 1) forwards;
  }

  &:modal {
    overscroll-behavior: contain;
  }

  &::backdrop {
    overflow: hidden;
    overscroll-behavior: contain;
    background: rgba(2, 8, 18, 0.86);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }

  &::-webkit-scrollbar {
    width: 5px;
  }
  &::-webkit-scrollbar-thumb {
    background: ${({ $accent }) => `${$accent}45`};
    border-radius: 3px;
  }
`;

const ModalMedia = styled.div`
  position: relative;
  width: 100%;
  background: #020811;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;

  img {
    display: block;
    max-width: 100%;
    max-height: 52dvh;
    width: auto;
    height: auto;
    object-fit: contain;
    border-radius: 8px;
  }
`;

const CloseBtn = styled.button`
  position: sticky;
  top: 12px;
  align-self: flex-end;
  margin: 12px 12px -44px 0;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(4, 13, 26, 0.8);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  font-size: 0.95rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.16);
    border-color: rgba(255, 255, 255, 0.4);
    transform: scale(1.06);
  }
`;

const ModalBody = styled.div`
  padding: 26px 28px 28px;
  display: flex;
  flex-direction: column;
  gap: 16px;

  @media (max-width: 560px) {
    padding: 20px;
  }
`;

const ModalBadges = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

const ModalBadge = styled.span`
  font-family: 'Space Mono', monospace;
  font-size: 0.66rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 6px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${({ $color }) => $color || '#22d3ee'};
  background: ${({ $color }) => `${$color || '#22d3ee'}18`};
  border: 1px solid ${({ $color }) => `${$color || '#22d3ee'}38`};
`;

const ModalTitle = styled.h1`
  font-size: clamp(1.35rem, 3vw, 1.75rem);
  font-weight: 800;
  color: white;
  letter-spacing: -0.02em;
  line-height: 1.25;
`;

const ModalMeta = styled.p`
  font-family: 'Space Mono', monospace;
  font-size: 0.76rem;
  color: rgba(255, 255, 255, 0.55);
  line-height: 1.5;
`;

const ModalDivider = styled.div`
  height: 1px;
  background: linear-gradient(to right, ${({ $accent }) => `${$accent}38`}, transparent);
`;

const ModalDesc = styled.p`
  font-size: 0.92rem;
  color: rgba(255, 255, 255, 0.72);
  line-height: 1.8;
  white-space: pre-line;
`;

const ModalActionRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 6px;
`;

const PrimaryModalLink = styled.a`
  flex: 1 1 180px;
  padding: 11px 18px;
  border-radius: 10px;
  background: linear-gradient(135deg, ${({ $accent }) => `${$accent}35`}, rgba(123, 47, 255, 0.32));
  border: 1px solid ${({ $accent }) => `${$accent}60`};
  color: white;
  font-family: 'Space Mono', monospace;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-align: center;
  text-decoration: none;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px ${({ $accent }) => `${$accent}28`};
  }
`;

const SecondaryModalLink = styled.a`
  flex: 1 1 180px;
  padding: 11px 18px;
  border-radius: 10px;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: rgba(255, 255, 255, 0.78);
  font-family: 'Space Mono', monospace;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-align: center;
  text-decoration: none;
  transition: all 0.2s ease;

  &:hover {
    border-color: rgba(255, 255, 255, 0.42);
    color: white;
    background: rgba(255, 255, 255, 0.06);
  }
`;

// ── Skeleton & Empty States ──────────────────────────────────
const SkeletonCard = styled.div`
  background: rgba(10, 26, 46, 0.6);
  border: 1px solid rgba(34, 211, 238, 0.08);
  border-radius: 14px;
  overflow: hidden;
`;

const SkeletonBlock = styled.div`
  border-radius: 5px;
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.05) 25%,
    rgba(255, 255, 255, 0.1) 50%,
    rgba(255, 255, 255, 0.05) 75%
  );
  background-size: 200% 100%;
  animation: ${shimmer} 1.6s infinite, ${pulse} 2s ease-in-out infinite;
  height: ${({ $h }) => $h || '12px'};
  width: ${({ $w }) => $w || '100%'};
`;

const EmptyBox = styled.div`
  text-align: center;
  padding: 56px 20px;
  border-radius: 16px;
  background: rgba(10, 26, 46, 0.42);
  border: 1px dashed rgba(34, 211, 238, 0.18);
  color: rgba(255, 255, 255, 0.45);

  p:first-child {
    font-size: 1rem;
    color: rgba(255, 255, 255, 0.68);
    margin-bottom: 6px;
  }

  p:last-child {
    font-size: 0.85rem;
  }
`;

// ── Component ────────────────────────────────────────────────
const Accomplishments = () => {
  const [items, setItems]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedItem, setSelectedItem] = useState(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    getAllAccomplishments()
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, []);

  const openModal = useCallback((item) => {
    setSelectedItem(item);
  }, []);

  const closeModal = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    else setSelectedItem(null);
  }, []);

  // Open the native modal dialog whenever selectedItem is set
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !selectedItem) return;
    if (!dialog.open) {
      dialog.showModal();
    }
  }, [selectedItem]);

  // Light-dismiss fallback for browsers without native `closedby` support
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e) => { pressedOutside = isOutside(e); };
    const onPointerUp = (e) => {
      if (pressedOutside && isOutside(e) && dialog.open) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const categories = useMemo(() => {
    const counts = new Map();
    items.forEach((item) => {
      const cat = (item.category || 'Other').trim();
      counts.set(cat, (counts.get(cat) || 0) + 1);
    });
    return [
      { label: 'All', count: items.length },
      ...Array.from(counts.entries()).map(([label, count]) => ({ label, count })),
    ];
  }, [items]);

  const filtered = useMemo(() => {
    if (activeFilter === 'All') return items;
    return items.filter(
      (item) => (item.category || 'Other').trim().toLowerCase() === activeFilter.toLowerCase()
    );
  }, [items, activeFilter]);

  const stats = useMemo(() => {
    const hackathons = items.filter((i) => /hackathon/i.test(i.category || '')).length;
    const competitions = items.filter((i) => /competition|contest/i.test(i.category || '')).length;
    const withCerts = items.filter((i) => Boolean(i.certificateImage || i.credentialUrl)).length;
    return { total: items.length, hackathons, competitions, withCerts };
  }, [items]);

  const activeAccent = selectedItem?.accent || '#22d3ee';

  return (
    <AccomplishmentsContainer id="accomplishments">
      <Inner>

        {/* Header + Quick Stats */}
        <HeaderRow>
          <div>
            <SectionTag>// Milestones &amp; Recognition</SectionTag>
            <SectionTitle>Honors &amp; <span>Accomplishments</span></SectionTitle>
            <SectionSubtitle>
              Hackathons, coding competitions, verified certificates, and standout milestones along my journey.
            </SectionSubtitle>
          </div>

          {!loading && !error && items.length > 0 && (
            <StatsStrip>
              <StatPill>
                <span className="val">{stats.total}</span>
                <span className="lbl">Total</span>
              </StatPill>
              {stats.hackathons > 0 && (
                <StatPill>
                  <span className="val">{stats.hackathons}</span>
                  <span className="lbl">Hackathons</span>
                </StatPill>
              )}
              {stats.competitions > 0 && (
                <StatPill>
                  <span className="val">{stats.competitions}</span>
                  <span className="lbl">Competitions</span>
                </StatPill>
              )}
              {stats.withCerts > 0 && (
                <StatPill>
                  <span className="val">{stats.withCerts}</span>
                  <span className="lbl">Certificates</span>
                </StatPill>
              )}
            </StatsStrip>
          )}
        </HeaderRow>

        {/* Category Filters */}
        {!loading && !error && categories.length > 1 && (
          <FilterRow role="group" aria-label="Filter accomplishments by category">
            {categories.map(({ label, count }) => {
              const isActive = activeFilter === label;
              return (
                <FilterBtn
                  key={label}
                  type="button"
                  $active={isActive ? 1 : 0}
                  aria-pressed={isActive}
                  onClick={() => setActiveFilter(label)}
                >
                  <span>{label}</span>
                  <FilterCount $active={isActive ? 1 : 0}>{count}</FilterCount>
                </FilterBtn>
              );
            })}
          </FilterRow>
        )}

        {/* Loading State */}
        {loading && (
          <Grid>
            {[...Array(3)].map((_, i) => (
              <SkeletonCard key={i}>
                <SkeletonBlock $h="190px" style={{ borderRadius: 0 }} />
                <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <SkeletonBlock $h="10px" $w="40%" />
                  <SkeletonBlock $h="16px" $w="75%" />
                  <SkeletonBlock $h="12px" $w="55%" />
                  <SkeletonBlock $h="10px" $w="90%" />
                </div>
              </SkeletonCard>
            ))}
          </Grid>
        )}

        {/* Error State */}
        {error && !loading && (
          <EmptyBox>
            <p>Unable to load accomplishments right now.</p>
            <p>Please check back again in a moment.</p>
          </EmptyBox>
        )}

        {/* Cards Grid */}
        {!loading && !error && (
          filtered.length > 0 ? (
            <Grid>
              {filtered.map((item, idx) => {
                const accent = item.accent || '#22d3ee';
                const tags = Array.isArray(item.tags) ? item.tags : [];
                return (
                  <Card key={item.id || idx} $accent={accent} $featured={Boolean(item.featured)}>
                    <ThumbTrigger
                      type="button"
                      onClick={() => openModal(item)}
                      aria-label={`View certificate and details for ${item.title}`}
                    >
                      {item.certificateImage ? (
                        <img
                          src={item.certificateImage}
                          alt={`${item.title} certificate`}
                          loading="lazy"
                        />
                      ) : (
                        <PlaceholderStage $accent={accent}>
                          <PlaceholderIcon aria-hidden="true">{item.icon || '🏆'}</PlaceholderIcon>
                          {item.issuer && <PlaceholderIssuer>{item.issuer}</PlaceholderIssuer>}
                        </PlaceholderStage>
                      )}

                      {item.achievement && (
                        <AchievementBadge $accent={accent}>{item.achievement}</AchievementBadge>
                      )}
                      {item.featured && <FeaturedChip>★ Featured</FeaturedChip>}
                      <InspectHint $accent={accent}>
                        {item.certificateImage ? 'View Certificate ⤢' : 'View Details →'}
                      </InspectHint>
                    </ThumbTrigger>

                    <CardBody>
                      <MetaTop>
                        <CategoryLabel $accent={accent}>
                          {item.icon ? `${item.icon} ` : ''}
                          {item.category || 'Accomplishment'}
                        </CategoryLabel>
                        {item.date && <DateText>{item.date}</DateText>}
                      </MetaTop>

                      <CardTitle>{item.title}</CardTitle>
                      {item.issuer && <IssuerText>{item.issuer}</IssuerText>}
                      {item.desc && <DescPreview>{item.desc}</DescPreview>}

                      {tags.length > 0 && (
                        <TagRow>
                          {tags.slice(0, 3).map((tag) => (
                            <TagChip key={tag}>{tag}</TagChip>
                          ))}
                          {tags.length > 3 && <TagChip>+{tags.length - 3}</TagChip>}
                        </TagRow>
                      )}

                      <CardActions>
                        <DetailsBtn
                          type="button"
                          $accent={accent}
                          onClick={() => openModal(item)}
                        >
                          {item.certificateImage ? 'View Certificate →' : 'View Details →'}
                        </DetailsBtn>

                        <CardActionGroup>
                          {item.id && (
                            <CopyButton
                              text={getCertificateShareUrl(item.id)}
                              label="Copy Link"
                              ariaLabel={`Copy Link for ${item.title}`}
                              accent={accent}
                              sm
                            />
                          )}
                          {item.credentialUrl && (
                            <ExtLink
                              href={item.credentialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Credential ↗
                            </ExtLink>
                          )}
                        </CardActionGroup>
                      </CardActions>
                    </CardBody>
                  </Card>
                );
              })}
            </Grid>
          ) : (
            <EmptyBox>
              <p>No accomplishments shared yet.</p>
              <p>Hackathon wins, competition certificates, and honors will appear here soon.</p>
            </EmptyBox>
          )
        )}

      </Inner>

      {/* Native <dialog> Certificate & Accomplishment Lightbox */}
      <ModalDialog
        ref={dialogRef}
        $accent={activeAccent}
        closedby="any"
        aria-labelledby={selectedItem ? 'accomplishment-dialog-title' : undefined}
        onClose={() => setSelectedItem(null)}
      >
        {selectedItem && (
          <>
            <CloseBtn
              type="button"
              onClick={closeModal}
              aria-label="Close accomplishment details"
            >
              ✕
            </CloseBtn>

            {selectedItem.certificateImage && (
              <ModalMedia>
                <img
                  src={selectedItem.certificateImage}
                  alt={`${selectedItem.title} certificate from ${selectedItem.issuer || 'organizer'}`}
                />
              </ModalMedia>
            )}

            <ModalBody>
              <ModalBadges>
                <ModalBadge $color={activeAccent}>
                  {selectedItem.icon ? `${selectedItem.icon} ` : ''}
                  {selectedItem.category || 'Accomplishment'}
                </ModalBadge>
                {selectedItem.achievement && (
                  <ModalBadge $color="#10d9a8">{selectedItem.achievement}</ModalBadge>
                )}
                {selectedItem.date && (
                  <ModalBadge $color="#a78bfa">{selectedItem.date}</ModalBadge>
                )}
              </ModalBadges>

              <ModalTitle id="accomplishment-dialog-title">
                {selectedItem.title}
              </ModalTitle>

              {selectedItem.issuer && (
                <ModalMeta>Issued / Organized by {selectedItem.issuer}</ModalMeta>
              )}

              <ModalDivider $accent={activeAccent} />

              {selectedItem.desc && <ModalDesc>{selectedItem.desc}</ModalDesc>}

              {Array.isArray(selectedItem.tags) && selectedItem.tags.length > 0 && (
                <TagRow>
                  {selectedItem.tags.map((tag) => (
                    <TagChip key={tag}>{tag}</TagChip>
                  ))}
                </TagRow>
              )}

              <ModalActionRow>
                {selectedItem.id && (
                  <CopyButton
                    text={getCertificateShareUrl(selectedItem.id)}
                    label="Copy Public Link"
                    ariaLabel={`Copy Public Link for ${selectedItem.title}`}
                    accent={activeAccent}
                  />
                )}
                {selectedItem.id && (
                  <SecondaryModalLink
                    href={`/certificate/${encodeURIComponent(selectedItem.id)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open Public Page ↗
                  </SecondaryModalLink>
                )}
                {selectedItem.id && selectedItem.certificateImage && (
                  <SecondaryModalLink
                    href={getAccomplishmentImageUrl(selectedItem.id, { download: true })}
                  >
                    Download Certificate ↓
                  </SecondaryModalLink>
                )}
                {selectedItem.credentialUrl && (
                  <PrimaryModalLink
                    href={selectedItem.credentialUrl}
                    $accent={activeAccent}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Verify Credential ↗
                  </PrimaryModalLink>
                )}
                {selectedItem.projectUrl && (
                  <SecondaryModalLink
                    href={selectedItem.projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Project / Submission ↗
                  </SecondaryModalLink>
                )}
              </ModalActionRow>
            </ModalBody>
          </>
        )}
      </ModalDialog>
    </AccomplishmentsContainer>
  );
};

export default Accomplishments;
