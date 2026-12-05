import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import {
  getAccomplishmentById,
  getAccomplishmentImageUrl,
  getCertificateShareUrl,
} from '../../Services/Api';
import CopyButton from '../../components/CopyButton';

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(18px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const shimmer = keyframes`
  0%   { background-position: -200% center; }
  100% { background-position:  200% center; }
`;

const Page = styled.div`
  min-height: 100dvh;
  background: radial-gradient(circle at top right, rgba(123, 47, 255, 0.14), transparent 45%),
    linear-gradient(180deg, #040d1a 0%, #071428 55%, #040d1a 100%);
  color: white;
  padding: 32px 24px 64px;
`;

const Container = styled.div`
  max-width: 960px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
  animation: ${fadeUp} 0.45s ease forwards;
`;

const TopBar = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
`;

const BackLink = styled(Link)`
  min-block-size: 36px;
  padding: 8px 16px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(10, 26, 46, 0.72);
  color: rgba(255, 255, 255, 0.85);
  font-family: 'Space Mono', monospace;
  font-size: 0.72rem;
  font-weight: 600;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;

  &:hover {
    border-color: #22d3ee;
    color: #22d3ee;
    transform: translateY(-1px);
  }
`;

const TopActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
`;

const ShowcaseCard = styled.main`
  background: rgba(10, 26, 46, 0.78);
  border: 1px solid ${({ $accent }) => `${$accent}38`};
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.45);
`;

const CertFrame = styled.div`
  background: #020811;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  padding: 24px;
  display: flex;
  align-items: center;
  justify-content: center;

  img {
    display: block;
    max-width: 100%;
    max-height: 68dvh;
    width: auto;
    height: auto;
    object-fit: contain;
    border-radius: 10px;
    box-shadow: 0 12px 36px rgba(0, 0, 0, 0.55);
  }

  @media (max-width: 600px) {
    padding: 14px;
  }
`;

const IconHero = styled.div`
  padding: 44px 24px;
  background:
    radial-gradient(circle at 50% 45%, ${({ $accent }) => `${$accent}22`}, transparent 65%),
    #020811;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;

  .icon {
    font-size: 3.5rem;
    line-height: 1;
  }
  .label {
    font-family: 'Space Mono', monospace;
    font-size: 0.72rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.45);
  }
`;

const DetailsBody = styled.div`
  padding: 30px 32px;
  display: flex;
  flex-direction: column;
  gap: 18px;

  @media (max-width: 600px) {
    padding: 22px 18px;
  }
`;

const BadgeRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const BadgePill = styled.span`
  font-family: 'Space Mono', monospace;
  font-size: 0.68rem;
  font-weight: 700;
  padding: 4px 11px;
  border-radius: 6px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ $color }) => $color || '#22d3ee'};
  background: ${({ $color }) => `${$color || '#22d3ee'}18`};
  border: 1px solid ${({ $color }) => `${$color || '#22d3ee'}38`};
`;

const Title = styled.h1`
  font-size: clamp(1.5rem, 3.5vw, 2.2rem);
  font-weight: 800;
  color: white;
  line-height: 1.25;
  letter-spacing: -0.02em;
`;

const Issuer = styled.p`
  font-family: 'Space Mono', monospace;
  font-size: 0.82rem;
  color: rgba(255, 255, 255, 0.6);
`;

const Divider = styled.div`
  height: 1px;
  background: linear-gradient(to right, ${({ $accent }) => `${$accent}40`}, transparent);
`;

const Description = styled.p`
  font-size: 0.96rem;
  color: rgba(255, 255, 255, 0.74);
  line-height: 1.8;
  white-space: pre-line;
`;

const TagRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

const TagChip = styled.span`
  font-size: 0.68rem;
  padding: 4px 10px;
  background: rgba(34, 211, 238, 0.08);
  border: 1px solid rgba(34, 211, 238, 0.2);
  border-radius: 5px;
  color: rgba(255, 255, 255, 0.7);
  font-family: 'Space Mono', monospace;
`;

const ActionRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-top: 6px;
`;

const PrimaryLink = styled.a`
  flex: 1 1 190px;
  min-block-size: 40px;
  padding: 10px 18px;
  border-radius: 10px;
  background: linear-gradient(135deg, ${({ $accent }) => `${$accent}35`}, rgba(123, 47, 255, 0.34));
  border: 1px solid ${({ $accent }) => `${$accent}60`};
  color: white;
  font-family: 'Space Mono', monospace;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px ${({ $accent }) => `${$accent}28`};
  }
