import InsightsLayout from './insights-layout';
import {
  getAllCheckIns,
  getDayLogs,
  getSores,
  getUser
} from '@/lib/queries';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Insights'
};

export default async function InsightsPage() {
  const user = await getUser();

  if (!user) {
    redirect('/signin/password_signin');
  }

  const [sores, dayLogs, checks] = await Promise.all([
    getSores(user.id),
    getDayLogs(user.id),
    getAllCheckIns(user.id)
  ]);

  return <InsightsLayout sores={sores} dayLogs={dayLogs} checks={checks} />;
}
