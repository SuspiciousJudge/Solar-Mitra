import { useEffect, useState } from 'react';
import { Check, SkipForward, AlertTriangle, Calendar, Wrench } from 'lucide-react';
import { toast } from 'sonner';
import { ScreenHeading } from '@/components/consumer/ScreenHeading';
import { PageTransition } from '@/components/shared/PageTransition';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useConsumer } from '@/context/ConsumerContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { generateMaintenanceSchedule, listMaintenanceTasks, completeMaintenanceTask, skipMaintenanceTask, type MaintenanceTask } from '@/services/featureServices';

const TYPE_ICONS: Record<string, string> = {
  cleaning: '🧹', inspection: '🔍', inverter_check: '⚡', warranty_expiry: '📋', insurance_renewal: '🛡️', tilt_adjustment: '📐',
};

const STATUS_COLORS: Record<string, string> = {
  overdue: 'bg-red-50 border-red-200 text-red-700',
  due: 'bg-solar-50 border-solar-200 text-solar-800',
  upcoming: 'bg-white border-slate-200 text-slate-700',
  completed: 'bg-forest-50 border-forest-200 text-forest-700',
  skipped: 'bg-slate-50 border-slate-200 text-slate-400',
};

function TaskCard({ task, onComplete, onSkip }: { task: MaintenanceTask; onComplete: () => void; onSkip: () => void }) {
  const isActive = task.status === 'due' || task.status === 'overdue';
  const isDone = task.status === 'completed' || task.status === 'skipped';

  return (
    <Card className={`border p-4 ${STATUS_COLORS[task.status]}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <span className="text-2xl">{TYPE_ICONS[task.type] ?? '🔧'}</span>
          <div>
            <h3 className={`font-semibold ${isDone ? 'line-through' : ''}`}>{task.title}</h3>
            <p className="mt-0.5 text-xs opacity-80">{task.description}</p>
            <div className="mt-2 flex items-center gap-2 text-xs">
              <Calendar className="h-3 w-3" />
              <span>{task.status === 'overdue' ? 'Was due' : 'Due'}: {new Date(task.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              {task.recurrenceDays > 0 && <span className="rounded-full bg-white/60 px-2 py-0.5">Every {task.recurrenceDays}d</span>}
            </div>
          </div>
        </div>
        {task.status === 'overdue' && <AlertTriangle className="h-5 w-5 text-red-500" />}
      </div>
      {isActive && (
        <div className="mt-3 flex gap-2">
          <Button size="sm" variant="primary" onClick={onComplete}><Check className="h-3.5 w-3.5" /> Done</Button>
          <Button size="sm" variant="outline" onClick={onSkip}><SkipForward className="h-3.5 w-3.5" /> Skip</Button>
        </div>
      )}
      {task.completedAt && (
        <p className="mt-2 text-xs opacity-70">Completed: {new Date(task.completedAt).toLocaleDateString('en-IN')}</p>
      )}
    </Card>
  );
}

export function MaintenanceCalendarPage() {
  useDocumentTitle('Maintenance Calendar');
  const { application } = useConsumer();
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!application?.id) return;
    try {
      let result = await listMaintenanceTasks(application.id);
      if (result.length === 0) result = await generateMaintenanceSchedule(application.id);
      setTasks(result);
    } catch { /* silent */ }
    setLoading(false);
  };

  useEffect(() => { load(); }, [application?.id]);

  const handleComplete = async (taskId: string) => {
    try {
      await completeMaintenanceTask(taskId);
      toast.success('Task completed!');
      load();
    } catch { toast.error('Failed to update'); }
  };

  const handleSkip = async (taskId: string) => {
    try {
      await skipMaintenanceTask(taskId);
      toast.success('Task skipped');
      load();
    } catch { toast.error('Failed to update'); }
  };

  const overdue = tasks.filter((t) => t.status === 'overdue');
  const due = tasks.filter((t) => t.status === 'due');
  const upcoming = tasks.filter((t) => t.status === 'upcoming');
  const completed = tasks.filter((t) => t.status === 'completed' || t.status === 'skipped');

  return (
    <PageTransition className="space-y-5 px-5 pb-8 pt-5">
      <ScreenHeading title="Maintenance Calendar" subtitle="Keep your solar system performing at peak" />

      <div className="grid grid-cols-3 gap-2">
        <Card className="bg-red-50 p-3 text-center">
          <p className="text-2xl font-extrabold text-red-700">{overdue.length}</p>
          <p className="text-xs text-red-600">Overdue</p>
        </Card>
        <Card className="bg-solar-50 p-3 text-center">
          <p className="text-2xl font-extrabold text-solar-800">{due.length}</p>
          <p className="text-xs text-solar-700">Due Soon</p>
        </Card>
        <Card className="bg-forest-50 p-3 text-center">
          <p className="text-2xl font-extrabold text-forest-800">{completed.length}</p>
          <p className="text-xs text-forest-700">Completed</p>
        </Card>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />)}</div>
      ) : (
        <>
          {overdue.length > 0 && (
            <section>
              <h2 className="mb-2 flex items-center gap-2 font-bold text-red-700"><AlertTriangle className="h-4 w-4" /> Overdue</h2>
              <div className="space-y-3">{overdue.map((t) => <TaskCard key={t.taskId} task={t} onComplete={() => handleComplete(t.taskId)} onSkip={() => handleSkip(t.taskId)} />)}</div>
            </section>
          )}
          {due.length > 0 && (
            <section>
              <h2 className="mb-2 flex items-center gap-2 font-bold text-solar-800"><Wrench className="h-4 w-4" /> Due This Week</h2>
              <div className="space-y-3">{due.map((t) => <TaskCard key={t.taskId} task={t} onComplete={() => handleComplete(t.taskId)} onSkip={() => handleSkip(t.taskId)} />)}</div>
            </section>
          )}
          {upcoming.length > 0 && (
            <section>
              <h2 className="mb-2 flex items-center gap-2 font-bold text-slate-700"><Calendar className="h-4 w-4" /> Upcoming</h2>
              <div className="space-y-3">{upcoming.map((t) => <TaskCard key={t.taskId} task={t} onComplete={() => handleComplete(t.taskId)} onSkip={() => handleSkip(t.taskId)} />)}</div>
            </section>
          )}
          {completed.length > 0 && (
            <section>
              <h2 className="mb-2 font-bold text-slate-500">History</h2>
              <div className="space-y-2">{completed.slice(0, 5).map((t) => <TaskCard key={t.taskId} task={t} onComplete={() => {}} onSkip={() => {}} />)}</div>
            </section>
          )}
        </>
      )}
    </PageTransition>
  );
}
