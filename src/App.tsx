import { RouterProvider } from "react-router-dom";

import { router } from "./routes";
import { AuthenticationProvider } from "./contexts/authentication/AuthenticationProvider";
import { FormationsProvider } from "./contexts/formations/FormationsProvider";
import { UsersProvider } from "./contexts/users/UsersProvider";
import { ScheduleProvider } from "./contexts/schedule/ScheduleProvider";
import { AnnouncementProvider } from "./contexts/announcements/AnnouncementProvider";
import { UnityProvider } from "./contexts/unities/UnityProvider";
import { UniversityProvider } from "./contexts/universities/UniversityProvider";
import { Toaster } from "./components/ui/sonner";
import { AccountProvider } from "./contexts/account/AccountProvider";
import { DashboardProvider } from "./contexts/dashboard/DashboardProvider";
import { TrainingAxisProvider } from "./contexts/training-axis/TrainingAxisProvider";
import { TrainingTracksImportProvider } from "./contexts/training-tracks-import/TrainingTracksImportProvider";
import { TalentBankProvider } from "./contexts/talent-bank/TalentBankProvider";

export default function App() {
  return (
    <AuthenticationProvider>
      <AccountProvider>
        <TalentBankProvider>
          <TrainingAxisProvider>
            <FormationsProvider>
              <TrainingTracksImportProvider>
                <UsersProvider>
                  <ScheduleProvider>
                    <AnnouncementProvider>
                      <UnityProvider>
                        <UniversityProvider>
                          <DashboardProvider>
                            <RouterProvider router={router} />
                            <Toaster position="top-right" richColors />
                          </DashboardProvider>
                        </UniversityProvider>
                      </UnityProvider>
                    </AnnouncementProvider>
                  </ScheduleProvider>
                </UsersProvider>
              </TrainingTracksImportProvider>
            </FormationsProvider>
          </TrainingAxisProvider>
        </TalentBankProvider>
      </AccountProvider>
    </AuthenticationProvider>
  );
}