`;

const SecondaryLink = styled.a`
  flex: 1 1 190px;
  min-block-size: 40px;
  padding: 10px 18px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: rgba(255, 255, 255, 0.8);
  font-family: 'Space Mono', monospace;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;

  &:hover {
    border-color: rgba(255, 255, 255, 0.45);
    color: white;
    background: rgba(255, 255, 255, 0.06);
  }
`;

const ShareBox = styled.div`
  margin-top: 4px;
  padding: 14px 16px;
  border-radius: 12px;
  background: rgba(4, 13, 26, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const ShareLabel = styled.span`
  font-family: 'Space Mono', monospace;
  font-size: 0.66rem;
  color: rgba(255, 255, 255, 0.45);
  text-transform: uppercase;
  letter-spacing: 0.12em;
`;

const ShareRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
`;

const ShareUrlText = styled.code`
  flex: 1;
  min-inline-size: 200px;
  padding: 8px 12px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #22d3ee;
  font-family: 'Space Mono', monospace;
  font-size: 0.74rem;
  overflow-x: auto;
  white-space: nowrap;
`;

const SkeletonBlock = styled.div`
  border-radius: 8px;
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.05) 25%,
    rgba(255, 255, 255, 0.1) 50%,
    rgba(255, 255, 255, 0.05) 75%
  );
  background-size: 200% 100%;
  animation: ${shimmer} 1.6s infinite;
  height: ${({ $h }) => $h || '14px'};
  width: ${({ $w }) => $w || '100%'};
