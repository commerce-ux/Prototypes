import {
  Badge,
  Button,
  Card,
  CardContent,
  Drawer,
  DrawerActions,
  DrawerBody,
  IconButton,
  Menu,
  MenuItem,
  MenuRoot,
  SearchField,
  Stack,
  Text,
  TextField,
  toastQueue,
} from '@cimpress-ui/react';
import { IconAdd, IconMenuMoreVertical } from '@cimpress-ui/react/icons';
import { useEffect, useMemo, useState } from 'react';
import { ADDRESS_MAX_LENGTH, newId, type Address } from '../data';
import { useStore } from '../store';

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** Currently assigned address, if any. */
  selectedId: string | null;
  /** Shown under the drawer title, e.g. which quote(s) the address is for. */
  context?: string;
  onConfirm: (addressId: string) => void;
}

const EMPTY: Omit<Address, 'id'> = { name: '', line1: '', city: '', state: '', zip: '', country: 'United States', phone: '' };

export function AddressDrawer({ isOpen, onOpenChange, selectedId, context, onConfirm }: Props) {
  const { state, saveAddress, setDefaultAddress } = useStore();
  const [picked, setPicked] = useState<string | null>(selectedId);
  const [editing, setEditing] = useState<Address | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPicked(selectedId);
      setEditing(null);
      setQuery('');
    }
  }, [isOpen, selectedId]);

  const addresses = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [...state.addresses].sort((a, b) => Number(!!b.isDefault) - Number(!!a.isDefault));
    return q ? list.filter((a) => `${a.name} ${a.line1} ${a.city} ${a.zip}`.toLowerCase().includes(q)) : list;
  }, [state.addresses, query]);

  const isNew = editing && !state.addresses.some((a) => a.id === editing.id);
  const canSave = editing && editing.name && editing.line1 && editing.city && editing.zip;

  return (
    <Drawer title={editing ? (isNew ? 'Add new address' : 'Edit address') : 'Address book'} isOpen={isOpen} onOpenChange={onOpenChange} size="medium">
      {({ close }) => (
        <>
          <DrawerBody>
            {editing ? (
              <Stack gap={16}>
                <TextField label="Full name" isRequired autoFocus value={editing.name} onChange={(v) => setEditing({ ...editing, name: v })} />
                <TextField
                  label="Address line 1"
                  isRequired
                  value={editing.line1}
                  onChange={(v) => setEditing({ ...editing, line1: v })}
                  description={`${editing.line1.length}/${ADDRESS_MAX_LENGTH} characters`}
                  isInvalid={editing.line1.length > ADDRESS_MAX_LENGTH}
                  error={`Street line is too long for checkout. Keep it to ${ADDRESS_MAX_LENGTH} characters or fewer.`}
                />
                <div className="two-col">
                  <TextField label="City" isRequired value={editing.city} onChange={(v) => setEditing({ ...editing, city: v })} />
                  <TextField label="State / region" value={editing.state} onChange={(v) => setEditing({ ...editing, state: v })} />
                  <TextField label="Postal code" isRequired value={editing.zip} onChange={(v) => setEditing({ ...editing, zip: v })} />
                  <TextField label="Country" value={editing.country} onChange={(v) => setEditing({ ...editing, country: v })} />
                </div>
                <TextField label="Phone" value={editing.phone} onChange={(v) => setEditing({ ...editing, phone: v })} />
              </Stack>
            ) : (
              <Stack gap={16}>
                {context && (
                  <Text as="p" variant="medium" tone="subtle">
                    {context}
                  </Text>
                )}
                <Stack gap={8} direction="horizontal" align="end">
                  <SearchField aria-label="Search addresses" placeholder="Search by name, street or postcode" value={query} onChange={setQuery} UNSAFE_className="flex-1" />
                  <Button iconStart={<IconAdd />} variant="secondary" onPress={() => setEditing({ ...EMPTY, id: newId('addr') })}>
                    Add new address
                  </Button>
                </Stack>
                <Text as="p" variant="small" tone="subtle">
                  {addresses.length} saved addresses
                </Text>
                <Stack gap={12}>
                  {addresses.map((a) => {
                    const isPicked = picked === a.id;
                    return (
                      <div key={a.id} className="address-card" data-selected={isPicked}>
                        <Card>
                          <CardContent>
                            <Stack gap={12} direction="horizontal" align="start">
                              <Stack gap={4} UNSAFE_className="flex-1">
                                <Stack gap={8} direction="horizontal" align="center" wrap>
                                  <Text as="span" variant="body-semibold">
                                    {a.name}
                                  </Text>
                                  {a.isDefault && (
                                    <Badge tone="info" size="small">
                                      Default
                                    </Badge>
                                  )}
                                  {selectedId === a.id && (
                                    <Badge tone="success" size="small">
                                      Current
                                    </Badge>
                                  )}
                                </Stack>
                                <Text as="p" variant="medium">
                                  {a.line1}
                                </Text>
                                <Text as="p" variant="medium">
                                  {a.city}, {a.state} {a.zip}, {a.country}
                                </Text>
                                <Text as="p" variant="small" tone="subtle">
                                  {a.phone}
                                </Text>
                              </Stack>
                              <Stack gap={8} direction="horizontal" align="center">
                                <Button size="small" variant={isPicked ? 'primary' : 'secondary'} onPress={() => setPicked(a.id)}>
                                  {isPicked ? 'Selected' : 'Select'}
                                </Button>
                                <MenuRoot>
                                  <IconButton icon={<IconMenuMoreVertical />} aria-label={`Actions for ${a.name}`} variant="tertiary" size="small" />
                                  <Menu
                                    align="end"
                                    onAction={(key) => {
                                      if (key === 'edit') setEditing({ ...a });
                                      if (key === 'default') {
                                        setDefaultAddress(a.id);
                                        toastQueue.success(`${a.name} is now the default address`);
                                      }
                                    }}
                                  >
                                    <MenuItem id="edit">Edit address</MenuItem>
                                    <MenuItem id="default" isDisabled={a.isDefault}>
                                      Set as default
                                    </MenuItem>
                                  </Menu>
                                </MenuRoot>
                              </Stack>
                            </Stack>
                          </CardContent>
                        </Card>
                      </div>
                    );
                  })}
                </Stack>
              </Stack>
            )}
          </DrawerBody>
          <DrawerActions>
            {editing ? (
              <>
                <Button variant="secondary" onPress={() => setEditing(null)}>
                  Back to address book
                </Button>
                <Button
                  variant="primary"
                  isDisabled={canSave ? false : { reason: 'Fill in the required fields' }}
                  onPress={() => {
                    saveAddress(editing);
                    setPicked(editing.id);
                    toastQueue.success(isNew ? 'Address added' : 'Address updated');
                    setEditing(null);
                  }}
                >
                  Save address
                </Button>
              </>
            ) : (
              <>
                <Button variant="secondary" onPress={close}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  isDisabled={picked ? false : { reason: 'Select an address first' }}
                  onPress={() => {
                    if (picked) onConfirm(picked);
                    close();
                  }}
                >
                  {selectedId && picked !== selectedId ? 'Replace address' : 'Use this address'}
                </Button>
              </>
            )}
          </DrawerActions>
        </>
      )}
    </Drawer>
  );
}
