import React, { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import {
  getAllAccomplishments,
  getAccomplishmentImageUrl,
  getCertificateShareUrl,
  insertAccomplishment,
  updateAccomplishment,
  deleteAccomplishment,
  uploadAccomplishmentImage,
} from '../../../Services/ManageData';
import CopyButton from '../../../components/CopyButton';
import {
  Card, TwoCol, Col, SectionTitle, SectionHead,
  FormCol, FormGroup, Label, Helper, Input, TextArea,
  Btn, BtnRow, ListItem, ItemsList, Badge, Empty, ImgPreview, Tag, TagList,
} from './Adminshared';

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const Wrap = styled.div`
  animation: ${fadeUp} 0.4s ease both;
`;

const Thumb = styled.div`
  width: 42px;
  height: 42px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  background: ${({ $c }) => `${$c}18`};
  border: 1px solid ${({ $c }) => `${$c}35`};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.15rem;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const ItemBody = styled.div`
  flex: 1;
  min-width: 0;
  .name {
    font-size: 0.85rem;
    font-weight: 700;
    color: white;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .meta {
    font-size: 0.72rem;
    color: rgba(255, 255, 255, 0.35);
    margin-top: 2px;
    font-family: 'JetBrains Mono', monospace;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const FormCard = styled(Card)`
  max-height: 78vh;
  overflow-y: auto;
`;

const FileZone = styled.label`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border: 1.5px dashed rgba(255, 255, 255, 0.14);
  border-radius: 10px;
  padding: 20px 14px;
  cursor: pointer;
  text-align: center;
  background: rgba(255, 255, 255, 0.02);
  transition: all 0.2s ease;

  &:hover {
    border-color: rgba(0, 212, 255, 0.4);
    background: rgba(0, 212, 255, 0.04);
  }
  ${({ $disabled }) => $disabled && 'opacity: 0.5; pointer-events: none;'}
`;

const FileZoneText = styled.div`
  font-size: 0.82rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.65);
`;

const FileZoneHint = styled.div`
  font-size: 0.68rem;
  color: rgba(255, 255, 255, 0.28);
  font-family: 'JetBrains Mono', monospace;
`;

const PresetRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

const PresetChip = styled.button`
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.68rem;
  font-family: 'JetBrains Mono', monospace;
  cursor: pointer;
  transition: all 0.18s ease;
  border: 1px solid ${({ $active }) => ($active ? '#00d4ff' : 'rgba(255,255,255,0.1)')};
  background: ${({ $active }) => ($active ? 'rgba(0,212,255,0.14)' : 'rgba(255,255,255,0.03)')};
  color: ${({ $active }) => ($active ? '#00d4ff' : 'rgba(255,255,255,0.55)')};

  &:hover {
    border-color: rgba(0, 212, 255, 0.45);
    color: #00d4ff;
  }
`;

const TwoFieldRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  @media (max-width: 520px) {
    grid-template-columns: 1fr;
  }
`;

const SharePanel = styled.div`
  padding: 12px 14px;
  border-radius: 10px;
  background: rgba(0, 212, 255, 0.05);
  border: 1px solid rgba(0, 212, 255, 0.18);
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const ShareLinkRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;

  code {
    flex: 1;
    min-width: 140px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.7rem;
    color: #00d4ff;
    background: rgba(0, 0, 0, 0.28);
    padding: 6px 10px;
    border-radius: 6px;
    overflow-x: auto;
    white-space: nowrap;
  }

  a {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.68rem;
    color: rgba(255, 255, 255, 0.72);
    text-decoration: none;
    padding: 5px 8px;
    border-radius: 6px;
    border: 1px solid rgba(255, 255, 255, 0.12);
    &:hover { color: #00d4ff; border-color: rgba(0, 212, 255, 0.45); }
  }
`;

const CATEGORY_PRESETS = [
  'Hackathon',
  'Competition',
  'Certificate',
  'Award',
  'Open Source',
  'Publication',
];

const ICON_PRESETS = ['🏆', '🥇', '⚡', '🎖️', '🚀', '📜', '💡', '🌟'];

const INITIAL_FORM = {
  title: '',
  category: 'Hackathon',
  achievement: '',
  issuer: '',
  date: '',
  desc: '',
  tags: '',
  credentialUrl: '',
  projectUrl: '',
  certificateImage: '',
  icon: '🏆',
  accent: '#22d3ee',
  featured: false,
  order: 0,
};

const AccomplishmentsManager = ({ onDataUpdate }) => {
  const [items, setItems]               = useState([]);
  const [selected, setSelected]         = useState(null);
  const [saving, setSaving]             = useState(false);
  const [imgBusy, setImgBusy]           = useState(false);
  const [imageError, setImageError]     = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [form, setForm]                 = useState(INITIAL_FORM);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      setItems((await getAllAccomplishments()) || []);
    } catch (e) {
      console.error(e);
    }
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const pick = (item) => {
    setSelected(item);
    setForm({
      title: item.title || '',
      category: item.category || 'Hackathon',
      achievement: item.achievement || '',
      issuer: item.issuer || '',
      date: item.date || '',
      desc: item.desc || '',
      tags: Array.isArray(item.tags) ? item.tags.join(', ') : item.tags || '',
      credentialUrl: item.credentialUrl || '',
      projectUrl: item.projectUrl || '',
      certificateImage: item.certificateImage || '',
      icon: item.icon || '🏆',
      accent: item.accent || '#22d3ee',
      featured: Boolean(item.featured),
      order: item.order ?? 0,
    });
    setImagePreview(item.certificateImage || '');
    setImageError('');
  };

  const handleImageFile = async (file) => {
    if (!file) return;
    setImageError('');
    setImgBusy(true);
    try {
      const dataUrl = await uploadAccomplishmentImage(file);
      setImagePreview(dataUrl);
    } catch (err) {
      console.error(err);
      setImageError(err.message || 'Failed to process certificate image');
    } finally {
      setImgBusy(false);
    }
  };

  const removeImage = () => {
    setImagePreview('');
    set('certificateImage', '');
    setImageError('');
  };

  const reset = () => {
    setSelected(null);
    setImagePreview('');
    setImageError('');
    setForm(INITIAL_FORM);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const tags = form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        ...form,
        category: form.category.trim() || 'Accomplishment',
        tags,
        certificateImage: imagePreview,
      };

      if (selected) await updateAccomplishment(selected.id, payload);
      else await insertAccomplishment(payload);

      await load();
      reset();
      onDataUpdate?.();
    } catch (err) {
      console.error(err);
      alert(err.message || 'Failed to save accomplishment');
    } finally {
      setSaving(false);
    }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this accomplishment?')) return;
    try {
      await deleteAccomplishment(id);
      await load();
      if (selected?.id === id) reset();
      onDataUpdate?.();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Wrap>
      <TwoCol>
        {/* List */}
        <Col>
          <SectionHead>
            <SectionTitle>Accomplishments ({items.length})</SectionTitle>
            <Btn variant="ghost" sm onClick={reset}>+ New</Btn>
          </SectionHead>

          <ItemsList>
            {items.map((item) => (
              <ListItem
                key={item.id}
                selected={selected?.id === item.id}
                onClick={() => pick(item)}
              >
                <Thumb $c={item.accent || '#22d3ee'}>
                  {item.certificateImage ? (
                    <img src={item.certificateImage} alt={item.title} />
                  ) : (
                    item.icon || '🏆'
                  )}
                </Thumb>

                <ItemBody>
                  <div className="name">{item.title}</div>
                  <div className="meta">
                    {item.category || 'Accomplishment'}
                    {item.achievement ? ` · ${item.achievement}` : ''}
                    {item.date ? ` · ${item.date}` : ''}
                  </div>
                </ItemBody>

                {item.featured && <Badge color="amber">featured</Badge>}

                <CopyButton
                  text={getCertificateShareUrl(item.id)}
                  label="Copy Link"
                  ariaLabel={`Copy Link for ${item.title}`}
                  accent="#00d4ff"
                  sm
                  onClickStopPropagation
                />

                <Btn
                  variant="danger"
                  sm
                  onClick={(e) => {
                    e.stopPropagation();
                    del(item.id);
                  }}
                >
                  Delete
                </Btn>
              </ListItem>
            ))}

            {items.length === 0 && <Empty>// no accomplishments yet</Empty>}
          </ItemsList>
        </Col>

        {/* Form */}
        <Col>
          <SectionTitle>
            {selected ? 'Edit Accomplishment' : 'New Accomplishment'}
          </SectionTitle>

          <FormCard>
            <form onSubmit={submit}>
              <FormCol>

                {selected?.id && (
                  <SharePanel>
                    <Label as="span">Public Shareable Links</Label>
                    <ShareLinkRow>
                      <code>{getCertificateShareUrl(selected.id)}</code>
                      <CopyButton
                        text={getCertificateShareUrl(selected.id)}
                        label="Copy Link"
                        ariaLabel={`Copy Link for ${selected.title}`}
                        accent="#00d4ff"
                        sm
                      />
                      <a
                        href={`/certificate/${encodeURIComponent(selected.id)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open ↗
                      </a>
                    </ShareLinkRow>
                    {(selected.certificateImage || imagePreview) && (
                      <ShareLinkRow>
                        <code>{getAccomplishmentImageUrl(selected.id)}</code>
                        <CopyButton
                          text={getAccomplishmentImageUrl(selected.id)}
                          label="Copy Image URL"
                          ariaLabel={`Copy Image URL for ${selected.title}`}
                          accent="#8b5cf6"
                          sm
                        />
                        <a
                          href={getAccomplishmentImageUrl(selected.id)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Image ↗
                        </a>
                      </ShareLinkRow>
                    )}
                  </SharePanel>
                )}

                {/* Certificate Image Upload */}
                <FormGroup>
                  <Label htmlFor="acc-cert-file">Certificate / Proof Image</Label>
                  <FileZone htmlFor="acc-cert-file" $disabled={saving || imgBusy}>
                    <input
                      id="acc-cert-file"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageFile(e.target.files?.[0])}
                      style={{ display: 'none' }}
                      disabled={saving || imgBusy}
                    />
                    <FileZoneText>
                      {imgBusy
                        ? 'Processing certificate…'
                        : imagePreview
                        ? 'Click to replace certificate image'
                        : 'Click to upload hackathon / competition certificate'}
                    </FileZoneText>
                    <FileZoneHint>
                      JPG, PNG or WebP · automatically resized &amp; compressed
                    </FileZoneHint>
                  </FileZone>
                  {imageError && <Helper style={{ color: '#f43f5e' }}>{imageError}</Helper>}
                  {imagePreview && (
                    <>
                      <ImgPreview h="180px">
                        <img
                          src={imagePreview}
                          alt="Certificate preview"
                          style={{ objectFit: 'contain', background: '#020811' }}
                        />
                      </ImgPreview>
                      <Btn type="button" variant="ghost" sm onClick={removeImage}>
                        Remove Image
                      </Btn>
                    </>
                  )}
                </FormGroup>

                {/* Title */}
                <FormGroup>
                  <Label htmlFor="acc-title">Title *</Label>
                  <Input
                    id="acc-title"
                    required
                    value={form.title}
                    onChange={(e) => set('title', e.target.value)}
                    placeholder="e.g., Smart India Hackathon 2025"
                    disabled={saving}
                  />
                </FormGroup>

                {/* Category */}
                <FormGroup>
                  <Label htmlFor="acc-category">Category *</Label>
                  <PresetRow>
                    {CATEGORY_PRESETS.map((cat) => (
                      <PresetChip
                        key={cat}
                        type="button"
                        $active={form.category === cat}
                        onClick={() => set('category', cat)}
                      >
                        {cat}
                      </PresetChip>
                    ))}
                  </PresetRow>
                  <Input
                    id="acc-category"
                    required
                    value={form.category}
                    onChange={(e) => set('category', e.target.value)}
                    placeholder="Hackathon, Competition, Award, Open Source..."
                    disabled={saving}
                  />
                </FormGroup>

                {/* Achievement & Date */}
                <TwoFieldRow>
                  <FormGroup>
                    <Label htmlFor="acc-achievement">Placement / Badge</Label>
                    <Input
                      id="acc-achievement"
                      value={form.achievement}
                      onChange={(e) => set('achievement', e.target.value)}
                      placeholder="e.g., 1st Place Winner / Finalist"
                      disabled={saving}
                    />
                  </FormGroup>

                  <FormGroup>
                    <Label htmlFor="acc-date">Date / Year</Label>
                    <Input
                      id="acc-date"
                      value={form.date}
                      onChange={(e) => set('date', e.target.value)}
                      placeholder="e.g., Mar 2025"
                      disabled={saving}
                    />
                  </FormGroup>
                </TwoFieldRow>

                {/* Issuer */}
                <FormGroup>
                  <Label htmlFor="acc-issuer">Organizer / Issuing Body *</Label>
                  <Input
                    id="acc-issuer"
                    required
                    value={form.issuer}
                    onChange={(e) => set('issuer', e.target.value)}
                    placeholder="e.g., Devfolio, MLH, IEEE, Google"
                    disabled={saving}
                  />
                </FormGroup>

                {/* Description */}
                <FormGroup>
                  <Label htmlFor="acc-desc">Story &amp; Highlights</Label>
                  <TextArea
                    id="acc-desc"
                    minH="90px"
                    value={form.desc}
                    onChange={(e) => set('desc', e.target.value)}
                    placeholder="What did you build, rank, or achieve?"
                    disabled={saving}
                  />
                </FormGroup>

                {/* Tags */}
                <FormGroup>
                  <Label htmlFor="acc-tags">Highlights / Tags</Label>
                  <Input
                    id="acc-tags"
                    value={form.tags}
                    onChange={(e) => set('tags', e.target.value)}
                    placeholder="AI/ML, Team of 4, 36h Sprint (comma-separated)"
                    disabled={saving}
                  />
                  {form.tags && (
                    <TagList>
                      {form.tags
                        .split(',')
                        .map((t) => t.trim())
                        .filter(Boolean)
                        .map((t) => (
                          <Tag key={t}>{t}</Tag>
                        ))}
                    </TagList>
                  )}
                </FormGroup>

                {/* URLs */}
                <TwoFieldRow>
                  <FormGroup>
                    <Label htmlFor="acc-cred-url">Credential URL</Label>
                    <Input
                      id="acc-cred-url"
                      type="url"
                      value={form.credentialUrl}
                      onChange={(e) => set('credentialUrl', e.target.value)}
                      placeholder="https://devpost.com/..."
                      disabled={saving}
                    />
                  </FormGroup>

                  <FormGroup>
                    <Label htmlFor="acc-proj-url">Project / Repo URL</Label>
                    <Input
                      id="acc-proj-url"
                      type="url"
                      value={form.projectUrl}
                      onChange={(e) => set('projectUrl', e.target.value)}
                      placeholder="https://github.com/..."
                      disabled={saving}
                    />
                  </FormGroup>
                </TwoFieldRow>

                {/* Icon & Accent */}
                <TwoFieldRow>
                  <FormGroup>
                    <Label htmlFor="acc-icon">Icon / Emoji</Label>
                    <PresetRow>
                      {ICON_PRESETS.map((ic) => (
                        <PresetChip
                          key={ic}
                          type="button"
                          $active={form.icon === ic}
                          onClick={() => set('icon', ic)}
                        >
                          {ic}
                        </PresetChip>
                      ))}
                    </PresetRow>
                    <Input
                      id="acc-icon"
                      value={form.icon}
                      onChange={(e) => set('icon', e.target.value)}
                      placeholder="🏆"
                      maxLength={4}
                      disabled={saving}
                    />
                  </FormGroup>

                  <FormGroup>
                    <Label htmlFor="acc-accent">Accent Color</Label>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <Input
                        id="acc-accent"
                        type="color"
                        value={form.accent}
                        onChange={(e) => set('accent', e.target.value)}
                        style={{ width: 60, flexShrink: 0 }}
                        disabled={saving}
                      />
                      <Input
                        aria-label="Accent hex color"
                        value={form.accent}
                        onChange={(e) => set('accent', e.target.value)}
                        disabled={saving}
                      />
                    </div>
                  </FormGroup>
                </TwoFieldRow>

                {/* Order & Featured */}
                <TwoFieldRow>
                  <FormGroup>
                    <Label htmlFor="acc-order">Display Order</Label>
                    <Input
                      id="acc-order"
                      type="number"
                      value={form.order}
                      onChange={(e) => set('order', parseInt(e.target.value, 10) || 0)}
                      disabled={saving}
                    />
                  </FormGroup>

                  <FormGroup style={{ justifyContent: 'flex-end', paddingBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <input
                        id="acc-featured"
                        type="checkbox"
                        checked={form.featured}
                        onChange={(e) => set('featured', e.target.checked)}
                        style={{ width: 16, height: 16, cursor: 'pointer', accentColor: '#f59e0b' }}
                        disabled={saving}
                      />
                      <Label htmlFor="acc-featured" style={{ margin: 0, cursor: 'pointer' }}>
                        Highlight as Featured
                      </Label>
                    </div>
                  </FormGroup>
                </TwoFieldRow>

                <BtnRow stretch>
                  <Btn variant="primary" type="submit" disabled={saving || imgBusy}>
                    {saving
                      ? 'Saving...'
                      : selected
                      ? 'Update Accomplishment'
                      : 'Create Accomplishment'}
                  </Btn>
                  {selected && (
                    <Btn variant="ghost" type="button" onClick={reset} disabled={saving}>
                      Clear
                    </Btn>
                  )}
                </BtnRow>

              </FormCol>
            </form>
          </FormCard>
        </Col>
      </TwoCol>
    </Wrap>
  );
};

export default AccomplishmentsManager;
