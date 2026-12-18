import {
  AppHeader,
  AppShell,
  AppShellBody,
  BreadcrumbItem,
  Breadcrumbs,
  Button,
  type Key,
  LinkTab,
  LinkTabs,
  SideNav,
  SideNavList,
  SideNavListItem,
  SimpleAuthTool,
  Stack,
  Text,
  ToastRegion,
  ToggleButton,
  ToggleButtonGroup,
  toastQueue,
} from '@cimpress-ui/react';
import { IconHome, IconIdentificationCard, IconRefresh } from '@cimpress-ui/react/icons';
import { CustomerPanel } from './components/CustomerPanel';
import { CUSTOMER, type Stage } from './data';
import { href, navigate, useRoute, type Route } from './router';
import { useStore } from './store';
import { BatchWorkspace } from './views/BatchWorkspace';
import { OrderDetail } from './views/OrderDetail';
import { OrderList } from './views/OrderList';
import { QuoteDetail } from './views/QuoteDetail';
import { QuoteList } from './views/QuoteList';

function StageSwitch() {
  const { state, setStage, reset } = useStore();
  return (
    <div className="stage-switch">
      <ToggleButtonGroup
        aria-label="Prototype stage"
        selectionMode="single"
        selectedKeys={new Set<Key>([String(state.stage)])}
        onSelectionChange={(keys) => {
          const next = Number([...keys][0]) as Stage;
          if (next && next !== state.stage) {
            setStage(next);
            navigate(href.quote('q-main'));
            toastQueue.info(
              next === 1
                ? 'Stage 1: clone a quote, then check out each clone one by one.'
                : 'Stage 2: clone by address list or quantity, then set up and place all orders together.',
            );
          }
        }}
      >
        <ToggleButton value="1" size="small">
          Stage 1
        </ToggleButton>
        <ToggleButton value="2" size="small">
          Stage 2
        </ToggleButton>
      </ToggleButtonGroup>
      <Button
        size="small"
        variant="tertiary"
        iconStart={<IconRefresh />}
        onPress={() => {
          reset();
          navigate(href.quote('q-main'));
          toastQueue.info('Demo data reset');
        }}
      >
        Reset demo
      </Button>
    </div>
  );
}

function crumbs(route: Route, number?: string) {
  const base = [
    { id: 'dash', label: 'Dashboard', href: '#/quotes' },
    { id: 'org', label: 'ABC Org', href: '#/quotes' },
    { id: 'cust', label: CUSTOMER.name, href: '#/quotes' },
  ];
  if (route.name === 'orders' || route.name === 'order') {
    base.push({ id: 'orders', label: 'Orders', href: href.orders() });
    if (route.name === 'order' && number) base.push({ id: 'o', label: number, href: href.order(route.id) });
    return base;
  }
  base.push({ id: 'quotes', label: 'Quotes', href: href.quotes() });
  if ((route.name === 'quote' || route.name === 'batch') && number) base.push({ id: 'q', label: number, href: href.quote(route.id) });
  if (route.name === 'batch') base.push({ id: 'b', label: 'Clone quotes', href: href.batch(route.id) });
  return base;
}

export default function App() {
  const route = useRoute();
  const { state } = useStore();

  const number =
    route.name === 'quote' || route.name === 'batch'
      ? state.quotes.find((q) => q.id === route.id)?.number
      : route.name === 'order'
        ? state.orders.find((o) => o.id === route.id)?.number
        : undefined;

  const tab = route.name === 'orders' || route.name === 'order' ? href.orders() : href.quotes();

  return (
    <>
      <ToastRegion />
      <AppShell>
        <AppHeader
          title="Commerce Hub"
          titleLink={{ href: '#/quotes' }}
          tools={
            <Stack gap={16} direction="horizontal" align="center">
              <StageSwitch />
              <SimpleAuthTool
                profile={{ name: 'Jonathan Appleseed', email: 'j.appleseed@email.com' }}
                accountName="Goldstar - Production"
                onLoginRequested={() => {}}
                onLogoutRequested={() => {}}
              />
            </Stack>
          }
        />
        <SideNav UNSTABLE_isCollapsible={{ defaultCollapsed: true }}>
          <SideNavList>
            <SideNavListItem href="#/quotes" icon={<IconHome />} isActive>
              Customers
            </SideNavListItem>
            <SideNavListItem href="#/orders" icon={<IconIdentificationCard />}>
              Orders
            </SideNavListItem>
          </SideNavList>
        </SideNav>
        <AppShellBody>
          <div className="page">
            <Stack gap={16}>
              <Stack gap={8} direction="horizontal" align="center" justify="space-between">
                <Breadcrumbs aria-label="Breadcrumbs" items={crumbs(route, number)}>
                  {(c) => <BreadcrumbItem href={c.href}>{c.label}</BreadcrumbItem>}
                </Breadcrumbs>
                <Text as="span" variant="small" tone="subtle">
                  {`Prototype · Stage ${state.stage}`}
                </Text>
              </Stack>
              <div className="customer-layout">
                <CustomerPanel />
                <div className="main-panel">
                  <Stack gap={16}>
                    <LinkTabs aria-label="Customer sections" currentHref={tab}>
                      <LinkTab href={href.orders()} badge={state.orders.length}>
                        Orders
                      </LinkTab>
                      <LinkTab href="#/notes" isDisabled>
                        Notes
                      </LinkTab>
                      <LinkTab href={href.quotes()}>Quotes</LinkTab>
                      <LinkTab href="#/cases" isDisabled>
                        Cases
                      </LinkTab>
                      <LinkTab href="#/addresses" isDisabled badge={state.addresses.length}>
                        Addresses
                      </LinkTab>
                    </LinkTabs>
                    {route.name === 'quotes' && <QuoteList />}
                    {route.name === 'quote' && <QuoteDetail key={route.id} id={route.id} />}
                    {route.name === 'batch' && <BatchWorkspace key={route.id} mainId={route.id} />}
                    {route.name === 'orders' && <OrderList />}
                    {route.name === 'order' && <OrderDetail key={route.id} id={route.id} />}
                  </Stack>
                </div>
              </div>
            </Stack>
          </div>
        </AppShellBody>
      </AppShell>
    </>
  );
}
