import { RouterProvider, useRouter } from './lib/router';
import { HomePage } from './pages/HomePage';
import { ModulesPage } from './pages/ModulesPage';
import { AboutSafetyPage } from './pages/AboutSafetyPage';
import { SkinAnalysisPage } from './pages/SkinAnalysisPage';
import { MedicineVerificationPage } from './pages/MedicineVerificationPage';
import { ReportVerificationPage } from './pages/ReportVerificationPage';
import { HealthMonitoringPage } from './pages/HealthMonitoringPage';
import { NutritionAdvisorPage } from './pages/NutritionAdvisorPage';
import { MedicalAssistantPage } from './pages/MedicalAssistantPage';
import { LoginPage } from './pages/LoginPage';
import { UserDetailsPage } from './pages/UserDetailsPage';

function AppRoutes() {
  const { route } = useRouter();

  switch (route) {
    case '/modules':
      return <ModulesPage />;
    case '/about-safety':
      return <AboutSafetyPage />;
    case '/skin-analysis':
      return <SkinAnalysisPage />;
    case '/medicine-verification':
      return <MedicineVerificationPage />;
    case '/report-verification':
      return <ReportVerificationPage />;
    case '/health-monitoring':
      return <HealthMonitoringPage />;
    case '/nutrition-advisor':
      return <NutritionAdvisorPage />;
    case '/medical-assistant':
      return <MedicalAssistantPage />;
    case '/login':
      return <LoginPage />;
    case '/user-details':
      return <UserDetailsPage />;
    case '/':
    default:
      return <HomePage />;
  }
}

export default function App() {
  return (
    <RouterProvider>
      <AppRoutes />
    </RouterProvider>
  );
}
