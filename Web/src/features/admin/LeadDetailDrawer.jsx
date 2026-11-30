import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, MessageCircle, Phone } from 'lucide-react';
import { api } from '../../lib/api';
import { copyText, fmt, sourceLabel } from '../../lib/format';
import { FOLLOW_UP_STAGES, followUpBadge, followUpLabel } from '../../lib/followUp';
import { Avatar, Badge, Button, Drawer, Field, QueryView, useUi } from '../../components/ui';

export default function LeadDetailDrawer({ leadId, onClose }) {
  const ui = useUi();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['lead', leadId], queryFn: () => api.lead(leadId) });

  const [stage, setStage] = useState(null);
  const [remarks, setRemarks] = useState('');

  const save = useMutation({
    mutationFn: () => api.updateLeadFollowUp(leadId, stage ?? q.data?.followUpStage, remarks.trim()),
    onSuccess: (r) => {
      qc.setQueryData(['lead', leadId], r.data);
      qc.invalidateQueries({ queryKey: ['leads'] });
      setRemarks('');
      ui.success(r.message || 'Follow-up status updated');
    },
    onError: (e) => ui.error(e),
  });

  return (
    <Drawer title="Lead details" onClose={onClose}>
      <QueryView query={q}>
        {(l) => {
          const stageVal = stage ?? l.followUpStage ?? 'Lead';
          const canUpdate = l.status === 'Completed' && l.followUpStage != null;

          return (
            <>
              <div className="card card-pad" style={{ display: 'grid', justifyItems: 'center', gap: 8, textAlign: 'center' }}>
                <Avatar name={l.fullName} size={64} />
                <h2 style={{ fontSize: 20 }}>{l.fullName}</h2>
                <button className="btn btn-ghost btn-sm" onClick={async () => { await copyText(l.mobile); ui.success('Mobile number copied'); }}>
                  <span className="num" style={{ fontSize: 15, color: 'var(--ink)' }}>{fmt.mobile(l.mobile)}</span><Copy size={14} />
                </button>
                <div className="wrap-row" style={{ justifyContent: 'center' }}>
                  {l.followUpStage && <Badge cls={followUpBadge(l.followUpStage)} dot={false}>{followUpLabel(l.followUpStage)}</Badge>}
                  {l.enquiryAbout && <Badge cls="b-sky">{l.enquiryAbout}</Badge>}
                  {l.isDuplicate && <Badge cls="b-amber" dot>Possible duplicate</Badge>}
                  {l.status === 'Incomplete' && <Badge cls="b-red" dot>Incomplete</Badge>}
                </div>
                <div className="grid cols-2" style={{ width: '100%', gap: 10, marginTop: 6 }}>
                  <a className="btn btn-secondary" href={`tel:+91${l.mobile}`}><Phone size={16} />Call</a>
                  <a className="btn btn-success" target="_blank" rel="noreferrer"
                    href={`https://wa.me/91${l.mobile}?text=${encodeURIComponent(l.whatsAppMessage)}`}><MessageCircle size={16} />WhatsApp</a>
                </div>
              </div>

              {canUpdate && (
                <section className="card card-pad stack" style={{ gap: 12 }}>
                  <h3 style={{ margin: 0 }}>Update follow-up status</h3>
                  <Field label="New status">
                    <select className="select" value={stageVal} onChange={(e) => setStage(e.target.value)} disabled={save.isPending}>
                      {[...FOLLOW_UP_STAGES].reverse().map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </Field>
                  <Field label="Remarks *">
                    <textarea className="textarea" value={remarks} onChange={(e) => setRemarks(e.target.value)} maxLength={2000} rows={4}
                      placeholder="Reason or notes for this status change" disabled={save.isPending} />
                  </Field>
                  <Button loading={save.isPending} onClick={() => {
                    if (!remarks.trim()) { ui.info('Enter remarks for this status change'); return; }
                    save.mutate();
                  }}>Save status</Button>
                </section>
              )}

              {(l.followUpHistory?.length > 0) && (
                <section className="card">
                  <div className="card-head"><h2>Follow-up history</h2></div>
                  <div className="card-body info-list" style={{ paddingBlock: 8 }}>
                    {l.followUpHistory.map((e, i) => {
                      const transition = e.fromStage
                        ? `${followUpLabel(e.fromStage)} → ${followUpLabel(e.toStage)}`
                        : followUpLabel(e.toStage);
                      return (
                        <div key={i} className="stack" style={{ gap: 4, paddingBlock: 10, borderTop: i ? '1px solid var(--line)' : undefined }}>
                          <div className="row" style={{ justifyContent: 'space-between', gap: 12 }}>
                            <b>{transition}</b>
                            <span className="muted small">{fmt.relative(e.createdAt)}</span>
                          </div>
                          <p style={{ margin: 0 }}>{e.remarks}</p>
                          <span className="muted small">By {e.changedByName}</span>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              <section className="card">
                <div className="card-head"><h2>Lead info</h2></div>
                <div className="card-body info-list" style={{ paddingBlock: 6 }}>
                  <div className="info-row"><span className="k">Form</span><span className="v">{l.formName}</span></div>
                  {l.eventName && <div className="info-row"><span className="k">Event</span><span className="v">{l.eventName}</span></div>}
                  <div className="info-row"><span className="k">Captured by</span><span className="v">{l.salesmanName ? <>{l.salesmanName} <span className="mono muted">· {l.salesmanCode}</span></> : 'Direct link'}</span></div>
                  <div className="info-row"><span className="k">Captured on</span><span className="v">{fmt.dateTime(l.capturedAt)}</span></div>
                  <div className="info-row"><span className="k">Source</span><span className="v">{sourceLabel(l.source)}</span></div>
                </div>
              </section>

              <section className="card">
                <div className="card-head"><h2>Answers</h2></div>
                <div className="card-body info-list" style={{ paddingBlock: 6 }}>
                  {l.answers.map((a) => (
                    <div key={a.key} className="info-row">
                      <span className="k">{a.label}</span>
                      <span className="v">{!a.value ? '—' : a.fieldType === 'Date' ? fmt.dateNum(a.value) : a.fieldType === 'Phone' ? fmt.mobile(a.value) : a.value}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="card card-pad stack" style={{ gap: 8 }}>
                <h3>WhatsApp message</h3>
                <p className="muted" style={{ whiteSpace: 'pre-wrap' }}>{l.whatsAppMessage}</p>
              </section>
            </>
          );
        }}
      </QueryView>
    </Drawer>
  );
}