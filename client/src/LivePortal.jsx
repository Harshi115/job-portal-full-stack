import { ClerkProvider } from '@clerk/clerk-react';
import { AppContextProvider } from './context/AppContext';
import App from './App';

export default function LivePortal({publishableKey}) {
  return <ClerkProvider publishableKey={publishableKey} afterSignOutUrl="/live">
    <AppContextProvider><App/></AppContextProvider>
  </ClerkProvider>;
}
