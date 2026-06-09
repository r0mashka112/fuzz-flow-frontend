import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { Layout } from '@/components/Layout/Layout';
import { useWebSocket } from '@/hooks/useWebSocket';
import { Dashboard } from '@/pages/Dashboard/Dashboard';
import { Sessions } from '@/pages/Sessions/Sessions';
import { SessionDetails } from '@/pages/SessionDetails/SessionDetails';
import { Crashes } from '@/pages/Crashes/Crashes';
import { Projects } from '@/pages/Projects/Projects';
import './App.scss';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

const LiveDataBridge = () => {
  useWebSocket();
  return null;
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <BrowserRouter>
          <LiveDataBridge />
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/sessions" element={<Sessions />} />
              <Route path="/sessions/:sessionId" element={<SessionDetails />} />
              <Route path="/crashes" element={<Crashes />} />
              <Route path="/projects" element={<Projects />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
