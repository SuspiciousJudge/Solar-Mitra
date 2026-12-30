import { useEffect, useState } from 'react';
import { FileText, Upload, Trash2, AlertCircle, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { ScreenHeading } from '@/components/consumer/ScreenHeading';
import { PageTransition } from '@/components/shared/PageTransition';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useConsumer } from '@/context/ConsumerContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { listVaultDocuments, addVaultDocument, deleteVaultDocument, type VaultDocument, type DocCategory } from '@/services/featureServices';

const CATEGORIES: { value: DocCategory; label: string; icon: string }[] = [
  { value: 'bill', label: 'Electricity Bill', icon: '📄' },
  { value: 'subsidy', label: 'Subsidy Application', icon: '💰' },
  { value: 'discom_approval', label: 'DISCOM Approval', icon: '✅' },
  { value: 'net_metering', label: 'Net Metering Agreement', icon: '⚡' },
  { value: 'vendor_invoice', label: 'Vendor Invoice', icon: '🧾' },
  { value: 'warranty', label: 'Warranty Card', icon: '🛡️' },
  { value: 'panel_spec', label: 'Panel Specifications', icon: '☀️' },
  { value: 'inverter_spec', label: 'Inverter Specifications', icon: '🔌' },
  { value: 'commissioning', label: 'Commissioning Certificate', icon: '📋' },
  { value: 'insurance', label: 'Insurance', icon: '🏥' },
  { value: 'other', label: 'Other', icon: '📁' },
];

export function DocumentVaultPage() {
  useDocumentTitle('Document Vault');
  const { application } = useConsumer();
  const [docs, setDocs] = useState<VaultDocument[]>([]);
  const [showUpload, setShowUpload] = useState(false);
  const [category, setCategory] = useState<DocCategory>('bill');
  const [fileName, setFileName] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [note, setNote] = useState('');

  const load = () => {
    if (!application?.id) return;
    listVaultDocuments(application.id).then(setDocs).catch(() => {});
  };

  useEffect(load, [application?.id]);

  const handleAdd = async () => {
    if (!application?.id || !fileName) { toast.error('File name is required'); return; }
    try {
      await addVaultDocument({ applicationId: application.id, phone: '', category, fileName, expiresAt: expiresAt || undefined, note });
      toast.success('Document added!');
      setShowUpload(false);
      setFileName('');
      setExpiresAt('');
      setNote('');
      load();
    } catch { toast.error('Failed to add document'); }
  };

  const handleDelete = async (docId: string) => {
    try {
      await deleteVaultDocument(docId);
      toast.success('Document removed');
      load();
    } catch { toast.error('Failed to delete'); }
  };

  const grouped = CATEGORIES.map((cat) => ({
    ...cat,
    docs: docs.filter((d) => d.category === cat.value),
  })).filter((g) => g.docs.length > 0);

  const expiring = docs.filter((d) => d.isExpiringSoon);
  const expired = docs.filter((d) => d.isExpired);

  return (
    <PageTransition className="space-y-5 px-5 pb-8 pt-5">
      <ScreenHeading title="Solar Document Vault" subtitle="All your solar documents in one secure place" />

      {(expiring.length > 0 || expired.length > 0) && (
        <Card className="border-red-200 bg-red-50 p-4">
          <div className="flex items-center gap-2 font-semibold text-red-700"><AlertCircle className="h-4 w-4" /> Attention Needed</div>
          {expired.map((d) => <p key={d.docId} className="mt-1 text-sm text-red-600">{d.fileName} — Expired</p>)}
          {expiring.map((d) => <p key={d.docId} className="mt-1 text-sm text-solar-800">{d.fileName} — Expiring within 30 days</p>)}
        </Card>
      )}

      <div className="grid grid-cols-3 gap-2">
        <Card className="p-3 text-center">
          <p className="text-2xl font-extrabold text-forest-800">{docs.length}</p>
          <p className="text-xs text-slate-500">Documents</p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-2xl font-extrabold text-slate-800">{grouped.length}</p>
          <p className="text-xs text-slate-500">Categories</p>
        </Card>
        <Card className="p-3 text-center">
          <Shield className="mx-auto h-6 w-6 text-forest-600" />
          <p className="text-xs text-slate-500">Secured</p>
        </Card>
      </div>

      <Button variant="solar" className="w-full" onClick={() => setShowUpload(!showUpload)}>
        <Upload className="h-4 w-4" /> Add Document
      </Button>

      {showUpload && (
        <Card className="p-5 space-y-3">
          <select value={category} onChange={(e) => setCategory(e.target.value as DocCategory)} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm">
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.icon} {c.label}</option>)}
          </select>
          <input type="text" value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="Document name or file name" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" />
          <input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" />
          <input type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" />
          <div className="flex gap-2">
            <Button variant="primary" onClick={handleAdd}>Save</Button>
            <Button variant="outline" onClick={() => setShowUpload(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      {grouped.map((group) => (
        <section key={group.value}>
          <h2 className="mb-2 flex items-center gap-2 font-bold text-slate-800">
            <span>{group.icon}</span> {group.label} <span className="text-sm font-normal text-slate-400">({group.docs.length})</span>
          </h2>
          <div className="space-y-2">
            {group.docs.map((d) => (
              <Card key={d.docId} className={`flex items-center justify-between p-3 ${d.isExpired ? 'border-red-200 bg-red-50' : d.isExpiringSoon ? 'border-solar-200 bg-solar-50' : ''}`}>
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-slate-400" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{d.fileName}</p>
                    <p className="text-xs text-slate-500">
                      {new Date(d.createdAt).toLocaleDateString('en-IN')}
                      {d.expiresAt && ` · Expires ${new Date(d.expiresAt).toLocaleDateString('en-IN')}`}
                      {d.note && ` · ${d.note}`}
                    </p>
                  </div>
                </div>
                <button type="button" onClick={() => handleDelete(d.docId)} className="text-slate-400 hover:text-red-500">
                  <Trash2 className="h-4 w-4" />
                </button>
              </Card>
            ))}
          </div>
        </section>
      ))}

      {docs.length === 0 && !showUpload && (
        <Card className="p-6 text-center">
          <p className="text-4xl">🗄️</p>
          <p className="mt-3 font-semibold text-slate-700">Your document vault is empty</p>
          <p className="mt-1 text-sm text-slate-500">Start adding your solar documents — bills, warranty cards, approvals, and more.</p>
        </Card>
      )}
    </PageTransition>
  );
}
