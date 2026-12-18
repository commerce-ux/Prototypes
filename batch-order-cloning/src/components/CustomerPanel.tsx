import { Card, CardContent, CardHeader, CopyInline, Divider, IconButton, Link, Stack, Text, Badge } from '@cimpress-ui/react';
import { IconCategoryPromoProduct, IconCheckCircleFill, IconMenuMoreVertical, IconUser } from '@cimpress-ui/react/icons';
import { COMPANIES, CUSTOMER } from '../data';

export function CustomerPanel() {
  return (
    <Stack gap={16}>
      <Card>
        <CardContent>
          <Stack gap={12}>
            <Text as="p" variant="small" tone="subtle">
              Customer timezone: {CUSTOMER.timezone}
            </Text>
            <Divider />
            <Stack gap={8} direction="horizontal" align="start">
              <IconUser size={32} />
              <Stack gap={4} UNSAFE_className="flex-1">
                <Stack gap={8} direction="horizontal" align="center">
                  <Text as="span" variant="body-semibold">
                    {CUSTOMER.name}
                  </Text>
                  <IconCheckCircleFill tone="success" />
                  <Badge tone="success" size="small">
                    HVC
                  </Badge>
                </Stack>
                <CopyInline variant="medium">{CUSTOMER.email}</CopyInline>
                <CopyInline variant="medium">{CUSTOMER.phone}</CopyInline>
              </Stack>
              <IconButton icon={<IconMenuMoreVertical />} aria-label="Customer actions" variant="tertiary" size="small" />
            </Stack>
            <Text as="p" variant="medium">
              Customer ID: <CopyInline variant="medium">{CUSTOMER.customerId}</CopyInline>
            </Text>
            <Text as="p" variant="medium">
              Login method: {CUSTOMER.loginMethod}
            </Text>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardHeader title={`${COMPANIES.length} Associated companies`} />
        {COMPANIES.map((c, i) => (
          <div key={c.name}>
            {i > 0 && <Divider />}
            <CardContent>
              <Stack gap={8}>
                <Stack gap={8} direction="horizontal" align="center" justify="space-between">
                  <Stack gap={4} direction="horizontal" align="center">
                    <Link href="#/quotes" variant="medium">
                      {c.name}
                    </Link>
                    <IconCheckCircleFill tone="success" />
                  </Stack>
                  <IconButton icon={<IconMenuMoreVertical />} aria-label={`${c.name} actions`} variant="tertiary" size="small" />
                </Stack>
                {c.email && <CopyInline variant="medium">{c.email}</CopyInline>}
                <Text as="p" variant="medium">
                  Company ID: <CopyInline variant="medium">{c.companyId}</CopyInline>
                </Text>
                <Text as="p" variant="medium">
                  Primary contact: <CopyInline variant="medium">{c.contact}</CopyInline>
                </Text>
              </Stack>
            </CardContent>
          </div>
        ))}
      </Card>
    </Stack>
  );
}

export function ProductThumb({ size }: { size?: 'large' }) {
  return (
    <div className="product-thumb" data-size={size} aria-hidden>
      <IconCategoryPromoProduct size={size === 'large' ? 32 : 24} />
    </div>
  );
}
