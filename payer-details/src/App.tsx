import { useEffect, useState } from 'react';
import {
  AppHeader,
  AppShell,
  AppShellBody,
  RouterProvider,
  Select,
  SelectItem,
  SideNav,
  SideNavList,
  SideNavListItem,
  Stack,
  Text,
  ToastRegion,
} from '@cimpress-ui/react';
import { IconFileText, IconHome, IconQuery, IconShop, IconUser, IconLayers } from '@cimpress-ui/react/icons';
import { StoreProvider, useStore } from './store';
import { SCENARIOS, type ScenarioId } from './data';
import { CompanyPage } from './pages/CompanyPage';
import { PayerPage } from './pages/PayerPage';

function currentPath() {
  return window.location.hash.replace(/^#/, '') || '/company';
}

function Scenario() {
  const { scenario, setScenario } = useStore();
  return (
    <Stack gap={8} direction="horizontal" align="center">
      <Text as="span" variant="small" tone="subtle">
        Prototype data
      </Text>
      <Select
        aria-label="Prototype scenario"
        value={scenario}
        onChange={(k) => k && setScenario(k as ScenarioId)}
      >
        {SCENARIOS.map((s) => (
          <SelectItem key={s.id} id={s.id}>
            {s.label}
          </SelectItem>
        ))}
      </Select>
    </Stack>
  );
}

export default function App() {
  const [path, setPath] = useState(currentPath);

  useEffect(() => {
    const onHash = () => setPath(currentPath());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (href: string) => {
    const p = href.replace(/^#/, '');
    window.location.hash = p;
    window.scrollTo({ top: 0 });
  };

  const [route, query] = path.split('?');
  const params = new URLSearchParams(query);

  return (
    <StoreProvider>
      <RouterProvider navigate={navigate}>
        <AppShell>
          <AppHeader
            title="Commerce Hub"
            titleLink={{ href: '#/company', target: '_self' }}
            tools={
              <Stack gap={24} direction="horizontal" align="center">
                <Scenario />
                <Text as="span" variant="medium-semibold" tone="accent">
                  National Pen Sandbox
                </Text>
                <Text as="span" variant="medium">
                  Tanishq Bhatia
                </Text>
              </Stack>
            }
          />
          <SideNav UNSTABLE_isCollapsible={{ defaultCollapsed: true }}>
            <SideNavList>
              <SideNavListItem href="#/company" isActive icon={<IconHome />}>
                Dashboard
              </SideNavListItem>
              <SideNavListItem href="#/company" icon={<IconFileText />}>
                Pending orders
              </SideNavListItem>
              <SideNavListItem href="#/company" icon={<IconQuery />}>
                Case management
              </SideNavListItem>
              <SideNavListItem href="#/company" icon={<IconUser />}>
                Create customer
              </SideNavListItem>
              <SideNavListItem href="#/company" icon={<IconShop />}>
                Campaign
              </SideNavListItem>
              <SideNavListItem href="#/company" icon={<IconLayers />}>
                Bulk remediation
              </SideNavListItem>
            </SideNavList>
          </SideNav>
          <AppShellBody>
            {route === '/payer' ? <PayerPage tab={params.get('tab') ?? 'invoices'} /> : <CompanyPage />}
          </AppShellBody>
        </AppShell>
        <ToastRegion />
      </RouterProvider>
    </StoreProvider>
  );
}