`;

const ErrorCard = styled.main`
  padding: 56px 24px;
  text-align: center;
  background: rgba(10, 26, 46, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;

  h1 {
    font-size: 1.5rem;
    color: white;
  }
  p {
    color: rgba(255, 255, 255, 0.55);
    max-width: 440px;
  }
`;

const CertificateView = () => {
  const { id } = useParams();
  const [result, setResult] = useState({ loadedId: null, item: null, error: null });

  useEffect(() => {
    let active = true;

    getAccomplishmentById(id)
      .then((data) => {
        if (active) setResult({ loadedId: id, item: data, error: null });
      })
      .catch((err) => {
        if (active) setResult({ loadedId: id, item: null, error: err.message || 'Certificate not found' });
      });

    return () => {
      active = false;
    };
  }, [id]);

  const loading = result.loadedId !== id;
  const item = loading ? null : result.item;
  const error = loading ? null : result.error;

  useEffect(() => {
    const previousTitle = document.title;
    if (item?.title) {
      document.title = `${item.title} | Certificate`;
    }
    return () => {
      document.title = previousTitle;
    };
  }, [item?.title]);

  const accent = item?.accent || '#22d3ee';
  const shareUrl = id ? getCertificateShareUrl(id) : '';
  const rawImageUrl = id ? getAccomplishmentImageUrl(id) : '';
  const downloadImageUrl = id ? getAccomplishmentImageUrl(id, { download: true }) : '';

  return (
    <Page>
      <Container>
        <TopBar>
          <BackLink to="/#accomplishments">← Back to Portfolio</BackLink>

          {item && (
            <TopActions>
              <CopyButton
                text={shareUrl}
                label="Copy Public Link"
                ariaLabel={`Copy Public Link for ${item.title}`}
                accent={accent}
              />
            </TopActions>
          )}
        </TopBar>

        {loading && (
          <ShowcaseCard $accent="#22d3ee" aria-busy="true">
            <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <SkeletonBlock $h="320px" />
              <SkeletonBlock $h="28px" $w="65%" />
              <SkeletonBlock $h="16px" $w="40%" />
              <SkeletonBlock $h="60px" />
            </div>
          </ShowcaseCard>
        )}

        {!loading && (error || !item) && (
          <ErrorCard>
            <h1>Certificate Not Found</h1>
            <p>
              This public certificate link may be invalid or the accomplishment has been removed.
            </p>
            <BackLink to="/#accomplishments">Return to Portfolio</BackLink>
          </ErrorCard>
        )}

        {!loading && item && (
          <ShowcaseCard $accent={accent}>
            {item.certificateImage ? (
              <CertFrame>
                <img
                  src={item.certificateImage}
                  alt={`${item.title} certificate from ${item.issuer || 'organizer'}`}
                />
              </CertFrame>
            ) : (
              <IconHero $accent={accent}>
                <span className="icon" aria-hidden="true">{item.icon || '🏆'}</span>
                <span className="label">{item.category || 'Accomplishment'}</span>
              </IconHero>
            )}

            <DetailsBody>
              <BadgeRow>
                <BadgePill $color={accent}>
                  {item.icon ? `${item.icon} ` : ''}
                  {item.category || 'Accomplishment'}
                </BadgePill>
                {item.achievement && (
                  <BadgePill $color="#10d9a8">{item.achievement}</BadgePill>
                )}
                {item.date && (
                  <BadgePill $color="#a78bfa">{item.date}</BadgePill>
                )}
              </BadgeRow>

              <Title>{item.title}</Title>

              {item.issuer && (
                <Issuer>Issued / Organized by {item.issuer}</Issuer>
              )}

              <Divider $accent={accent} />

              {item.desc && <Description>{item.desc}</Description>}

              {Array.isArray(item.tags) && item.tags.length > 0 && (
                <TagRow>
                  {item.tags.map((tag) => (
                    <TagChip key={tag}>{tag}</TagChip>
                  ))}
                </TagRow>
              )}

              <ActionRow>
                {item.certificateImage && (
                  <>
                    <PrimaryLink href={downloadImageUrl} $accent={accent}>
                      Download Certificate ↓
                    </PrimaryLink>
                    <SecondaryLink
                      href={rawImageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open Raw Image ↗
                    </SecondaryLink>
                  </>
                )}
                {item.credentialUrl && (
                  <PrimaryLink
                    href={item.credentialUrl}
                    $accent={accent}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Verify Official Credential ↗
                  </PrimaryLink>
                )}
                {item.projectUrl && (
                  <SecondaryLink
                    href={item.projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Project / Submission ↗
                  </SecondaryLink>
                )}
              </ActionRow>

              <ShareBox>
                <ShareLabel>Public Shareable Certificate Link</ShareLabel>
                <ShareRow>
                  <ShareUrlText>{shareUrl}</ShareUrlText>
                  <CopyButton
                    text={shareUrl}
                    label="Copy Link"
                    ariaLabel={`Copy Link for ${item.title}`}
                    accent={accent}
                    sm
                  />
                </ShareRow>
                {item.certificateImage && (
                  <ShareRow>
                    <ShareUrlText>{rawImageUrl}</ShareUrlText>
                    <CopyButton
                      text={rawImageUrl}
                      label="Copy Image URL"
                      ariaLabel={`Copy Image URL for ${item.title}`}
                      accent="#a78bfa"
                      sm
                    />
                  </ShareRow>
                )}
              </ShareBox>
            </DetailsBody>
          </ShowcaseCard>
        )}
      </Container>
    </Page>
  );
};

export default CertificateView;
