/** My certificates (Flow 10.2). Figma: list of certificate cards → completion popup (10.3). */
import { Screen, ScreenHeader } from '@/components';
import { CertificateList } from '@/features/impact/CertificateList';

export default function Certificates() {
  return (
    <Screen header={<ScreenHeader title="My certificates" back />}>
      <CertificateList />
    </Screen>
  );
}
