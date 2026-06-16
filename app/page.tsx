import dynamic from 'next/dynamic';

const DashboardNoSSR = dynamic(
    () => import('./dashboard-client').then((mod) => mod.DashboardClient),
    { ssr: false }
);

export default function Page() {
    return <DashboardNoSSR />;
}